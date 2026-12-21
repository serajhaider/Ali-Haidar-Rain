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
    <main style={{ paddingBottom: '5rem' }}>
      {/* Header Banner */}
      <section className="page-hero">
        <div className="container">
          <div className="page-hero-copy">
            <div className="section-subtitle">
              <Briefcase size={16} />
              Professional Track Record
            </div>
            <h1 style={{ marginBottom: '1rem' }}>Clinical Experience & Training</h1>
            <div style={{ marginBottom: '1rem' }}>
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
                }}
              >
                2 Years of Clinical Experience
              </span>
            </div>
            <p style={{ fontSize: '1.15rem', color: 'var(--navy-600)', lineHeight: 1.7 }}>
              A verifiable chronological overview of Dr. Ali Haidar Rain's medical practice, training rotations, and hospital experience in Nepal.
            </p>
          </div>
        </div>
      </section>

      {/* Transparency Note */}
      <div className="container" style={{ marginTop: '2.5rem' }}>
        <div className="alert alert-info">
          <Info size={22} color="var(--primary-700)" style={{ flexShrink: 0, marginTop: '2px' }} />
          <div>
            <strong style={{ fontSize: '0.9rem', color: 'var(--primary-900)' }}>
              Official Medical Registration (NMC No. 37397):
            </strong>
            <p style={{ fontSize: '0.85rem', color: 'var(--navy-700)', marginTop: '0.2rem', marginBottom: 0 }}>
              Dr. Ali Haidar Rain is registered with the Nepal Medical Council under <strong>NMC Registration No. 37397</strong>. In accordance with professional transparency, verifiable clinical appointments and institutional affiliations are documented below.
            </p>
          </div>
        </div>
      </div>

      {/* Main Experience Timeline */}
      <section className="section section-white" style={{ paddingTop: '1.5rem' }}>
        <div className="container">
          <div style={{ maxWidth: '960px' }}>
            <div className="timeline-stagger">
              <Reveal>
              <TiltCard
                className="card"
                style={{
                  borderLeft: '5px solid var(--primary-600)',
                  padding: '2rem',
                }}
              >
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', marginBottom: '1rem' }}>
                  <div>
                    <span className="badge badge-blue" style={{ marginBottom: '0.5rem' }}>
                      Clinical Practice
                    </span>
                    <h2 style={{ fontSize: '1.4rem', color: 'var(--navy-900)' }}>
                      Medical Officer / General Clinical Practice
                    </h2>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.35rem', color: 'var(--navy-700)', fontSize: '0.95rem' }}>
                      <Building2 size={18} color="var(--primary-600)" />
                      <span style={{ fontWeight: 600, color: 'var(--navy-800)' }}>Palata Basic Hospital, Kalikot</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--navy-600)', fontSize: '0.9rem' }}>
                    <Calendar size={16} />
                    <span style={{ fontWeight: 600 }}>2 Years</span>
                  </div>
                </div>

                <p style={{ fontSize: '1rem', color: 'var(--navy-700)', lineHeight: 1.7, marginBottom: '1.25rem' }}>
                  Delivering non-emergency and emergency medical consultations, conducting comprehensive history-taking, formulating differential diagnoses, ordering targeted investigations, and recommending evidence-based treatment regimens.
                </p>

                <h4 style={{ fontSize: '0.95rem', color: 'var(--navy-900)', marginBottom: '0.75rem' }}>
                  Core Clinical Responsibilities:
                </h4>
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.25rem' }}>
                  <li style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', fontSize: '0.9rem', color: 'var(--navy-700)' }}>
                    <CheckCircle size={16} color="var(--emerald-600)" style={{ flexShrink: 0, marginTop: '3px' }} />
                    <span>Examining and managing acute presentations (fever, respiratory distress, abdominal pain, trauma triage).</span>
                  </li>
                  <li style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', fontSize: '0.9rem', color: 'var(--navy-700)' }}>
                    <CheckCircle size={16} color="var(--emerald-600)" style={{ flexShrink: 0, marginTop: '3px' }} />
                    <span>Providing continuous patient monitoring in inpatient wards, documenting progress notes, and coordinating with senior specialists.</span>
                  </li>
                  <li style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', fontSize: '0.9rem', color: 'var(--navy-700)' }}>
                    <CheckCircle size={16} color="var(--emerald-600)" style={{ flexShrink: 0, marginTop: '3px' }} />
                    <span>Counselling patients on dietary restrictions, lifestyle management for hypertension, and medication adherence.</span>
                  </li>
                </ul>


              </TiltCard>
              </Reveal>

              <Reveal delay={0.08}>
              <TiltCard
                className="card"
                style={{
                  borderLeft: '5px solid var(--accent-600)',
                  padding: '2rem',
                }}
              >
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', marginBottom: '1rem' }}>
                  <div>
                    <span className="badge badge-teal" style={{ marginBottom: '0.5rem' }}>
                      Accredited Clinical Training
                    </span>
                    <h2 style={{ fontSize: '1.4rem', color: 'var(--navy-900)' }}>
                      Compulsory Rotatory Residential Medical Intern
                    </h2>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.35rem', color: 'var(--navy-700)', fontSize: '0.95rem' }}>
                      <Building2 size={18} color="var(--accent-600)" />
                      <span>{DOCTOR_INFO.medicalCollege} & Teaching Hospital, Nepal</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--navy-600)', fontSize: '0.9rem' }}>
                    <Calendar size={16} />
                    <span>12 Full-Time Rotational Months</span>
                  </div>
                </div>

                <p style={{ fontSize: '1rem', color: 'var(--navy-700)', lineHeight: 1.7, marginBottom: '1.25rem' }}>
                  Intensive 1-year clinical rotation mandated by the Nepal Medical Council (NMC) across major clinical disciplines, acquiring practical competency in procedures, acute emergency care, and patient management.
                </p>

                <h4 style={{ fontSize: '0.95rem', color: 'var(--navy-900)', marginBottom: '0.75rem' }}>
                  Completed Clinical Rotations:
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.75rem', marginBottom: '1.25rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                    <Stethoscope size={16} color="var(--primary-600)" />
                    <span>Internal Medicine</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                    <Activity size={16} color="var(--primary-600)" />
                    <span>General Surgery & Casualty</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                    <HeartPulse size={16} color="var(--primary-600)" />
                    <span>Paediatrics & Neonatology</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                    <FileBadge size={16} color="var(--primary-600)" />
                    <span>Obstetrics & Gynaecology</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                    <FileBadge size={16} color="var(--primary-600)" />
                    <span>Orthopaedics & Emergency</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                    <FileBadge size={16} color="var(--primary-600)" />
                    <span>Community Health & Rural Post</span>
                  </div>
                </div>

                <p style={{ fontSize: '0.9rem', color: 'var(--navy-600)', marginBottom: 0 }}>
                  Mastered essential bedside clinical skills: IV cannulation, catheterisation, NG tube placement, arterial blood gas sampling, basic life support (BLS), wound care, and operative assistance.
                </p>
              </TiltCard>
              </Reveal>

              <Reveal delay={0.12}>
              <TiltCard
                className="card"
                style={{
                  borderLeft: '5px solid var(--primary-800)',
                  padding: '2rem',
                }}
              >
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', marginBottom: '0.75rem' }}>
                  <div>
                    <span className="badge badge-blue" style={{ marginBottom: '0.5rem' }}>
                      Medical Degree
                    </span>
                    <h2 style={{ fontSize: '1.4rem', color: 'var(--navy-900)' }}>
                      Bachelor of Medicine, Bachelor of Surgery (MBBS)
                    </h2>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.35rem', color: 'var(--navy-700)', fontSize: '0.95rem' }}>
                      <Building2 size={18} color="var(--primary-800)" />
                      <span>{DOCTOR_INFO.medicalCollege}, Nepal</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--navy-600)', fontSize: '0.9rem' }}>
                    <Calendar size={16} />
                    <span>Full 5-Year Academic Curriculum</span>
                  </div>
                </div>

                <p style={{ fontSize: '0.95rem', color: 'var(--navy-700)', lineHeight: 1.6, marginBottom: 0 }}>
                  Completed comprehensive medical curriculum covering Anatomy, Physiology, Biochemistry, Pathology, Pharmacology, Microbiology, Forensic Medicine, Community Medicine, and Clinical Sciences.
                </p>
              </TiltCard>
              </Reveal>
            </div>

            <div style={{ textAlign: 'center', marginTop: '3.5rem' }}>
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

