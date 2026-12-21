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
    <section className="stats-section">
      <div className="container">
        <div className="stats-grid">
          {stats.map((item, idx) => {
            const Icon = item.icon;
            return (
              <Reveal key={idx} delay={idx * 0.06}>
                <TiltCard className="card stat-card">
                  <div className="stat-icon">
                    <Icon size={24} />
                  </div>
                  <div className="stat-body">
                    <div className="stat-value">{item.value}</div>
                    <div className="stat-label">{item.label}</div>
                    <div className="stat-sub">{item.subtitle}</div>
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
