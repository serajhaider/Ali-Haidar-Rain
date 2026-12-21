import React from 'react';

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  delay?: number;
  as?: 'div' | 'section' | 'article';
}

export const Reveal: React.FC<RevealProps> = ({
  children,
  className,
  style,
  as = 'div',
}) => {
  const Tag = as;
  return (
    <Tag className={className} style={style}>
      {children}
    </Tag>
  );
};

