import React from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, ArrowRight, Calendar, Building2 } from 'lucide-react';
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
          <div style={{ marginTop: '0.9rem', marginBottom: '0.9rem' }}>
            <span className="exp-pill">2 Years of Clinical Experience</span>
          </div>
          <p className="section-desc">
            A verifiable chronological overview of patient consultations, ward duties, and acute care management.
          </p>
        </Reveal>

        <div className="timeline-stagger timeline-wrap">
          <Reveal>
            <TiltCard className="card timeline-card">
              <div className="timeline-card-head">
                <div>
                  <span className="badge badge-blue" style={{ marginBottom: '0.35rem' }}>
                    Current / Recent
                  </span>
                  <h3 className="timeline-role">Medical Officer / Clinical Practitioner</h3>
                  <div className="timeline-org">
                    <Building2 size={16} />
                    <span>Palata Basic Hospital, Kalikot</span>
                  </div>
                </div>
                <div className="timeline-period">
                  <Calendar size={15} />
                  <span>2 Years</span>
                </div>
              </div>
              <p className="timeline-text">
                Conducting outpatient clinical evaluations, ordering diagnostic workups, and managing general medical cases with focus on comprehensive patient recovery and adherence.
              </p>
            </TiltCard>
          </Reveal>

          <Reveal delay={0.08}>
            <TiltCard className="card timeline-card timeline-card--brass">
              <div className="timeline-card-head">
                <div>
                  <span className="badge badge-teal" style={{ marginBottom: '0.35rem' }}>
                    Rotational Internship
                  </span>
                  <h3 className="timeline-role">Compulsory Rotatory Medical Intern</h3>
                  <div className="timeline-org timeline-org--plain">
                    <Building2 size={16} />
                    <span>National Medical College & Teaching Hospital, Nepal</span>
                  </div>
                </div>
                <div className="timeline-period">
                  <Calendar size={15} />
                  <span>12 Months Comprehensive Clinical Rotation</span>
                </div>
              </div>
              <p className="timeline-text">
                Hands-on training across Internal Medicine, General Surgery, Paediatrics, Obstetrics & Gynaecology, Emergency Services, and Community Medicine.
              </p>
            </TiltCard>
          </Reveal>
        </div>

        <div className="section-cta-center">
          <Link to="/experience" className="btn btn-secondary experience-glow-cta">
            <span>Explore Detailed Experience Timeline</span>
            <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </section>
  );
};
