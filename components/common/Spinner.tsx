import React from 'react';

const Spinner: React.FC<{ className?: string }> = ({ className = 'w-5 h-5 border-current' }) => (
  <div
    className={`animate-spin rounded-full border-2 border-t-transparent ${className}`}
    role="status"
    aria-live="polite"
  >
    <span className="sr-only">Loading...</span>
  </div>
);

export default Spinner;
