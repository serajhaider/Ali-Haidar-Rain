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

            <h1 className="hero-heading">{DOCTOR_INFO.name}</h1>

            {/* <strong>NMC: {DOCTOR_INFO.nmcNumber}</strong> */}

            <p className="hero-lead">
              Medical Practitioner • {DOCTOR_INFO.country}
            </p>

            <p className="hero-desc">
              A dedicated medical practitioner with 2 years of comprehensive clinical experience, holding an MBBS degree from the prestigious National Medical College, Nepal. Committed to delivering patient-centered communication, meticulous clinical assessments, and evidence-based preventive healthcare.
            </p>

            <div className="cred-list">
              <div className="cred-pill">
                <CheckCircle2 size={17} />
                <span>NMC Reg. No. 37397</span>
              </div>
              <div className="cred-pill">
                <CheckCircle2 size={17} />
                <span>MBBS - National Medical College</span>
              </div>
              <div className="cred-pill">
                <CheckCircle2 size={17} />
                <span>Evidence-Based Medicine</span>
              </div>
            </div>

            <div className="hero-actions">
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
