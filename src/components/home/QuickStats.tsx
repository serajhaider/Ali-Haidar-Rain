import React from 'react';
import { Award, Clock, GraduationCap, HeartHandshake } from 'lucide-react';
import { DOCTOR_INFO } from '../../lib/constants';
import { Reveal } from '../motion/Reveal';
import { TiltCard } from '../motion/TiltCard';

export const QuickStats: React.FC = () => {
  const stats = [
    {
      icon: Clock,
      label: 'Clinical Experience',
      value: '2 Years',
      subtitle: 'Post-MBBS patient care & clinical practice',
    },
    {
      icon: GraduationCap,
      label: 'Medical Qualification',
      value: DOCTOR_INFO.qualification,
      subtitle: 'National Medical College, Nepal',
    },
    {
      icon: Award,
      label: 'Medical College',
      value: 'NMC Nepal',
      subtitle: 'Accredited medical training institution',
    },
    {
      icon: HeartHandshake,
      label: 'Care Philosophy',
      value: 'Patient First',
      subtitle: 'Compassionate, ethical & evidence-guided',
    },
  ];

  return (
    <section
      style={{
        paddingTop: '2.5rem',
        paddingBottom: '2.5rem',
        backgroundColor: '#ffffff',
        borderBottom: '1px solid var(--navy-200)',
      }}
    >
      <div className="container">
        <div className="stats-grid">
          {stats.map((item, idx) => {
            const Icon = item.icon;
            return (
              <Reveal key={idx} delay={idx * 0.06}>
              <TiltCard
                className="card stat-card"
                style={{
                  backgroundColor: 'var(--glass-bg-strong)',
                }}
              >
                <div
                  style={{
                    width: '52px',
                    height: '52px',
                    borderRadius: 'var(--radius-lg)',
                    backgroundColor: 'var(--primary-100)',
                    color: 'var(--primary-700)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Icon size={26} />
                </div>
                <div>
                  <div
                    style={{
                      fontFamily: 'var(--font-heading)',
                      fontSize: '1.35rem',
                      fontWeight: 800,
                      color: 'var(--navy-900)',
                      lineHeight: 1.2,
                    }}
                  >
                    {item.value}
                  </div>
                  <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--primary-700)', marginTop: '0.15rem' }}>
                    {item.label}
                  </div>
                  <div style={{ fontSize: '0.785rem', color: 'var(--navy-500)', marginTop: '0.15rem' }}>
                    {item.subtitle}
                  </div>
                </div>
              </TiltCard>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
};

