import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Building2,
  Calendar,
  CheckCircle,
  FileBadge,
  Info,
  Activity,
  Stethoscope,
  HeartPulse,
} from 'lucide-react';
import { DOCTOR_INFO } from '../lib/constants';
import { Reveal } from '../components/motion/Reveal';
import { TiltCard } from '../components/motion/TiltCard';

export const ExperiencePage: React.FC = () => {
  useEffect(() => {
    document.title = `Clinical Experience | ${DOCTOR_INFO.name}`;
    window.scrollTo(0, 0);
  }, []);

  return (
    <main>
      {/* Header Banner */}
      <section className="page-hero">
        <div className="container">
          <div className="page-hero-copy">
            <div className="section-subtitle">
              <Briefcase size={16} />
              Professional Track Record
            </div>
            <h1 style={{ marginBottom: '1rem' }}>Clinical Experience &amp; Training</h1>
            <div style={{ marginBottom: '1.15rem' }}>
              <span className="exp-pill">2 Years of Clinical Experience</span>
            </div>
            <p className="page-hero-lead">
              A verifiable chronological overview of Dr. Ali Haidar Rain's medical practice, training rotations, and hospital experience in Nepal.
            </p>
          </div>
        </div>
      </section>

      {/* Transparency Note */}
      <div className="container" style={{ marginTop: '2.25rem' }}>
        <div className="alert alert-info">
          <Info size={22} color="var(--primary-700)" style={{ flexShrink: 0, marginTop: '2px' }} />
          <div>
            <strong style={{ fontSize: '0.92rem', color: 'var(--primary-900)', display: 'block' }}>
              Official Medical Registration (NMC No. 37397):
            </strong>
            <p style={{ fontSize: '0.87rem', color: 'var(--navy-700)', marginTop: '0.25rem', marginBottom: 0, lineHeight: 1.65 }}>
              Dr. Ali Haidar Rain is registered with the Nepal Medical Council under <strong>NMC Registration No. 37397</strong>. In accordance with professional transparency, verifiable clinical appointments and institutional affiliations are documented below.
            </p>
          </div>
        </div>
      </div>

      {/* Main Experience Timeline */}
      <section className="section section-white" style={{ paddingTop: '1.5rem' }}>
        <div className="container">
          <div className="timeline-wrap">
            <div className="timeline-stagger">
              <Reveal>
                <TiltCard className="card timeline-card" style={{ padding: '2rem' }}>
                  <div className="timeline-card-head">
                    <div>
                      <span className="badge badge-blue" style={{ marginBottom: '0.45rem' }}>
                        Clinical Practice
                      </span>
                      <h2 className="timeline-role">
                        Medical Officer / General Clinical Practice
                      </h2>
                      <div className="timeline-org">
                        <Building2 size={18} />
                        <span>Palata Basic Hospital, Kalikot</span>
                      </div>
                    </div>
                    <div className="timeline-period">
                      <Calendar size={16} />
                      <span>2 Years</span>
                    </div>
                  </div>

                  <p className="timeline-text" style={{ marginBottom: '1.25rem' }}>
                    Delivering non-emergency and emergency medical consultations, conducting comprehensive history-taking, formulating differential diagnoses, ordering targeted investigations, and recommending evidence-based treatment regimens.
                  </p>

                  <h4 className="timeline-subhead">
                    Core Clinical Responsibilities:
                  </h4>
                  <ul className="resp-list">
                    <li className="resp-item">
                      <CheckCircle size={16} />
                      <span>Examining and managing acute presentations (fever, respiratory distress, abdominal pain, trauma triage).</span>
                    </li>
                    <li className="resp-item">
                      <CheckCircle size={16} />
                      <span>Providing continuous patient monitoring in inpatient wards, documenting progress notes, and coordinating with senior specialists.</span>
                    </li>
                    <li className="resp-item">
                      <CheckCircle size={16} />
                      <span>Counselling patients on dietary restrictions, lifestyle management for hypertension, and medication adherence.</span>
                    </li>
                  </ul>
                </TiltCard>
              </Reveal>

              <Reveal delay={0.08}>
                <TiltCard className="card timeline-card timeline-card--brass" style={{ padding: '2rem' }}>
                  <div className="timeline-card-head">
                    <div>
                      <span className="badge badge-teal" style={{ marginBottom: '0.45rem' }}>
                        Accredited Clinical Training
                      </span>
                      <h2 className="timeline-role">
                        Compulsory Rotatory Residential Medical Intern
                      </h2>
                      <div className="timeline-org timeline-org--plain">
                        <Building2 size={18} />
                        <span>{DOCTOR_INFO.medicalCollege} &amp; Teaching Hospital, Nepal</span>
                      </div>
                    </div>
                    <div className="timeline-period">
                      <Calendar size={16} />
                      <span>12 Full-Time Rotational Months</span>
                    </div>
                  </div>

                  <p className="timeline-text" style={{ marginBottom: '1.25rem' }}>
                    Intensive 1-year clinical rotation mandated by the Nepal Medical Council (NMC) across major clinical disciplines, acquiring practical competency in procedures, acute emergency care, and patient management.
                  </p>

                  <h4 className="timeline-subhead">
                    Completed Clinical Rotations:
                  </h4>
                  <div className="rotations-grid">
                    <div className="rotation-item">
                      <Stethoscope size={16} />
                      <span>Internal Medicine</span>
                    </div>
                    <div className="rotation-item">
                      <Activity size={16} />
                      <span>General Surgery &amp; Casualty</span>
                    </div>
                    <div className="rotation-item">
                      <HeartPulse size={16} />
                      <span>Paediatrics &amp; Neonatology</span>
                    </div>
                    <div className="rotation-item">
                      <FileBadge size={16} />
                      <span>Obstetrics &amp; Gynaecology</span>
                    </div>
                    <div className="rotation-item">
                      <FileBadge size={16} />
                      <span>Orthopaedics &amp; Emergency</span>
                    </div>
                    <div className="rotation-item">
                      <FileBadge size={16} />
                      <span>Community Health &amp; Rural Post</span>
                    </div>
                  </div>

                  <p className="timeline-closing">
                    Mastered essential bedside clinical skills: IV cannulation, catheterisation, NG tube placement, arterial blood gas sampling, basic life support (BLS), wound care, and operative assistance.
                  </p>
                </TiltCard>
              </Reveal>

              <Reveal delay={0.12}>
                <TiltCard className="card timeline-card timeline-card--deep" style={{ padding: '2rem' }}>
                  <div className="timeline-card-head" style={{ marginBottom: '0.75rem' }}>
                    <div>
                      <span className="badge badge-blue" style={{ marginBottom: '0.45rem' }}>
                        Medical Degree
                      </span>
                      <h2 className="timeline-role">
                        Bachelor of Medicine, Bachelor of Surgery (MBBS)
                      </h2>
                      <div className="timeline-org">
                        <Building2 size={18} />
                        <span>{DOCTOR_INFO.medicalCollege}, Nepal</span>
                      </div>
                    </div>
                    <div className="timeline-period">
                      <Calendar size={16} />
                      <span>Full 5-Year Academic Curriculum</span>
                    </div>
                  </div>

                  <p className="timeline-text">
                    Completed comprehensive medical curriculum covering Anatomy, Physiology, Biochemistry, Pathology, Pharmacology, Microbiology, Forensic Medicine, Community Medicine, and Clinical Sciences.
                  </p>
                </TiltCard>
              </Reveal>
            </div>

            <div className="section-cta-center" style={{ marginTop: '3.25rem' }}>
              <Link to="/appointment" className="btn btn-primary btn-lg">
                <Calendar size={18} />
                <span>Submit Appointment Enquiry</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

    </main>
  );
};
