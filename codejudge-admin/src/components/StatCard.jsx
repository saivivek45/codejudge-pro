import React from 'react';

const StatCard = ({ label, value, tone = 'neutral', icon: Icon }) => (
  <div className={`stat-card ${tone}`}>
    <div>
      <span>{label}</span>
      <strong>{value ?? 0}</strong>
    </div>
    {Icon && <Icon size={24} />}
  </div>
);

export default StatCard;
