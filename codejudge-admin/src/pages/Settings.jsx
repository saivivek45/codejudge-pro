import React, { useEffect, useState } from 'react';
import LoadingState from '../components/LoadingState';
import { adminApi, parseApiError } from '../services/api';

const Settings = () => {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const response = await adminApi.settings();
        setSettings(response.data.settings);
      } catch (err) {
        setError(parseApiError(err, 'Unable to load settings'));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <LoadingState text="Loading settings..." />;
  if (error) return <div className="alert danger">{error.message}</div>;

  return (
    <div className="page-stack">
      <div className="page-heading"><h1>Settings</h1><p>Runtime controls and environment visibility.</p></div>
      <div className="settings-grid">
        <section className="panel"><h2>Rate Limits</h2><p>Submissions: {settings.rateLimits.submissions.limit} per minute</p><p>Global: {settings.rateLimits.global.limit} per hour</p></section>
        <section className="panel"><h2>Environment Status</h2>{Object.entries(settings.environment).map(([key, value]) => <p key={key}><strong>{key}</strong> <span className={value === 'connected' || value === 'configured' ? 'badge success' : 'badge danger'}>{value}</span></p>)}</section>
        <section className="panel"><h2>Docker Limits</h2><p>{settings.docker.note}</p></section>
        <section className="panel"><h2>Admin Profile</h2><p>{settings.admin.name}</p><p>{settings.admin.email}</p><span className="badge success">{settings.admin.role}</span></section>
      </div>
    </div>
  );
};

export default Settings;
