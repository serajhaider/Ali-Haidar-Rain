import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  GraduationCap,
  Award,
  CheckCircle2,
  Calendar,
  HeartHandshake,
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
    <main>
      {/* Header Banner */}
      <section className="page-hero">
        <div className="container">
          <div className="page-hero-copy">
            <div className="section-subtitle">
              <GraduationCap size={16} />
              Doctor Profile & Credentials
            </div>
            <h1 style={{ marginBottom: '1rem' }}>About Dr. Ali Haidar Rain</h1>
            <p className="page-hero-lead">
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
            <div className="about-photo-col">
              <DoctorPhoto
                size="lg"
                showBadge={true}
                badgeText={`${DOCTOR_INFO.qualification} • ${DOCTOR_INFO.medicalCollege}`}
              />

              <div className="card verify-card">
                <h4 className="verify-title">
                  Quick Verification Summary
                </h4>
                <div className="verify-rows">
                  <div className="verify-row">
                    <span className="verify-label">Degree:</span>
                    <strong className="verify-value">{DOCTOR_INFO.qualification}</strong>
                  </div>
                  <div className="verify-row">
                    <span className="verify-label">Alumni:</span>
                    <strong className="verify-value">NMC Nepal</strong>
                  </div>
                  <div className="verify-row">
                    <span className="verify-label">Experience:</span>
                    <span className="badge badge-teal" style={{ fontWeight: 700 }}>2 Years</span>
                  </div>
                  <div className="verify-row">
                    <span className="verify-label">Council Reg.:</span>
                    <strong className="verify-value verify-value--primary">
                      <CheckCircle2 size={15} />
                      {DOCTOR_INFO.registrationNumber}
                    </strong>
                  </div>
                  <div className="verify-row">
                    <span className="verify-label">Hospital:</span>
                    <strong className="verify-value">{DOCTOR_INFO.hospitalAffiliation}</strong>
                  </div>
                  <div className="verify-row">
                    <span className="verify-label">Country:</span>
                    <strong className="verify-value">{DOCTOR_INFO.country}</strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Bio and Academic Background */}
            <div className="longform about-prose">
              <h2 style={{ marginBottom: '1.25rem' }}>Professional Profile & Journey</h2>
              <p>
                <strong>{DOCTOR_INFO.name}</strong> is a medical doctor who completed his formal medical degree (Bachelor of Medicine, Bachelor of Surgery — <strong>{DOCTOR_INFO.qualification}</strong>) from <strong>{DOCTOR_INFO.medicalCollege}</strong>, Nepal.
              </p>
              <p>
                With <strong>2 years of comprehensive clinical experience</strong> across inpatient departments, emergency rooms, and outpatient clinics, Dr. Ali has developed a calm, thorough clinical demeanor. His approach treats each patient with respect, ensuring active communication and transparent explanation of health conditions and management paths.
              </p>
              <p style={{ marginBottom: '2rem' }}>
                Believing that healing extends beyond writing prescriptions, Dr. Ali champions preventive lifestyle guidance, early screening for non-communicable diseases such as hypertension and metabolic disorders, and rational prescribing practices.
              </p>

              {/* Education Block */}
              <div className="edu-panel">
                <div className="edu-head">
                  <span className="edu-icon" aria-hidden="true">
                    <GraduationCap size={22} />
                  </span>
                  <h3>Medical Education &amp; Qualifications</h3>
                </div>
                <div>
                  <div className="edu-degree">
                    Bachelor of Medicine, Bachelor of Surgery (MBBS)
                  </div>
                  <div className="edu-school">
                    {DOCTOR_INFO.medicalCollege}
                  </div>
                  <p className="edu-desc">
                    Rigorous multi-year academic curriculum encompassing preclinical sciences, paraclinical sciences, and comprehensive clinical clerkships, concluded by a full-time rotational clinical internship.
                  </p>
                </div>
              </div>

              {/* Clinical Interests (Explicitly noting placeholders) */}
              <div className="focus-card">
                <h3>Areas of Clinical Focus</h3>
                <p className="focus-note-lead">
                  *General practice and clinical areas managed during primary medical practice:
                </p>
                <div className="focus-grid">
                  <div className="check-item">
                    <CheckCircle2 size={16} />
                    <span>General Medical Assessment</span>
                  </div>
                  <div className="check-item">
                    <CheckCircle2 size={16} />
                    <span>Hypertension & Routine Screening</span>
                  </div>
                  <div className="check-item">
                    <CheckCircle2 size={16} />
                    <span>Seasonal & Viral Infections</span>
                  </div>
                  <div className="check-item">
                    <CheckCircle2 size={16} />
                    <span>Preventive Patient Counselling</span>
                  </div>
                </div>
                <div className="focus-note">
                  Note: Formal sub-specialisation fellowships or postgraduate certifications will be listed as they are officially completed and registered with the Nepal Medical Council.
                </div>
              </div>

              {/* Action */}
              <div className="action-row">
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
                <TiltCard className="card card-interactive value-tile">
                  <div className="icon-tile icon-tile--brass">
                    <Award size={24} />
                  </div>
                  <h3>{val.title}</h3>
                  <p>{val.description}</p>
                </TiltCard>
              </Reveal>
            ))}
          </div>

        </div>
      </section>
    </main>
  );
};
