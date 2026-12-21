import React from 'react';
import { DOCTOR_INFO } from '../../lib/constants';
import { DoctorPhoto } from '../common/DoctorPhoto';

export const HeroVisual: React.FC = () => {
  return (
    <div className="hero-visual" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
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

