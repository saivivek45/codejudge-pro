import React from 'react';

const LoadingState = ({ text = 'Loading...' }) => (
  <div className="loading-state">
    <span className="spinner" />
    <p>{text}</p>
  </div>
);

export default LoadingState;
