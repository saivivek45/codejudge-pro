import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { parseApiError, submissionService } from '../services/api';
import { connectSubmissionSocket } from '../services/socket';
import { useAuth } from '../context/AuthContext';

const getProblemId = (submission) => {
  if (!submission?.problem) return null;
  return typeof submission.problem === 'string' ? submission.problem : submission.problem._id;
};

export const useSubmissions = () => {
  const navigate = useNavigate();
  const { token, user } = useAuth();
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadSubmissions = useCallback(async () => {
    if (!token) {
      navigate('/login', { replace: true });
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const response = await submissionService.getSubmissions();
      const sorted = [...(response.data.submissions || [])].sort(
        (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
      );
      setSubmissions(sorted);
    } catch (requestError) {
      const apiError = parseApiError(requestError, 'Unable to load submissions.');
      setError(apiError);
      setSubmissions([]);
    } finally {
      setLoading(false);
    }
  }, [navigate, token]);

  useEffect(() => {
    loadSubmissions();
  }, [loadSubmissions]);

  useEffect(() => {
    if (!token || !user?.id) {
      return undefined;
    }

    const socket = connectSubmissionSocket();
    const handleStatus = (payload) => {
      if (payload?.userId !== user.id) {
        return;
      }

      setSubmissions((current) => {
        const index = current.findIndex((submission) => getProblemId(submission) === payload.problemId);
        if (index === -1) {
          return current;
        }

        const next = [...current];
        next[index] = {
          ...next[index],
          status: payload.status || next[index].status,
          totalCases: payload.totalCases ?? next[index].totalCases,
          passedCases: payload.passedCases ?? next[index].passedCases,
        };
        return next;
      });
    };

    socket.on('submission_status', handleStatus);

    return () => {
      socket.off('submission_status', handleStatus);
    };
  }, [token, user?.id]);

  return useMemo(
    () => ({
      submissions,
      loading,
      error,
      refresh: loadSubmissions,
    }),
    [error, loadSubmissions, loading, submissions]
  );
};
