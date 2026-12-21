import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  GraduationCap,
  Award,
  Clock,
  HeartHandshake,
  CheckCircle2,
  Calendar,
  ShieldAlert,
  MapPin,
  FileText,
  Building,
} from 'lucide-react';
import { DOCTOR_INFO, CLINICAL_VALUES } from '../lib/constants';
import { DoctorPhoto } from '../components/common/DoctorPhoto';
import { Reveal } from '../components/motion/Reveal';
import { TiltCard } from '../components/motion/TiltCard';

export const AboutPage: React.FC = () => {
  useEffect(() => {
    document.title = `About ${DOCTOR_INFO.name} | MBBS Doctor in Nepal`;
    window.scrollTo(0, 0);
  }, []);

  return (
    <main style={{ paddingBottom: '5rem' }}>
      {/* Header Banner */}
      <section className="page-hero">
        <div className="container">
          <div className="page-hero-copy">
            <div className="section-subtitle">
              <GraduationCap size={16} />
              Doctor Profile & Credentials
            </div>
            <h1 style={{ marginBottom: '1rem' }}>About Dr. Ali Haidar Rain</h1>
            <p style={{ fontSize: '1.15rem', color: 'var(--navy-600)', lineHeight: 1.7 }}>
              Get to know Dr. Ali Haidar's educational background, medical philosophy, clinical journey, and core values dedicated to advancing public health in Nepal.
            </p>
          </div>
        </div>
      </section>

      {/* Main Profile & Photo Grid */}
      <section className="section section-white">
        <div className="container">
          <div className="split-editorial">
            {/* Left: Doctor Portrait */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <DoctorPhoto
                size="lg"
                showBadge={true}
                badgeText={`${DOCTOR_INFO.qualification} • ${DOCTOR_INFO.medicalCollege}`}
              />

              <div
                className="card"
                style={{
                  width: '100%',
                  maxWidth: '380px',
                  marginTop: '2rem',
                  padding: '1.5rem',
                  backgroundColor: 'var(--navy-50)',
                }}
              >
                <h4 style={{ fontSize: '1rem', color: 'var(--navy-900)', marginBottom: '1rem' }}>
                  Quick Verification Summary
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.9rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--navy-500)' }}>Degree:</span>
                    <strong style={{ color: 'var(--navy-800)' }}>{DOCTOR_INFO.qualification}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--navy-500)' }}>Alumni:</span>
                    <strong style={{ color: 'var(--navy-800)' }}>NMC Nepal</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: 'var(--navy-500)' }}>Experience:</span>
                    <span className="badge badge-teal" style={{ fontWeight: 700 }}>2 Years</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: 'var(--navy-500)' }}>Council Reg.:</span>
                    <strong style={{ color: 'var(--primary-700)', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                      <CheckCircle2 size={15} color="var(--emerald-600)" />
                      {DOCTOR_INFO.registrationNumber}
                    </strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: 'var(--navy-500)' }}>Hospital:</span>
                    <strong style={{ color: 'var(--navy-800)', textAlign: 'right' }}>{DOCTOR_INFO.hospitalAffiliation}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--navy-500)' }}>Country:</span>
                    <strong style={{ color: 'var(--navy-800)' }}>{DOCTOR_INFO.country}</strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Bio and Academic Background */}
            <div className="longform">
              <h2 style={{ marginBottom: '1.25rem' }}>Professional Profile & Journey</h2>
              <p style={{ fontSize: '1.05rem', lineHeight: 1.8, marginBottom: '1.25rem' }}>
                <strong>{DOCTOR_INFO.name}</strong> is a medical doctor who completed his formal medical degree (Bachelor of Medicine, Bachelor of Surgery — <strong>{DOCTOR_INFO.qualification}</strong>) from <strong>{DOCTOR_INFO.medicalCollege}</strong>, Nepal.
              </p>
              <p style={{ lineHeight: 1.8, marginBottom: '1.25rem', color: 'var(--navy-700)' }}>
                With <strong>2 years of comprehensive clinical experience</strong> across inpatient departments, emergency rooms, and outpatient clinics, Dr. Ali has developed a calm, thorough clinical demeanor. His approach treats each patient with respect, ensuring active communication and transparent explanation of health conditions and management paths.
              </p>
              <p style={{ lineHeight: 1.8, marginBottom: '2rem', color: 'var(--navy-700)' }}>
                Believing that healing extends beyond writing prescriptions, Dr. Ali champions preventive lifestyle guidance, early screening for non-communicable diseases such as hypertension and metabolic disorders, and rational prescribing practices.
              </p>

              {/* Education Block */}
              <div
                className="pull-panel"
                style={{
                  backgroundColor: 'var(--primary-50)',
                  border: '1px solid var(--primary-200)',
                  borderRadius: 'var(--radius-xl)',
                  padding: '1.75rem',
                  marginBottom: '2rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                  <GraduationCap size={24} color="var(--primary-700)" />
                  <h3 style={{ fontSize: '1.2rem', color: 'var(--navy-900)' }}>
                    Medical Education & Qualifications
                  </h3>
                </div>
                <div style={{ marginLeft: '2rem' }}>
                  <div style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--navy-900)' }}>
                    Bachelor of Medicine, Bachelor of Surgery (MBBS)
                  </div>
                  <div style={{ color: 'var(--primary-700)', fontWeight: 600, fontSize: '0.95rem', marginTop: '0.2rem' }}>
                    {DOCTOR_INFO.medicalCollege}
                  </div>
                  <p style={{ fontSize: '0.875rem', color: 'var(--navy-600)', marginTop: '0.5rem', marginBottom: 0 }}>
                    Rigorous multi-year academic curriculum encompassing preclinical sciences, paraclinical sciences, and comprehensive clinical clerkships, concluded by a full-time rotational clinical internship.
                  </p>
                </div>
              </div>

              {/* Clinical Interests (Explicitly noting placeholders) */}
              <div
                style={{
                  backgroundColor: '#ffffff',
                  border: '1px solid var(--navy-200)',
                  borderRadius: 'var(--radius-xl)',
                  padding: '1.75rem',
                  marginBottom: '2rem',
                }}
              >
                <h3 style={{ fontSize: '1.15rem', color: 'var(--navy-900)', marginBottom: '0.75rem' }}>
                  Areas of Clinical Focus
                </h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--navy-500)', marginBottom: '1rem' }}>
                  *General practice and clinical areas managed during primary medical practice:
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                    <CheckCircle2 size={16} color="var(--emerald-600)" />
                    <span>General Medical Assessment</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                    <CheckCircle2 size={16} color="var(--emerald-600)" />
                    <span>Hypertension & Routine Screening</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                    <CheckCircle2 size={16} color="var(--emerald-600)" />
                    <span>Seasonal & Viral Infections</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                    <CheckCircle2 size={16} color="var(--emerald-600)" />
                    <span>Preventive Patient Counselling</span>
                  </div>
                </div>
                <div style={{ marginTop: '1rem', fontSize: '0.8rem', color: 'var(--navy-500)', fontStyle: 'italic' }}>
                  Note: Formal sub-specialisation fellowships or postgraduate certifications will be listed as they are officially completed and registered with the Nepal Medical Council.
                </div>
              </div>

              {/* Action */}
              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                <Link to="/appointment" className="btn btn-primary">
                  <Calendar size={18} />
                  <span>Request Appointment Enquiry</span>
                </Link>
                <Link to="/experience" className="btn btn-secondary">
                  <span>View Clinical Experience</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Professional Values Section */}
      <section className="section section-tint">
        <div className="container">
          <div className="section-header">
            <div className="section-subtitle">
              <HeartHandshake size={16} />
              Guiding Principles
            </div>
            <h2 className="section-title">Core Values of Dr. Ali's Practice</h2>
            <p className="section-desc">
              Every patient interaction is guided by an unwavering commitment to medical ethics, patient dignity, and clear communication.
            </p>
          </div>

          <div className="values-grid">
            {CLINICAL_VALUES.map((val, idx) => (
              <Reveal key={idx} delay={idx * 0.05}>
              <TiltCard className="card card-interactive" style={{ padding: '2rem', height: '100%' }}>
                <div
                  style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: 'var(--radius-lg)',
                    backgroundColor: 'var(--primary-100)',
                    color: 'var(--primary-700)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '1.25rem',
                  }}
                >
                  <Award size={24} />
                </div>
                <h3 style={{ fontSize: '1.2rem', marginBottom: '0.75rem', color: 'var(--navy-900)' }}>
                  {val.title}
                </h3>
                <p style={{ fontSize: '0.925rem', color: 'var(--navy-600)', lineHeight: 1.75, marginBottom: 0 }}>
                  {val.description}
                </p>
              </TiltCard>
              </Reveal>
            ))}
          </div>

        </div>
      </section>
    </main>
  );
};

