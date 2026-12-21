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
            <p className="about-lead">
              <strong>{DOCTOR_INFO.name}</strong> completed his Bachelor of Medicine, Bachelor of Surgery (<strong>{DOCTOR_INFO.qualification}</strong>) from <strong>{DOCTOR_INFO.medicalCollege}</strong>, one of Nepal's established medical teaching institutions.
            </p>
            <p className="callout-panel about-callout">
              Over <strong>2 years of comprehensive clinical experience</strong>, Dr. Ali has focused on acute and preventive clinical care, thorough diagnostic evaluations, and fostering open dialogue with patients and families.
            </p>

            <div className="check-list">
              <div className="check-item">
                <CheckCircle size={18} />
                <span>Evidence-Based Practice</span>
              </div>
              <div className="check-item">
                <CheckCircle size={18} />
                <span>Patient Education</span>
              </div>
              <div className="check-item">
                <CheckCircle size={18} />
                <span>Preventive Screening</span>
              </div>
              <div className="check-item">
                <CheckCircle size={18} />
                <span>Empathetic Care</span>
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
                <TiltCard className="card card-interactive value-card">
                  <h3>{val.title}</h3>
                  <p>{val.description}</p>
                </TiltCard>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
