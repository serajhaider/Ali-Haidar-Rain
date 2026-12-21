import React from 'react';

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  maxTilt?: number;
  as?: 'div' | 'article';
}

export const TiltCard: React.FC<TiltCardProps> = ({
  children,
  className = '',
  style,
  as = 'div',
}) => {
  const classes = `tilt-card ${className}`.trim();
  const shared = {
    className: classes,
    style: {
      transition: 'transform var(--transition-normal), box-shadow var(--transition-normal)',
      ...style,
    },
  };

  if (as === 'article') {
    return <article {...shared}>{children}</article>;
  }

  return <div {...shared}>{children}</div>;
};

