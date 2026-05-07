import React from 'react';
import { AlertTriangle, CheckCircle2, EyeOff, XCircle } from 'lucide-react';

const statusStyles = {
  Passed: {
    panel: 'bg-green-50 border-green-200',
    text: 'text-green-800',
    badge: 'bg-green-100 text-green-800',
    Icon: CheckCircle2,
  },
  Failed: {
    panel: 'bg-red-50 border-red-200',
    text: 'text-red-800',
    badge: 'bg-red-100 text-red-800',
    Icon: XCircle,
  },
  Error: {
    panel: 'bg-red-50 border-red-200',
    text: 'text-red-800',
    badge: 'bg-red-100 text-red-800',
    Icon: AlertTriangle,
  },
  Running: {
    panel: 'bg-yellow-50 border-yellow-200',
    text: 'text-yellow-800',
    badge: 'bg-yellow-100 text-yellow-800',
    Icon: AlertTriangle,
  },
};

const normalizeOutput = (value) => {
  if (value === undefined || value === null || value === '') {
    return '(empty output)';
  }
  return value;
};

const SubmissionResult = ({ result, liveStatus, error }) => {
  const effectiveStatus = liveStatus?.status || result?.status || (error ? 'Error' : null);
  const styles = statusStyles[effectiveStatus] || statusStyles.Running;
  const Icon = styles.Icon;
  const totalCases = result?.totalCases ?? liveStatus?.totalCases ?? 0;
  const passedCases = result?.passedCases ?? liveStatus?.passedCases ?? 0;
  const results = result?.results || [];
  const sampleResults = results.filter((item) => item.isSample);
  const hiddenResults = results.filter((item) => !item.isSample);
  const hiddenFailed = hiddenResults.filter((item) => !item.passed).length;

  if (!result && !liveStatus && !error) {
    return (
      <div className="text-center py-10">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-secondary-100">
          <EyeOff className="h-6 w-6 text-secondary-500" />
        </div>
        <p className="text-secondary-600">Submit your code to see the verdict.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className={`rounded-lg border p-4 ${styles.panel}`}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <Icon className={`h-5 w-5 ${styles.text}`} />
            <span className={`text-lg font-semibold ${styles.text}`}>
              {effectiveStatus || 'Running'}
            </span>
          </div>
          <span className={`inline-flex w-fit items-center rounded-full px-3 py-1 text-sm font-medium ${styles.badge}`}>
            {passedCases} / {totalCases || '-'} cases passed
          </span>
        </div>
        {error?.message && (
          <p className="mt-3 text-sm text-red-800">{error.message}</p>
        )}
        {error?.detail && (
          <pre className="mt-3 max-h-36 overflow-auto rounded border border-red-200 bg-white p-3 text-xs text-red-900">
            {error.detail}
          </pre>
        )}
      </div>

      {sampleResults.length > 0 && (
        <div className="space-y-3">
          <h4 className="font-semibold text-secondary-900">Sample Test Cases</h4>
          {sampleResults.map((testCase, index) => (
            <div key={`${testCase.input}-${index}`} className="rounded-lg border border-secondary-200 bg-white p-4">
              <div className="mb-3 flex items-center justify-between gap-3">
                <span className="font-medium text-secondary-900">Sample {index + 1}</span>
                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                  testCase.passed ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                  {testCase.passed ? 'Passed' : 'Failed'}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-3">
                <div>
                  <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-secondary-500">Input</div>
                  <pre className="overflow-auto rounded border border-secondary-200 bg-secondary-50 p-3 text-sm text-secondary-800">
                    {normalizeOutput(testCase.input)}
                  </pre>
                </div>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <div>
                    <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-secondary-500">Expected</div>
                    <pre className="overflow-auto rounded border border-secondary-200 bg-secondary-50 p-3 text-sm text-secondary-800">
                      {normalizeOutput(testCase.expectedOutput)}
                    </pre>
                  </div>
                  <div>
                    <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-secondary-500">Your Output</div>
                    <pre className={`overflow-auto rounded border p-3 text-sm ${
                      testCase.passed
                        ? 'border-green-200 bg-green-50 text-green-900'
                        : 'border-red-200 bg-red-50 text-red-900'
                    }`}>
                      {normalizeOutput(testCase.userOutput)}
                    </pre>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {hiddenResults.length > 0 && (
        <div className="rounded-lg border border-secondary-200 bg-secondary-50 p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h4 className="font-semibold text-secondary-900">Hidden Test Cases</h4>
              <p className="text-sm text-secondary-600">Detailed hidden inputs and outputs are kept private.</p>
            </div>
            <span className={`rounded-full px-3 py-1 text-sm font-medium ${
              hiddenFailed === 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
            }`}>
              {hiddenResults.length - hiddenFailed} / {hiddenResults.length} passed
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default SubmissionResult;
