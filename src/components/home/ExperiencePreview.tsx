import React from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, ArrowRight, Calendar, Building2, Check } from 'lucide-react';
import { Reveal } from '../motion/Reveal';
import { TiltCard } from '../motion/TiltCard';

export const ExperiencePreview: React.FC = () => {
  return (
    <section className="section section-tint">
      <div className="container">
        <Reveal className="section-header">
          <div className="section-subtitle">
            <Briefcase size={16} />
            Clinical Journey
          </div>
          <h2 className="section-title">Professional Medical Experience</h2>
          <div style={{ marginTop: '0.85rem', marginBottom: '0.85rem' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                backgroundColor: 'var(--accent-100)',
                color: 'var(--accent-700)',
                padding: '0.45rem 1.25rem',
                borderRadius: 'var(--radius-full)',
                fontSize: '0.95rem',
                fontWeight: 700,
                letterSpacing: '0.01em',
                border: '1px solid rgba(13, 148, 136, 0.25)',
                boxShadow: 'var(--shadow-xs)',
              }}
            >
              2 Years of Clinical Experience
            </span>
          </div>
          <p className="section-desc">
            A verifiable chronological overview of patient consultations, ward duties, and acute care management.
          </p>
        </Reveal>

        <div className="timeline-stagger" style={{ maxWidth: '920px' }}>
          <Reveal>
          <TiltCard className="card" style={{ position: 'relative', borderLeft: '4px solid var(--primary-600)' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem', marginBottom: '0.75rem' }}>
              <div>
                <span className="badge badge-blue" style={{ marginBottom: '0.35rem' }}>
                  Current / Recent
                </span>
                <h3 style={{ fontSize: '1.25rem', color: 'var(--navy-900)' }}>
                  Medical Officer / Clinical Practitioner
                </h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--navy-700)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
                  <Building2 size={16} color="var(--primary-600)" />
                  <span style={{ fontWeight: 600, color: 'var(--navy-800)' }}>Palata Basic Hospital, Kalikot</span>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--navy-600)', fontSize: '0.85rem' }}>
                <Calendar size={15} />
                <span style={{ fontWeight: 600 }}>2 Years</span>
              </div>
            </div>
            <p style={{ fontSize: '0.95rem', color: 'var(--navy-700)', marginBottom: '0.75rem' }}>
              Conducting outpatient clinical evaluations, ordering diagnostic workups, and managing general medical cases with focus on comprehensive patient recovery and adherence.
            </p>
          </TiltCard>
          </Reveal>

          <Reveal delay={0.08}>
          <TiltCard className="card" style={{ position: 'relative', borderLeft: '4px solid var(--accent-600)' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem', marginBottom: '0.75rem' }}>
              <div>
                <span className="badge badge-teal" style={{ marginBottom: '0.35rem' }}>
                  Rotational Internship
                </span>
                <h3 style={{ fontSize: '1.25rem', color: 'var(--navy-900)' }}>
                  Compulsory Rotatory Medical Intern
                </h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--navy-600)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
                  <Building2 size={16} color="var(--accent-600)" />
                  <span>National Medical College & Teaching Hospital, Nepal</span>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--navy-500)', fontSize: '0.85rem' }}>
                <Calendar size={15} />
                <span>12 Months Comprehensive Clinical Rotation</span>
              </div>
            </div>
            <p style={{ fontSize: '0.95rem', color: 'var(--navy-700)', marginBottom: '0.75rem' }}>
              Hands-on training across Internal Medicine, General Surgery, Paediatrics, Obstetrics & Gynaecology, Emergency Services, and Community Medicine.
            </p>
          </TiltCard>
          </Reveal>
        </div>

        <div style={{ textAlign: 'center', marginTop: '2.5rem' }}>
          <Link to="/experience" className="btn btn-secondary">
            <span>Explore Detailed Experience Timeline</span>
            <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </section>
  );
};

