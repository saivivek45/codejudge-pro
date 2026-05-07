import React from 'react';
import { Plus, Trash2 } from 'lucide-react';

const emptyTest = { input: '', expectedOutput: '' };
const starterLanguages = ['cpp', 'python', 'javascript'];

const normalizeProblem = (problem) => ({
  title: problem?.title || '',
  description: problem?.description || '',
  difficulty: problem?.difficulty || 'Easy',
  inputFormat: problem?.inputFormat || '',
  outputFormat: problem?.outputFormat || '',
  constraints: problem?.constraints || '',
  tags: Array.isArray(problem?.tags) ? problem.tags.join(', ') : '',
  sampleTestCases: problem?.sampleTestCases?.length ? problem.sampleTestCases : [{ ...emptyTest }],
  hiddenTestCases: problem?.hiddenTestCases?.length ? problem.hiddenTestCases : [{ ...emptyTest }],
  starterCode: {
    cpp: problem?.starterCode?.cpp || '',
    python: problem?.starterCode?.python || '',
    javascript: problem?.starterCode?.javascript || '',
  },
});

const ProblemForm = ({ initialProblem, onSubmit, onCancel, saving }) => {
  const [form, setForm] = React.useState(() => normalizeProblem(initialProblem));

  React.useEffect(() => {
    setForm(normalizeProblem(initialProblem));
  }, [initialProblem]);

  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const updateCase = (group, index, field, value) => {
    setForm((current) => ({
      ...current,
      [group]: current[group].map((testCase, itemIndex) =>
        itemIndex === index ? { ...testCase, [field]: value } : testCase
      ),
    }));
  };

  const addCase = (group) => setForm((current) => ({ ...current, [group]: [...current[group], { ...emptyTest }] }));
  const removeCase = (group, index) => setForm((current) => ({
    ...current,
    [group]: current[group].filter((_, itemIndex) => itemIndex !== index),
  }));

  const submit = (event) => {
    event.preventDefault();
    onSubmit({
      ...form,
      title: form.title.trim(),
      tags: form.tags.split(',').map((tag) => tag.trim()).filter(Boolean),
      sampleTestCases: form.sampleTestCases.filter((item) => item.input || item.expectedOutput),
      hiddenTestCases: form.hiddenTestCases.filter((item) => item.input || item.expectedOutput),
    });
  };

  return (
    <form className="problem-form" onSubmit={submit}>
      <div className="form-grid">
        <label>Title<input value={form.title} onChange={(e) => update('title', e.target.value)} required /></label>
        <label>Difficulty
          <select value={form.difficulty} onChange={(e) => update('difficulty', e.target.value)}>
            <option>Easy</option><option>Medium</option><option>Hard</option>
          </select>
        </label>
      </div>
      <label>Description<textarea rows={5} value={form.description} onChange={(e) => update('description', e.target.value)} /></label>
      <div className="form-grid">
        <label>Input Format<textarea rows={3} value={form.inputFormat} onChange={(e) => update('inputFormat', e.target.value)} /></label>
        <label>Output Format<textarea rows={3} value={form.outputFormat} onChange={(e) => update('outputFormat', e.target.value)} /></label>
      </div>
      <label>Constraints<textarea rows={3} value={form.constraints} onChange={(e) => update('constraints', e.target.value)} /></label>
      <label>Tags<input placeholder="arrays, dp, strings" value={form.tags} onChange={(e) => update('tags', e.target.value)} /></label>

      {['sampleTestCases', 'hiddenTestCases'].map((group) => (
        <section key={group} className="form-section">
          <div className="section-heading">
            <h3>{group === 'sampleTestCases' ? 'Sample Test Cases' : 'Hidden Test Cases'}</h3>
            <button type="button" className="secondary-button" onClick={() => addCase(group)}><Plus size={16} /> Add</button>
          </div>
          {form[group].map((testCase, index) => (
            <div className="test-row" key={`${group}-${index}`}>
              <textarea placeholder="Input" value={testCase.input} onChange={(e) => updateCase(group, index, 'input', e.target.value)} />
              <textarea placeholder="Expected output" value={testCase.expectedOutput} onChange={(e) => updateCase(group, index, 'expectedOutput', e.target.value)} />
              <button type="button" className="icon-button danger" onClick={() => removeCase(group, index)}><Trash2 size={16} /></button>
            </div>
          ))}
        </section>
      ))}

      <section className="form-section">
        <h3>Starter Code</h3>
        {starterLanguages.map((language) => (
          <label key={language}>{language}
            <textarea
              rows={5}
              value={form.starterCode[language]}
              onChange={(e) => update('starterCode', { ...form.starterCode, [language]: e.target.value })}
            />
          </label>
        ))}
      </section>

      <div className="form-actions">
        <button type="button" className="secondary-button" onClick={onCancel}>Cancel</button>
        <button className="primary-button" disabled={saving}>{saving ? 'Saving...' : 'Save Problem'}</button>
      </div>
    </form>
  );
};

export default ProblemForm;
