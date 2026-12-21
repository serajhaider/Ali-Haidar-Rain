import React from 'react';
import { AlertTriangle, Info } from 'lucide-react';
import { MEDICAL_DISCLAIMER_TEXT } from '../../lib/constants';

interface MedicalDisclaimerProps {
  compact?: boolean;
  className?: string;
  customText?: string;
}

export const MedicalDisclaimer: React.FC<MedicalDisclaimerProps> = ({
  compact = false,
  className = '',
  customText,
}) => {
  return (
    <aside
      className={`alert alert-info ${className}`}
      role="note"
      aria-label="Medical Disclaimer"
      style={{
        margin: compact ? '1rem 0' : '2rem 0',
        padding: compact ? '0.75rem 1rem' : '1.25rem 1.5rem',
        borderRadius: 'var(--radius-xl)',
        backgroundColor: 'var(--primary-50)',
        border: '1px solid var(--primary-200)',
      }}
    >
      <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'flex-start' }}>
        <Info
          size={22}
          color="var(--primary-700)"
          style={{ flexShrink: 0, marginTop: '2px' }}
        />
        <div>
          <strong
            style={{
              display: 'block',
              fontSize: '0.9rem',
              color: 'var(--primary-900)',
              marginBottom: '0.25rem',
            }}
          >
            Medical Information Notice
          </strong>
          <p
            style={{
              fontSize: '0.85rem',
              color: 'var(--navy-700)',
              lineHeight: 1.55,
              marginBottom: 0,
            }}
          >
            {customText || MEDICAL_DISCLAIMER_TEXT}
          </p>
        </div>
      </div>
    </aside>
  );
};

