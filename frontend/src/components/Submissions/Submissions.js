import React from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw, History } from 'lucide-react';
import LoadingSpinner from '../Common/LoadingSpinner';
import { useSubmissions } from '../../hooks/useSubmissions';

const getStatusColor = (status) => {
  switch (status?.toLowerCase()) {
    case 'passed':
      return 'text-green-700 bg-green-100';
    case 'failed':
      return 'text-red-700 bg-red-100';
    case 'error':
      return 'text-red-800 bg-red-100';
    case 'running':
      return 'text-yellow-800 bg-yellow-100';
    default:
      return 'text-secondary-700 bg-secondary-100';
  }
};

const getProblemTitle = (submission) => submission.problem?.title || 'Problem';

const getProblemHref = (submission) => {
  const problemId = typeof submission.problem === 'string' ? submission.problem : submission.problem?._id;
  return problemId ? `/problems/${problemId}` : '/problems';
};

const getPassedCases = (submission) => {
  if (typeof submission.passedCases === 'number') return submission.passedCases;
  return submission.results?.filter((result) => result.passed).length || 0;
};

const getTotalCases = (submission) => {
  if (typeof submission.totalCases === 'number') return submission.totalCases;
  return submission.results?.length || 0;
};

const formatDate = (dateValue) => {
  if (!dateValue) return 'Unknown date';
  return new Date(dateValue).toLocaleString();
};

const Submissions = () => {
  const { submissions, loading, error, refresh } = useSubmissions();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900">Submission History</h1>
          <p className="text-secondary-600">Latest submissions first, with live status updates.</p>
        </div>
        <button
          onClick={refresh}
          disabled={loading}
          className="btn-secondary inline-flex items-center justify-center gap-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {loading ? (
        <LoadingSpinner text="Loading submissions..." />
      ) : error ? (
        <div className="card border-red-200 bg-red-50 p-6">
          <p className="font-medium text-red-800">{error.message}</p>
        </div>
      ) : submissions.length === 0 ? (
        <div className="card p-8 text-center">
          <History className="mx-auto mb-4 h-10 w-10 text-secondary-400" />
          <p className="text-secondary-600">You have not made any submissions yet.</p>
          <Link to="/problems" className="mt-4 inline-flex btn-primary">
            Solve a Problem
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-secondary-200 bg-white shadow-sm">
          <div className="hidden grid-cols-12 gap-4 border-b border-secondary-200 bg-secondary-50 px-5 py-3 text-xs font-semibold uppercase text-secondary-500 md:grid">
            <div className="col-span-5">Problem</div>
            <div className="col-span-2">Language</div>
            <div className="col-span-2">Status</div>
            <div className="col-span-3">Date</div>
          </div>

          <div className="divide-y divide-secondary-200">
            {submissions.map((submission) => (
              <div key={submission._id} className="grid grid-cols-1 gap-3 px-5 py-4 md:grid-cols-12 md:items-center md:gap-4">
                <div className="md:col-span-5">
                  <Link to={getProblemHref(submission)} className="font-semibold text-secondary-900 hover:text-primary-700">
                    {getProblemTitle(submission)}
                  </Link>
                  <div className="mt-1 text-sm text-secondary-500">
                    {getPassedCases(submission)} / {getTotalCases(submission)} cases passed
                  </div>
                </div>
                <div className="text-sm capitalize text-secondary-700 md:col-span-2">
                  <span className="md:hidden font-medium text-secondary-500">Language: </span>
                  {submission.language || 'Unknown'}
                </div>
                <div className="md:col-span-2">
                  <span className={`inline-flex rounded-full px-3 py-1 text-sm font-medium ${getStatusColor(submission.status)}`}>
                    {submission.status || 'Unknown'}
                  </span>
                </div>
                <div className="text-sm text-secondary-600 md:col-span-3">
                  {formatDate(submission.createdAt)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Submissions;
