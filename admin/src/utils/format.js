export const formatDate = (value) => (value ? new Date(value).toLocaleString() : 'Unknown');
export const titleCase = (value = '') => value.charAt(0).toUpperCase() + value.slice(1);
export const statusClass = (status = '') => {
  const key = status.toLowerCase();
  if (key === 'passed') return 'badge success';
  if (key === 'failed' || key === 'error') return 'badge danger';
  return 'badge warning';
};
