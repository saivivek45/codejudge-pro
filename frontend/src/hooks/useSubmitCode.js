import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { parseApiError, submissionService } from '../services/api';
import { connectSubmissionSocket } from '../services/socket';
import { useAuth } from '../context/AuthContext';

export const useSubmitCode = (problemId) => {
  const navigate = useNavigate();
  const { token, user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [liveStatus, setLiveStatus] = useState(null);

  useEffect(() => {
    if (!token || !user?.id) {
      return undefined;
    }

    const socket = connectSubmissionSocket();
    const handleStatus = (payload) => {
      if (payload?.userId !== user.id || payload?.problemId !== problemId) {
        return;
      }

      setLiveStatus(payload);
      setResult((current) => {
        if (!current) return current;
        return {
          ...current,
          status: payload.status || current.status,
          totalCases: payload.totalCases ?? current.totalCases,
          passedCases: payload.passedCases ?? current.passedCases,
        };
      });
    };

    socket.on('submission_status', handleStatus);

    return () => {
      socket.off('submission_status', handleStatus);
    };
  }, [problemId, token, user?.id]);

  const submitCode = useCallback(
    async ({ code, language }) => {
      const trimmedCode = code?.trim();

      if (!token) {
        const apiError = { type: 'unauthorized', message: 'Please log in to submit code.' };
        setError(apiError);
        navigate('/login', { replace: true });
        return {
          success: false,
          error: apiError,
        };
      }

      if (!problemId) {
        const apiError = { type: 'request_error', message: 'Problem id is missing.' };
        setError(apiError);
        return {
          success: false,
          error: apiError,
        };
      }

      if (!trimmedCode) {
        const apiError = { type: 'validation', message: 'Please write some code before submitting.' };
        setError(apiError);
        return {
          success: false,
          error: apiError,
        };
      }

      try {
        setLoading(true);
        setError(null);
        setLiveStatus({ problemId, status: 'Running' });

        const response = await submissionService.submitCode(problemId, code, language);
        const data = response.data;

        if (data.success) {
          setResult(data);
          return { success: true, data };
        }

        const apiError = { type: 'request_error', message: data.message || 'Submission failed' };
        setError(apiError);
        return { success: false, error: apiError };
      } catch (requestError) {
        const apiError = parseApiError(requestError, 'Submission failed. Please try again.');
        setError(apiError);
        return { success: false, error: apiError };
      } finally {
        setLoading(false);
      }
    },
    [navigate, problemId, token]
  );

  return useMemo(
    () => ({
      submitCode,
      loading,
      result,
      error,
      liveStatus,
      setResult,
      setError,
    }),
    [error, liveStatus, loading, result, submitCode]
  );
};
