import React, { Suspense, useRef } from 'react';
import { DOCTOR_INFO } from '../../lib/constants';
import { DoctorPhoto } from '../common/DoctorPhoto';
import { useCanRenderHero3d } from '../../hooks/useCanRenderHero3d';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { HeroFallback } from './HeroFallback';

const HeroCanvas = React.lazy(() => import('./HeroCanvas'));

class HeroErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }

  render() {
    if (this.state.failed) return this.props.fallback;
    return this.props.children;
  }
}

export const HeroVisual: React.FC = () => {
  const reduced = usePrefersReducedMotion();
  const can3d = useCanRenderHero3d();
  const show3d = can3d && !reduced;
  const pointer = useRef({ x: 0, y: 0 });

  const onMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!show3d) return;
    const rect = event.currentTarget.getBoundingClientRect();
    pointer.current.x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    pointer.current.y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
  };

  return (
    <div className="hero-visual" onMouseMove={onMove}>
      <div className="hero-canvas-slot">
        {show3d ? (
          <Suspense fallback={<HeroFallback />}>
            <HeroErrorBoundary fallback={<HeroFallback />}>
              <HeroCanvas pointer={pointer} />
            </HeroErrorBoundary>
          </Suspense>
        ) : (
          <HeroFallback />
        )}
      </div>
      <div className="hero-photo">
        <DoctorPhoto
          size="hero"
          showBadge={true}
          badgeText={`${DOCTOR_INFO.qualification} • 2 Years Experience`}
        />
      </div>
    </div>
  );
};
