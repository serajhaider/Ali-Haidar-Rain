import React, { useRef } from 'react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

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
  maxTilt = 7,
  as = 'div',
}) => {
  const reduced = usePrefersReducedMotion();
  const ref = useRef<HTMLElement>(null);

  const reset = () => {
    if (ref.current) ref.current.style.transform = '';
  };

  const onMove = (event: React.MouseEvent<HTMLElement>) => {
    const node = ref.current;
    if (!node || reduced) return;
    const rect = node.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    const rotateY = px * maxTilt;
    const rotateX = -py * maxTilt;
    node.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale(1.015)`;
  };

  const classes = `tilt-card ${className}`.trim();
  const shared = {
    ref: ref as React.Ref<HTMLDivElement & HTMLElement>,
    className: classes,
    style,
    onMouseMove: reduced ? undefined : onMove,
    onMouseLeave: reduced ? undefined : reset,
  };

  if (as === 'article') {
    return <article {...shared}>{children}</article>;
  }

  return <div {...shared}>{children}</div>;
};
