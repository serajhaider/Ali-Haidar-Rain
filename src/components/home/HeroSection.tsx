import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, User, CheckCircle2 } from 'lucide-react';
import { DOCTOR_INFO } from '../../lib/constants';
import { HeroVisual } from './HeroVisual';

export const HeroSection: React.FC = () => {
  return (
    <section className="hero-section">
      <div className="container">
        <div className="hero-grid">
          <div className="hero-copy">
            <div className="hero-kicker">Medical practice · Nepal</div>

            <h1
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 'clamp(2.6rem, 5.2vw, 4.1rem)',
                fontWeight: 800,
                color: 'var(--navy-900)',
                lineHeight: 1.04,
                marginBottom: '0.65rem',
                letterSpacing: '-0.045em',
              }}
            >
              {DOCTOR_INFO.name}
            </h1>

            <div
              style={{
                fontSize: '1.25rem',
                fontWeight: 800,
                color: 'var(--primary-700)',
                marginBottom: '0.65rem',
                letterSpacing: '0.02em',
              }}
            >
              {/* <strong>NMC: {DOCTOR_INFO.nmcNumber}</strong> */}
            </div>

            <p
              style={{
                fontSize: 'clamp(1.05rem, 1.8vw, 1.2rem)',
                color: 'var(--navy-600)',
                fontWeight: 600,
                marginBottom: '1.25rem',
                letterSpacing: '0.01em',
              }}
            >
              Medical Practitioner • {DOCTOR_INFO.country}
            </p>

            <p
              style={{
                fontSize: '1.05rem',
                color: 'var(--navy-700)',
                lineHeight: 1.75,
                marginBottom: '2rem',
                maxWidth: '34rem',
              }}
            >
              A dedicated medical practitioner with 2 years of comprehensive clinical experience, holding an MBBS degree from the prestigious National Medical College, Nepal. Committed to delivering patient-centered communication, meticulous clinical assessments, and evidence-based preventive healthcare.
            </p>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '0.75rem 1.35rem',
                marginBottom: '2.25rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.9rem', color: 'var(--navy-800)', fontWeight: 500 }}>
                <CheckCircle2 size={18} color="var(--emerald-600)" />
                <span>NMC Reg. No. 37397</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.9rem', color: 'var(--navy-800)', fontWeight: 500 }}>
                <CheckCircle2 size={18} color="var(--emerald-600)" />
                <span>MBBS - National Medical College</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.9rem', color: 'var(--navy-800)', fontWeight: 500 }}>
                <CheckCircle2 size={18} color="var(--emerald-600)" />
                <span>Evidence-Based Medicine</span>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
              <Link to="/appointment" className="btn btn-primary btn-lg">
                <Calendar size={20} />
                <span>Request Appointment Enquiry</span>
              </Link>
              <Link to="/about" className="btn btn-secondary btn-lg">
                <User size={20} />
                <span>View Full Profile</span>
              </Link>
            </div>
          </div>

          <HeroVisual />
        </div>
      </div>
    </section>
  );
};
