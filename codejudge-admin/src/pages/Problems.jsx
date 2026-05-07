import React, { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Edit, Plus, Trash2 } from 'lucide-react';
import DataTable from '../components/Tables/DataTable';
import LoadingState from '../components/LoadingState';
import ProblemForm from '../components/ProblemForm';
import { useProblems } from '../hooks/useProblems';
import { adminApi, parseApiError } from '../services/api';

const Problems = () => {
  const { problems, loading, error, refresh } = useProblems();
  const [query, setQuery] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [tag, setTag] = useState('');
  const [editing, setEditing] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => problems.filter((problem) => {
    const matchesTitle = problem.title?.toLowerCase().includes(query.toLowerCase());
    const matchesDifficulty = !difficulty || problem.difficulty === difficulty;
    const matchesTag = !tag || problem.tags?.some((item) => item.toLowerCase().includes(tag.toLowerCase()));
    return matchesTitle && matchesDifficulty && matchesTag;
  }), [difficulty, problems, query, tag]);

  const saveProblem = async (payload) => {
    try {
      setSaving(true);
      if (editing?._id) await adminApi.problems.update(editing._id, payload);
      else await adminApi.problems.create(payload);
      toast.success('Problem saved');
      setFormOpen(false);
      setEditing(null);
      refresh();
    } catch (err) {
      toast.error(parseApiError(err, 'Unable to save problem').message);
    } finally {
      setSaving(false);
    }
  };

  const removeProblem = async (problem) => {
    if (!window.confirm(`Delete "${problem.title}"?`)) return;
    try {
      await adminApi.problems.remove(problem._id);
      toast.success('Problem deleted');
      refresh();
    } catch (err) {
      toast.error(parseApiError(err, 'Unable to delete problem').message);
    }
  };

  if (loading) return <LoadingState text="Loading problems..." />;

  return (
    <div className="page-stack">
      <div className="page-heading row">
        <div><h1>Problem Management</h1><p>Create, edit, filter, and delete coding problems.</p></div>
        <button className="primary-button" onClick={() => { setEditing(null); setFormOpen(true); }}><Plus size={16} /> New Problem</button>
      </div>
      {error && <div className="alert danger">{error.message}</div>}
      <section className="panel">
        <div className="filters">
          <input placeholder="Search by title" value={query} onChange={(e) => setQuery(e.target.value)} />
          <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}><option value="">All difficulties</option><option>Easy</option><option>Medium</option><option>Hard</option></select>
          <input placeholder="Filter by tag" value={tag} onChange={(e) => setTag(e.target.value)} />
        </div>
        <DataTable
          rows={filtered}
          columns={[
            { key: 'title', header: 'Title', render: (row) => <strong>{row.title}</strong> },
            { key: 'difficulty', header: 'Difficulty', render: (row) => <span className="badge">{row.difficulty}</span> },
            { key: 'tags', header: 'Tags', render: (row) => row.tags?.join(', ') || 'None' },
            { key: 'cases', header: 'Cases', render: (row) => `${row.sampleTestCases?.length || 0} sample / ${row.hiddenTestCases?.length || 0} hidden` },
            { key: 'actions', header: 'Actions', render: (row) => <div className="action-row"><button className="icon-button" onClick={() => { setEditing(row); setFormOpen(true); }}><Edit size={16} /></button><button className="icon-button danger" onClick={() => removeProblem(row)}><Trash2 size={16} /></button></div> },
          ]}
        />
      </section>
      {formOpen && <div className="modal"><div className="modal-panel wide"><ProblemForm initialProblem={editing} onSubmit={saveProblem} onCancel={() => setFormOpen(false)} saving={saving} /></div></div>}
    </div>
  );
};

export default Problems;
