import React, { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Shield, Trash2 } from 'lucide-react';
import DataTable from '../components/Tables/DataTable';
import LoadingState from '../components/LoadingState';
import { useUsers } from '../hooks/useUsers';
import { adminApi, parseApiError } from '../services/api';
import { formatDate } from '../utils/format';

const Users = () => {
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [banned, setBanned] = useState('');
  const filters = useMemo(() => ({ search, role, banned }), [banned, role, search]);
  const { users, loading, error, refresh } = useUsers(filters);

  const updateBan = async (user) => {
    try {
      await adminApi.users.ban(user._id, !user.isBanned);
      toast.success(user.isBanned ? 'User unbanned' : 'User banned');
      refresh();
    } catch (err) {
      toast.error(parseApiError(err).message);
    }
  };

  const updateRole = async (user, nextRole) => {
    try {
      await adminApi.users.role(user._id, nextRole);
      toast.success('Role updated');
      refresh();
    } catch (err) {
      toast.error(parseApiError(err).message);
    }
  };

  const removeUser = async (user) => {
    if (!window.confirm(`Delete ${user.email}? This removes their submissions too.`)) return;
    try {
      await adminApi.users.remove(user._id);
      toast.success('User deleted');
      refresh();
    } catch (err) {
      toast.error(parseApiError(err).message);
    }
  };

  if (loading) return <LoadingState text="Loading users..." />;

  return (
    <div className="page-stack">
      <div className="page-heading"><h1>User Management</h1><p>Search users, ban abusive accounts, update roles, and audit activity.</p></div>
      {error && <div className="alert danger">{error.message}</div>}
      <section className="panel">
        <div className="filters">
          <input placeholder="Search name or email" value={search} onChange={(e) => setSearch(e.target.value)} />
          <select value={role} onChange={(e) => setRole(e.target.value)}><option value="">All roles</option><option value="user">User</option><option value="admin">Admin</option></select>
          <select value={banned} onChange={(e) => setBanned(e.target.value)}><option value="">All statuses</option><option value="true">Banned</option><option value="false">Active</option></select>
        </div>
        <DataTable
          rows={users}
          columns={[
            { key: 'user', header: 'User', render: (row) => <div><strong>{row.name}</strong><small>{row.email}</small></div> },
            { key: 'role', header: 'Role', render: (row) => <select value={row.role} onChange={(e) => updateRole(row, e.target.value)}><option value="user">user</option><option value="admin">admin</option></select> },
            { key: 'solved', header: 'Solved', render: (row) => row.solvedCount || 0 },
            { key: 'submissions', header: 'Submissions', render: (row) => row.submissionsCount || 0 },
            { key: 'status', header: 'Status', render: (row) => <span className={row.isBanned ? 'badge danger' : 'badge success'}>{row.isBanned ? 'Banned' : 'Active'}</span> },
            { key: 'created', header: 'Joined', render: (row) => formatDate(row.createdAt) },
            { key: 'actions', header: 'Actions', render: (row) => <div className="action-row"><button className="secondary-button" onClick={() => updateBan(row)}><Shield size={15} /> {row.isBanned ? 'Unban' : 'Ban'}</button><button className="icon-button danger" onClick={() => removeUser(row)}><Trash2 size={16} /></button></div> },
          ]}
        />
      </section>
    </div>
  );
};

export default Users;
