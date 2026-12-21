import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle, Stethoscope } from 'lucide-react';
import { DOCTOR_INFO, CLINICAL_VALUES } from '../../lib/constants';
import { Reveal } from '../motion/Reveal';
import { TiltCard } from '../motion/TiltCard';

export const AboutPreview: React.FC = () => {
  return (
    <section className="section section-white">
      <div className="container">
        <div className="split-about">
          <Reveal>
            <div className="section-subtitle">
              <Stethoscope size={16} />
              Professional Background
            </div>
            <h2 className="section-title">
              Dedicated Medical Practitioner Serving Patients in Nepal
            </h2>
            <p style={{ fontSize: '1.05rem', lineHeight: 1.7, marginBottom: '1.25rem' }}>
              <strong>{DOCTOR_INFO.name}</strong> completed his Bachelor of Medicine, Bachelor of Surgery (<strong>{DOCTOR_INFO.qualification}</strong>) from <strong>{DOCTOR_INFO.medicalCollege}</strong>, one of Nepal's established medical teaching institutions.
            </p>
            <p style={{ lineHeight: 1.7, marginBottom: '1.75rem', color: 'var(--navy-600)' }}>
              Over <strong>2 years of comprehensive clinical experience</strong>, Dr. Ali has focused on acute and preventive clinical care, thorough diagnostic evaluations, and fostering open dialogue with patients and families.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <CheckCircle size={18} color="var(--emerald-600)" />
                <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>Evidence-Based Practice</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <CheckCircle size={18} color="var(--emerald-600)" />
                <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>Patient Education</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <CheckCircle size={18} color="var(--emerald-600)" />
                <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>Preventive Screening</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <CheckCircle size={18} color="var(--emerald-600)" />
                <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>Empathetic Care</span>
              </div>
            </div>

            <Link to="/about" className="btn btn-outline">
              <span>Read Full Biography & Values</span>
              <ArrowRight size={18} />
            </Link>
          </Reveal>

          <div className="value-stack">
            {CLINICAL_VALUES.slice(0, 3).map((val, idx) => (
              <Reveal key={idx} delay={0.08 * idx}>
              <TiltCard className="card card-interactive" style={{ padding: '1.5rem' }}>
                <h3 style={{ fontSize: '1.15rem', marginBottom: '0.4rem', color: 'var(--navy-900)' }}>
                  {val.title}
                </h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--navy-600)', marginBottom: 0 }}>
                  {val.description}
                </p>
              </TiltCard>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

