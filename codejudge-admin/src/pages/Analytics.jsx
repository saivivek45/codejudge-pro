import React, { useEffect, useState } from 'react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import LoadingState from '../components/LoadingState';
import { adminApi, parseApiError } from '../services/api';

const colors = ['#2563eb', '#16a34a', '#f59e0b', '#dc2626', '#7c3aed'];

const Analytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const response = await adminApi.analytics();
        setAnalytics(response.data.analytics);
      } catch (err) {
        setError(parseApiError(err, 'Unable to load analytics'));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <LoadingState text="Loading analytics..." />;
  if (error) return <div className="alert danger">{error.message}</div>;

  return (
    <div className="page-stack">
      <div className="page-heading"><h1>Analytics</h1><p>Problem quality, user activity, language adoption, and submission trends.</p></div>
      <div className="chart-grid">
        <section className="panel">
          <h2>Submission Trends</h2>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={analytics.submissionTrends}>
              <CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="date" /><YAxis allowDecimals={false} /><Tooltip />
              <Area dataKey="count" stroke="#2563eb" fill="#bfdbfe" />
            </AreaChart>
          </ResponsiveContainer>
        </section>
        <section className="panel">
          <h2>Language Usage</h2>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={analytics.languageUsage} dataKey="count" nameKey="language" outerRadius={95} label>
                {analytics.languageUsage.map((_, index) => <Cell key={index} fill={colors[index % colors.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </section>
      </div>
      <div className="chart-grid">
        <section className="panel">
          <h2>Daily Active Users</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={analytics.dailyActiveUsers}>
              <CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="date" /><YAxis allowDecimals={false} /><Tooltip />
              <Bar dataKey="count" fill="#16a34a" />
            </BarChart>
          </ResponsiveContainer>
        </section>
        <section className="panel">
          <h2>Most Solved Problems</h2>
          <div className="compact-list">{analytics.mostSolvedProblems.map((item) => <div key={item.problemId}><strong>{item.title}</strong><span>{item.solved} solved</span></div>)}</div>
        </section>
      </div>
      <section className="panel">
        <h2>Most Failed Problems</h2>
        <div className="compact-list">{analytics.mostFailedProblems.map((item) => <div key={item.problemId}><strong>{item.title}</strong><span>{item.failed} failed / {item.total} attempts</span></div>)}</div>
      </section>
    </div>
  );
};

export default Analytics;
