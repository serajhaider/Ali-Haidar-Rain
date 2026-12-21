import React, { useState } from 'react';
import { Stethoscope, User } from 'lucide-react';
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
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              backgroundColor: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '1rem',
              color: '#0284c7',
              boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
            }}
          >
            <Stethoscope size={32} />
          </div>
          <strong style={{ fontSize: '1.1rem', color: '#0f172a' }}>
            {DOCTOR_INFO.name}
          </strong>
          <span style={{ fontSize: '0.875rem', color: '#0369a1', marginTop: '0.25rem' }}>
            {DOCTOR_INFO.qualification}
          </span>
          <span style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.2rem' }}>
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
            <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#0284c7', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Verified Medical Doctor
            </div>
            <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#0f172a' }}>
              {badgeText}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

