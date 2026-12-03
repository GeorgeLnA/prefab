import React from 'react';

const STAR = 'M12 2.5l2.95 6.2 6.8.82-5.02 4.67 1.3 6.71L12 17.6l-6.03 3.3 1.3-6.71L2.25 9.52l6.8-.82L12 2.5z';

const Row: React.FC<{ className: string; size: string }> = ({ className, size }) => (
  <span className={`flex ${className}`} aria-hidden="true">
    {[0, 1, 2, 3, 4].map((index) => (
      <svg key={index} className={`${size} shrink-0`} viewBox="0 0 24 24" fill="currentColor">
        <path d={STAR} />
      </svg>
    ))}
  </span>
);

// Five stars filled to the rating, including halves. The number is read out to screen readers.
const Stars: React.FC<{ rating: number; size?: 'sm' | 'md' }> = ({ rating, size = 'md' }) => {
  const filled = (Math.max(0, Math.min(5, rating)) / 5) * 100;
  const dimensions = size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';
  return (
    <span className="relative inline-flex align-middle" role="img" aria-label={`Rated ${rating} out of 5`}>
      <Row className="text-gray-300" size={dimensions} />
      <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${filled}%` }}>
        <Row className="text-primary" size={dimensions} />
      </span>
    </span>
  );
};

export default Stars;
