import React, { useEffect, useState } from 'react';
import { Activity, CheckCircle2, FileCode2, Users, XCircle } from 'lucide-react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { adminApi, parseApiError } from '../services/api';
import LoadingState from '../components/LoadingState';
import StatCard from '../components/StatCard';
import { formatDate, statusClass } from '../utils/format';

const Dashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const response = await adminApi.dashboard();
        setDashboard(response.data.dashboard);
      } catch (err) {
        setError(parseApiError(err, 'Unable to load dashboard'));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <LoadingState text="Loading dashboard..." />;
  if (error) return <div className="alert danger">{error.message}</div>;

  return (
    <div className="page-stack">
      <div className="page-heading"><h1>Dashboard Overview</h1><p>Platform health, submissions, and recent judge activity.</p></div>
      <div className="stats-grid">
        <StatCard label="Total Users" value={dashboard.totals.users} icon={Users} />
        <StatCard label="Total Problems" value={dashboard.totals.problems} icon={FileCode2} />
        <StatCard label="Submissions" value={dashboard.totals.submissions} icon={Activity} />
        <StatCard label="Passed" value={dashboard.totals.passedSubmissions} icon={CheckCircle2} tone="success" />
        <StatCard label="Failed" value={dashboard.totals.failedSubmissions} icon={XCircle} tone="danger" />
      </div>
      <div className="chart-grid">
        <section className="panel">
          <h2>Daily Submissions</h2>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={dashboard.charts.dailySubmissions}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" /><YAxis allowDecimals={false} /><Tooltip />
              <Area dataKey="count" stroke="#2563eb" fill="#93c5fd" />
            </AreaChart>
          </ResponsiveContainer>
        </section>
        <section className="panel">
          <h2>Difficulty Distribution</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={dashboard.charts.difficultyDistribution}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="difficulty" /><YAxis allowDecimals={false} /><Tooltip />
              <Bar dataKey="count" fill="#16a34a" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </section>
      </div>
      <div className="two-column">
        <section className="panel">
          <h2>Top Active Users</h2>
          <div className="compact-list">
            {dashboard.charts.topActiveUsers.map((item) => <div key={item.userId}><strong>{item.name}</strong><span>{item.submissions} submissions</span></div>)}
          </div>
        </section>
        <section className="panel">
          <h2>Recent Activity</h2>
          <div className="activity-list">
            {dashboard.recentActivity.map((item) => (
              <div key={item.id}>
                <div><strong>{item.user?.name || 'Unknown'}</strong> submitted <strong>{item.problem?.title || 'Problem'}</strong></div>
                <span className={statusClass(item.status)}>{item.status}</span>
                <small>{formatDate(item.createdAt)}</small>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
