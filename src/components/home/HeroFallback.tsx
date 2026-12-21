import React from 'react';

/** Static rings in the existing primary / teal palette. Used on mobile, low-power, and reduced motion. */
export const HeroFallback: React.FC = () => {
  return (
    <div className="hero-fallback" aria-hidden="true">
      <svg viewBox="0 0 420 420" fill="none">
        <circle cx="214" cy="200" r="132" stroke="#0284c7" strokeWidth="14" opacity="0.35" />
        <circle cx="230" cy="214" r="86" stroke="#0d9488" strokeWidth="8" opacity="0.7" />
        <circle cx="198" cy="188" r="46" stroke="#0369a1" strokeWidth="6" opacity="0.55" />
        <circle cx="210" cy="200" r="18" fill="#7cc5fb" />
        <circle cx="292" cy="132" r="7" fill="#14b8a6" opacity="0.85" />
        <circle cx="128" cy="268" r="5" fill="#0c87e8" opacity="0.7" />
      </svg>
    </div>
  );
};
