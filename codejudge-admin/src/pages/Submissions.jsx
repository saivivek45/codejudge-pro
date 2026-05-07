import React, { useMemo, useState } from 'react';
import { Eye, X } from 'lucide-react';
import DataTable from '../components/Tables/DataTable';
import LoadingState from '../components/LoadingState';
import { useSubmissions } from '../hooks/useSubmissions';
import { formatDate, statusClass } from '../utils/format';

const Submissions = () => {
  const [filters, setFilters] = useState({ user: '', problem: '', status: '', language: '' });
  const stableFilters = useMemo(() => filters, [filters]);
  const { submissions, loading, error } = useSubmissions(stableFilters);
  const [selected, setSelected] = useState(null);

  if (loading) return <LoadingState text="Loading submissions..." />;

  return (
    <div className="page-stack">
      <div className="page-heading"><h1>Submission Monitoring</h1><p>Inspect platform-wide submissions, verdicts, code, and suspicious activity.</p></div>
      {error && <div className="alert danger">{error.message}</div>}
      <section className="panel">
        <div className="filters">
          <input placeholder="User id" value={filters.user} onChange={(e) => setFilters({ ...filters, user: e.target.value })} />
          <input placeholder="Problem id" value={filters.problem} onChange={(e) => setFilters({ ...filters, problem: e.target.value })} />
          <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}><option value="">All statuses</option><option>Passed</option><option>Failed</option><option>Error</option></select>
          <select value={filters.language} onChange={(e) => setFilters({ ...filters, language: e.target.value })}><option value="">All languages</option><option value="cpp">cpp</option><option value="python">python</option><option value="javascript">javascript</option></select>
        </div>
        <DataTable
          rows={submissions}
          columns={[
            { key: 'user', header: 'User', render: (row) => <div><strong>{row.user?.name || 'Unknown'}</strong><small>{row.user?.email}</small></div> },
            { key: 'problem', header: 'Problem', render: (row) => row.problem?.title || 'Problem deleted' },
            { key: 'language', header: 'Language' },
            { key: 'status', header: 'Status', render: (row) => <span className={statusClass(row.status)}>{row.status}</span> },
            { key: 'cases', header: 'Cases', render: (row) => `${row.passedCases || 0}/${row.totalCases || 0}` },
            { key: 'spam', header: '10m Activity', render: (row) => <span className={row.spamScore > 20 ? 'badge danger' : 'badge'}>{row.spamScore || 0}</span> },
            { key: 'created', header: 'Date', render: (row) => formatDate(row.createdAt) },
            { key: 'actions', header: 'Inspect', render: (row) => <button className="icon-button" onClick={() => setSelected(row)}><Eye size={16} /></button> },
          ]}
        />
      </section>
      {selected && (
        <div className="modal">
          <div className="modal-panel wide">
            <div className="section-heading">
              <h2>Submission Inspector</h2>
              <button className="icon-button" onClick={() => setSelected(null)}><X size={18} /></button>
            </div>
            <div className="inspector-grid">
              <div><strong>User</strong><span>{selected.user?.name} ({selected.user?.email})</span></div>
              <div><strong>Problem</strong><span>{selected.problem?.title}</span></div>
              <div><strong>Status</strong><span className={statusClass(selected.status)}>{selected.status}</span></div>
              <div><strong>Language</strong><span>{selected.language}</span></div>
            </div>
            <h3>Code</h3>
            <pre className="code-block">{selected.code}</pre>
            <h3>Verdict Breakdown</h3>
            <div className="case-list">
              {selected.results?.map((result, index) => (
                <div key={index} className="case-card">
                  <span className={result.passed ? 'badge success' : 'badge danger'}>Case {index + 1}: {result.passed ? 'Passed' : 'Failed'}</span>
                  <div className="case-grid">
                    <pre><strong>Input</strong>{'\n'}{result.input}</pre>
                    <pre><strong>Expected</strong>{'\n'}{result.expectedOutput}</pre>
                    <pre><strong>User Output</strong>{'\n'}{result.userOutput || '(empty)'}</pre>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Submissions;
