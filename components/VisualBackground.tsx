
import React from 'react';

const VisualBackground: React.FC = () => {
  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden opacity-30">
      <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
        <path
          d="M 10 0 Q 30 30 10 60 Q -10 90 20 100"
          stroke="#00a884"
          strokeWidth="0.5"
          fill="transparent"
          className="animate-pulse"
        />
        <path
          d="M 90 0 Q 70 40 90 70 Q 110 90 80 100"
          stroke="#00a884"
          strokeWidth="0.3"
          fill="transparent"
        />
        <path
          d="M 50 0 C 60 30 40 70 50 100"
          stroke="#00a884"
          strokeWidth="0.2"
          fill="transparent"
          strokeDasharray="5,5"
        />
      </svg>
    </div>
  );
};

export default VisualBackground;
