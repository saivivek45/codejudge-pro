import React, { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { problemService, parseApiError } from '../../services/api';
import { toast } from 'react-hot-toast';
import { ArrowLeft, Code2, Send } from 'lucide-react';
import LoadingSpinner from '../Common/LoadingSpinner';
import Editor from '@monaco-editor/react';
import { useSubmitCode } from '../../hooks/useSubmitCode';
import SubmissionResult from '../Submissions/SubmissionResult';

const languages = [
  {
    value: 'cpp',
    label: 'C++',
    editorLanguage: 'cpp',
    defaultCode:
      '#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n\n    // Write your solution here\n    return 0;\n}\n',
  },
  {
    value: 'python',
    label: 'Python',
    editorLanguage: 'python',
    defaultCode: '# Write your solution here\n',
  },
  {
    value: 'javascript',
    label: 'JavaScript',
    editorLanguage: 'javascript',
    defaultCode: '// Write your solution here\n',
  },
];

const getDifficultyColor = (difficulty) => {
  switch (difficulty?.toLowerCase()) {
    case 'easy':
      return 'text-green-700 bg-green-100';
    case 'medium':
      return 'text-yellow-700 bg-yellow-100';
    case 'hard':
      return 'text-red-700 bg-red-100';
    default:
      return 'text-gray-700 bg-gray-100';
  }
};

const ProblemDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [problem, setProblem] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [code, setCode] = useState(languages[0].defaultCode);
  const [selectedLanguage, setSelectedLanguage] = useState('cpp');
  const [activeTab, setActiveTab] = useState('problem');
  const { submitCode, loading: isSubmitting, result, error, liveStatus, setError } = useSubmitCode(id);

  const selectedLanguageConfig = useMemo(
    () => languages.find((language) => language.value === selectedLanguage) || languages[0],
    [selectedLanguage]
  );

  useEffect(() => {
    const loadProblem = async () => {
      try {
        setIsLoading(true);
        const response = await problemService.getProblem(id);
        setProblem(response.data.data);
      } catch (requestError) {
        const apiError = parseApiError(requestError, 'Problem not found');
        toast.error(apiError.message);
        navigate('/problems', { replace: true });
      } finally {
        setIsLoading(false);
      }
    };

    loadProblem();
  }, [id, navigate]);

  const handleLanguageChange = (event) => {
    const nextLanguage = event.target.value;
    const nextConfig = languages.find((language) => language.value === nextLanguage) || languages[0];
    const currentTemplate = selectedLanguageConfig.defaultCode;

    setSelectedLanguage(nextLanguage);
    if (!code.trim() || code === currentTemplate) {
      setCode(nextConfig.defaultCode);
    }
  };

  const handleSubmit = async () => {
    setError(null);
    const response = await submitCode({ code, language: selectedLanguage });

    if (response.success) {
      toast.success(response.data.status === 'Passed' ? 'Accepted' : 'Submission completed');
      setActiveTab('result');
      return;
    }

    toast.error(response.error.message);
    setActiveTab('result');
  };

  if (isLoading) {
    return <LoadingSpinner text="Loading problem..." />;
  }

  if (!problem) {
    return (
      <div className="text-center py-12">
        <h2 className="mb-4 text-2xl font-bold text-secondary-900">Problem not found</h2>
        <button onClick={() => navigate('/problems')} className="btn-primary">
          Back to Problems
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/problems')} className="btn-secondary flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </button>
          <div>
            <h1 className="text-2xl font-bold text-secondary-900">{problem.title}</h1>
            <div className="mt-1 flex items-center gap-2">
              <span className={`rounded px-2 py-1 text-xs font-medium ${getDifficultyColor(problem.difficulty)}`}>
                {problem.difficulty}
              </span>
              <span className="text-sm text-secondary-600">Problem #{problem._id?.slice(-6)}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <div className="mb-4 flex gap-1">
            <button
              onClick={() => setActiveTab('problem')}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                activeTab === 'problem'
                  ? 'bg-primary-100 text-primary-700'
                  : 'text-secondary-600 hover:bg-secondary-100 hover:text-secondary-900'
              }`}
            >
              Problem
            </button>
            <button
              onClick={() => setActiveTab('result')}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                activeTab === 'result'
                  ? 'bg-primary-100 text-primary-700'
                  : 'text-secondary-600 hover:bg-secondary-100 hover:text-secondary-900'
              }`}
            >
              Result
            </button>
          </div>

          {activeTab === 'problem' && (
            <div className="space-y-6">
              <section>
                <h3 className="mb-3 text-lg font-semibold text-secondary-900">Description</h3>
                <p className="whitespace-pre-wrap leading-relaxed text-secondary-700">{problem.description}</p>
              </section>

              <section>
                <h3 className="mb-3 text-lg font-semibold text-secondary-900">Input Format</h3>
                <p className="whitespace-pre-wrap leading-relaxed text-secondary-700">{problem.inputFormat}</p>
              </section>

              <section>
                <h3 className="mb-3 text-lg font-semibold text-secondary-900">Output Format</h3>
                <p className="whitespace-pre-wrap leading-relaxed text-secondary-700">{problem.outputFormat}</p>
              </section>

              {problem.sampleTestCases?.length > 0 && (
                <section>
                  <h3 className="mb-3 text-lg font-semibold text-secondary-900">Sample Test Cases</h3>
                  <div className="space-y-4">
                    {problem.sampleTestCases.map((testCase, index) => (
                      <div key={`${testCase.input}-${index}`} className="rounded-lg bg-secondary-50 p-4">
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                          <div>
                            <h4 className="mb-2 font-medium text-secondary-900">Input</h4>
                            <pre className="overflow-auto rounded border bg-white p-3 text-sm text-secondary-700">
                              {testCase.input}
                            </pre>
                          </div>
                          <div>
                            <h4 className="mb-2 font-medium text-secondary-900">Expected Output</h4>
                            <pre className="overflow-auto rounded border bg-white p-3 text-sm text-secondary-700">
                              {testCase.expectedOutput}
                            </pre>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}

          {activeTab === 'result' && (
            <SubmissionResult result={result} liveStatus={liveStatus} error={error} />
          )}
        </div>

        <div className="card p-6">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <Code2 className="h-5 w-5 text-primary-600" />
              <h3 className="text-lg font-semibold text-secondary-900">Code Editor</h3>
            </div>
            <select value={selectedLanguage} onChange={handleLanguageChange} className="input-field sm:w-44">
              {languages.map((language) => (
                <option key={language.value} value={language.value}>
                  {language.label}
                </option>
              ))}
            </select>
          </div>

          <div className="overflow-hidden rounded-lg border border-secondary-300">
            <Editor
              height="460px"
              language={selectedLanguageConfig.editorLanguage}
              value={code}
              onChange={(value) => setCode(value || '')}
              theme="vs-dark"
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                lineNumbers: 'on',
                roundedSelection: false,
                scrollBeyondLastLine: false,
                automaticLayout: true,
                wordWrap: 'on',
              }}
            />
          </div>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-secondary-500">
              {liveStatus?.status === 'Running' ? 'Running test cases...' : 'Your code is submitted exactly as shown.'}
            </p>
            <button
              onClick={handleSubmit}
              disabled={isSubmitting || !code.trim()}
              className="btn-primary inline-flex items-center justify-center gap-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  <span>Submitting...</span>
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  <span>Submit</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProblemDetail;
