import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import User from '../models/user.js';
import Problem from '../models/problem.js';
import Submission from '../models/submission.js';
import redisClient from '../config/redisClient.js';

const jwtSecret = process.env.JWT_SECRET || 'supersecretjwtkey';
const jwtExpiry = process.env.JWT_EXPIRY || '7d';

const getStartOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

const buildDateSeries = (items, getDate, days = 14) => {
  const now = new Date();
  const buckets = new Map();

  for (let i = days - 1; i >= 0; i--) {
    const day = new Date(now);
    day.setDate(now.getDate() - i);
    const key = getStartOfDay(day).toISOString().slice(0, 10);
    buckets.set(key, 0);
  }

  items.forEach((item) => {
    const date = getDate(item);
    if (!date) return;
    const key = getStartOfDay(new Date(date)).toISOString().slice(0, 10);
    if (buckets.has(key)) {
      buckets.set(key, buckets.get(key) + 1);
    }
  });

  return Array.from(buckets.entries()).map(([date, count]) => ({ date, count }));
};

const buildDashboardPayload = async () => {
  const [users, problems, submissions, recentSubmissions] = await Promise.all([
    User.find().select('-password').lean(),
    Problem.find().lean(),
    Submission.find().populate('user', 'name email role isBanned').populate('problem', 'title difficulty tags').sort({ createdAt: -1 }).lean(),
    Submission.find().populate('user', 'name email').populate('problem', 'title').sort({ createdAt: -1 }).limit(10).lean(),
  ]);

  const passedSubmissions = submissions.filter((submission) => submission.status === 'Passed').length;
  const failedSubmissions = submissions.filter((submission) => submission.status === 'Failed' || submission.status === 'Error').length;
  const dailySubmissions = buildDateSeries(submissions, (submission) => submission.createdAt);

  const difficultyDistribution = ['Easy', 'Medium', 'Hard'].map((difficulty) => ({
    difficulty,
    count: problems.filter((problem) => problem.difficulty === difficulty).length,
  }));

  const activeUserMap = new Map();
  submissions.forEach((submission) => {
    const userId = submission.user?._id?.toString();
    if (!userId) return;
    const current = activeUserMap.get(userId) || {
      userId,
      name: submission.user.name,
      email: submission.user.email,
      submissions: 0,
    };
    current.submissions += 1;
    activeUserMap.set(userId, current);
  });

  return {
    totals: {
      users: users.length,
      problems: problems.length,
      submissions: submissions.length,
      passedSubmissions,
      failedSubmissions,
      bannedUsers: users.filter((user) => user.isBanned).length,
    },
    charts: {
      dailySubmissions,
      difficultyDistribution,
      topActiveUsers: Array.from(activeUserMap.values()).sort((a, b) => b.submissions - a.submissions).slice(0, 8),
    },
    recentActivity: recentSubmissions.map((submission) => ({
      id: submission._id,
      user: submission.user,
      problem: submission.problem,
      language: submission.language,
      status: submission.status,
      createdAt: submission.createdAt,
    })),
  };
};

export const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ success: false, message: 'Admin user not found' });
    }

    if (user.isBanned) {
      return res.status(403).json({ success: false, message: 'Account is banned' });
    }

    const passwordMatches = await bcrypt.compare(password, user.password);
    if (!passwordMatches) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    if (user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Forbidden: Admins only' });
    }

    const token = jwt.sign({ id: user._id, role: user.role }, jwtSecret, { expiresIn: jwtExpiry });

    return res.status(200).json({
      success: true,
      message: 'Admin login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Error in adminLogin:', error);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const getDashboard = async (req, res) => {
  try {
    const dashboard = await buildDashboardPayload();
    return res.status(200).json({ success: true, dashboard });
  } catch (error) {
    console.error('Error in getDashboard:', error);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const getUsers = async (req, res) => {
  try {
    const { search = '', role = '', banned = '' } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }
    if (role) query.role = role;
    if (banned !== '') query.isBanned = banned === 'true';

    const users = await User.find(query).select('-password').sort({ createdAt: -1 }).lean();
    const submissionCounts = await Submission.aggregate([
      { $group: { _id: '$user', submissions: { $sum: 1 } } },
    ]);
    const countMap = new Map(submissionCounts.map((item) => [item._id.toString(), item.submissions]));

    return res.status(200).json({
      success: true,
      users: users.map((user) => ({
        ...user,
        submissionsCount: countMap.get(user._id.toString()) || 0,
      })),
    });
  } catch (error) {
    console.error('Error in getUsers:', error);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const toggleBanUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { banned } = req.body;

    if (id === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'Admins cannot ban their own account' });
    }

    const user = await User.findByIdAndUpdate(
      id,
      { isBanned: Boolean(banned), bannedAt: banned ? new Date() : null },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    return res.status(200).json({ success: true, user });
  } catch (error) {
    console.error('Error in toggleBanUser:', error);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const changeUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Invalid role' });
    }

    const adminCount = await User.countDocuments({ role: 'admin' });
    if (id === req.user._id.toString() && role !== 'admin') {
      return res.status(400).json({ success: false, message: 'Admins cannot demote their own account' });
    }
    if (adminCount <= 1) {
      const target = await User.findById(id);
      if (target?.role === 'admin' && role !== 'admin') {
        return res.status(400).json({ success: false, message: 'At least one admin is required' });
      }
    }

    const user = await User.findByIdAndUpdate(id, { role }, { new: true }).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    return res.status(200).json({ success: true, user });
  } catch (error) {
    console.error('Error in changeUserRole:', error);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (id === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'Admins cannot delete their own account' });
    }

    const user = await User.findByIdAndDelete(id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    await Submission.deleteMany({ user: id });
    return res.status(200).json({ success: true, message: 'User and submissions deleted' });
  } catch (error) {
    console.error('Error in deleteUser:', error);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const getAdminSubmissions = async (req, res) => {
  try {
    const { user = '', problem = '', status = '', language = '' } = req.query;
    const query = {};

    if (user && mongoose.Types.ObjectId.isValid(user)) query.user = user;
    if (problem && mongoose.Types.ObjectId.isValid(problem)) query.problem = problem;
    if (status) query.status = status;
    if (language) query.language = language;

    const submissions = await Submission.find(query)
      .populate('user', 'name email role isBanned')
      .populate('problem', 'title difficulty tags')
      .sort({ createdAt: -1 })
      .lean();

    const spamWindow = new Date(Date.now() - 10 * 60 * 1000);
    const recentCounts = await Submission.aggregate([
      { $match: { createdAt: { $gte: spamWindow } } },
      { $group: { _id: '$user', count: { $sum: 1 } } },
    ]);
    const spamMap = new Map(recentCounts.map((item) => [item._id.toString(), item.count]));

    return res.status(200).json({
      success: true,
      submissions: submissions.map((submission) => ({
        ...submission,
        passedCases: submission.results?.filter((result) => result.passed).length || 0,
        totalCases: submission.results?.length || 0,
        spamScore: submission.user?._id ? spamMap.get(submission.user._id.toString()) || 0 : 0,
      })),
    });
  } catch (error) {
    console.error('Error in getAdminSubmissions:', error);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const getAnalytics = async (req, res) => {
  try {
    const [submissions, users, problems] = await Promise.all([
      Submission.find().populate('user', 'name email').populate('problem', 'title difficulty').lean(),
      User.find().select('-password').lean(),
      Problem.find().lean(),
    ]);

    const problemMap = new Map();
    submissions.forEach((submission) => {
      const problemId = submission.problem?._id?.toString();
      if (!problemId) return;
      const current = problemMap.get(problemId) || {
        problemId,
        title: submission.problem.title,
        solved: 0,
        failed: 0,
        total: 0,
      };
      current.total += 1;
      if (submission.status === 'Passed') current.solved += 1;
      if (submission.status === 'Failed' || submission.status === 'Error') current.failed += 1;
      problemMap.set(problemId, current);
    });

    const languageMap = new Map();
    submissions.forEach((submission) => {
      if (!submission.language) return;
      languageMap.set(submission.language, (languageMap.get(submission.language) || 0) + 1);
    });

    const dailyActiveUsers = buildDateSeries(submissions, (submission) => submission.createdAt).map((item) => {
      const uniqueUsers = new Set(
        submissions
          .filter((submission) => getStartOfDay(new Date(submission.createdAt)).toISOString().slice(0, 10) === item.date)
          .map((submission) => submission.user?._id?.toString())
          .filter(Boolean)
      );
      return { date: item.date, count: uniqueUsers.size };
    });

    return res.status(200).json({
      success: true,
      analytics: {
        totals: {
          users: users.length,
          problems: problems.length,
          submissions: submissions.length,
        },
        mostSolvedProblems: Array.from(problemMap.values()).sort((a, b) => b.solved - a.solved).slice(0, 10),
        mostFailedProblems: Array.from(problemMap.values()).sort((a, b) => b.failed - a.failed).slice(0, 10),
        languageUsage: Array.from(languageMap.entries()).map(([language, count]) => ({
          language,
          count,
          percentage: submissions.length ? Math.round((count / submissions.length) * 100) : 0,
        })),
        dailyActiveUsers,
        submissionTrends: buildDateSeries(submissions, (submission) => submission.createdAt, 30),
      },
    });
  } catch (error) {
    console.error('Error in getAnalytics:', error);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const getSettings = async (req, res) => {
  const mongoReady = mongoose.connection.readyState === 1;
  let redisReady = false;

  try {
    redisReady = redisClient?.isReady || redisClient?.status === 'ready';
  } catch {
    redisReady = false;
  }

  return res.status(200).json({
    success: true,
    settings: {
      rateLimits: {
        submissions: { windowMs: 60000, limit: 200 },
        global: { windowMs: 3600000, limit: 500 },
      },
      docker: {
        enabled: true,
        note: 'Execution limits are configured in backend/utils/dockerExecutor.js',
      },
      environment: {
        mongo: mongoReady ? 'connected' : 'disconnected',
        redis: redisReady ? 'connected' : 'disconnected',
        docker: 'configured',
      },
      admin: req.user,
    },
  });
};
