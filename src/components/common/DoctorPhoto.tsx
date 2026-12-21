import React, { useState } from 'react';
import { Stethoscope } from 'lucide-react';
import { DOCTOR_INFO } from '../../lib/constants';

interface DoctorPhotoProps {
  size?: 'sm' | 'md' | 'lg' | 'hero';
  showBadge?: boolean;
  badgeText?: string;
  className?: string;
  altText?: string;
}

export const DoctorPhoto: React.FC<DoctorPhotoProps> = ({
  size = 'md',
  showBadge = true,
  badgeText = `${DOCTOR_INFO.qualification} • 2 Years Experience`,
  className = '',
  altText = `${DOCTOR_INFO.name}, ${DOCTOR_INFO.qualification} - Medical Doctor in Nepal`,
}) => {
  const [imageError, setImageError] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  // Size variations
  const sizeStyles = {
    sm: { width: '120px', maxWidth: '100%' },
    md: { width: '280px', maxWidth: '100%' },
    lg: { width: '380px', maxWidth: '100%' },
    hero: { width: '420px', maxWidth: '100%' },
  };

  return (
    <div
      className={`doctor-portrait-frame ${className}`}
      style={sizeStyles[size]}
    >
      {!imageError ? (
        <img
          src="/images/doctor-ali.jpg"
          alt={altText}
          className="doctor-portrait-image"
          onLoad={() => setImageLoaded(true)}
          onError={() => {
            console.warn('Doctor photo failed to load from /images/doctor-ali.jpg. Rendering accessible fallback.');
            setImageError(true);
          }}
          loading="eager"
        />
      ) : (
        <div className="doctor-fallback-avatar">
          <div className="doctor-fallback-icon">
            <Stethoscope size={32} />
          </div>
          <strong className="doctor-fallback-name">
            {DOCTOR_INFO.name}
          </strong>
          <span className="doctor-fallback-qual">
            {DOCTOR_INFO.qualification}
          </span>
          <span className="doctor-fallback-college">
            {DOCTOR_INFO.medicalCollege}
          </span>
        </div>
      )}

      {showBadge && (
        <div className="doctor-portrait-badge">
          <div className="doctor-portrait-badge-icon">
            <Stethoscope size={22} />
          </div>
          <div>
            <div className="doctor-badge-label">
              Verified Medical Doctor
            </div>
            <div className="doctor-badge-text">
              {badgeText}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
