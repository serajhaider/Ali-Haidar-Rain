import React from 'react';
import { Link } from 'react-router-dom';
import { Stethoscope, Phone, Mail, MapPin, ShieldCheck } from 'lucide-react';
import { DOCTOR_INFO } from '../../lib/constants';

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer
      className="site-footer"
      style={{
        backgroundColor: 'var(--navy-950)',
        color: 'var(--navy-50)',
        paddingTop: '4rem',
        paddingBottom: '2.5rem',
        marginTop: 'auto',
      }}
    >
      <div className="container">
        {/* Main Footer Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '2.5rem',
            marginBottom: '3rem',
          }}
        >
          {/* Column 1: Doctor Info */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <div
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'rgba(37, 99, 235, 0.2)',
                  color: 'var(--primary-400)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Stethoscope size={20} />
              </div>
              <span
                style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: '1.2rem',
                  fontWeight: 700,
                  color: 'var(--surface-white)',
                }}
              >
                {DOCTOR_INFO.name}
              </span>
            </div>
            <p style={{ color: 'var(--navy-400)', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '1rem' }}>
              {DOCTOR_INFO.qualification} graduate from {DOCTOR_INFO.medicalCollege}, serving patients with dedication, medical ethics, and evidence-based care in {DOCTOR_INFO.country}.
            </p>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary-400)', fontSize: '0.85rem' }}>
              <ShieldCheck size={16} />
              <span>2 Years of Clinical Experience</span>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h4 style={{ color: 'var(--surface-white)', marginBottom: '1.25rem', fontSize: '1rem' }}>
              Quick Navigation
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <li>
                <Link to="/" style={{ color: 'var(--navy-400)', fontSize: '0.9rem' }}>
                  Home
                </Link>
              </li>
              <li>
                <Link to="/about" style={{ color: 'var(--navy-400)', fontSize: '0.9rem' }}>
                  About Dr. Ali Haidar
                </Link>
              </li>
              <li>
                <Link to="/experience" style={{ color: 'var(--navy-400)', fontSize: '0.9rem' }}>
                  Clinical Experience
                </Link>
              </li>
              <li>
                <Link to="/articles" style={{ color: 'var(--navy-400)', fontSize: '0.9rem' }}>
                  Health Articles
                </Link>
              </li>
              <li>
                <Link to="/appointment" style={{ color: 'var(--navy-400)', fontSize: '0.9rem' }}>
                  Appointment Enquiry
                </Link>
              </li>
              <li>
                <Link to="/contact" style={{ color: 'var(--navy-400)', fontSize: '0.9rem' }}>
                  Contact Information
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Contact Details (Placeholders clearly marked) */}
          <div>
            <h4 style={{ color: 'var(--surface-white)', marginBottom: '1.25rem', fontSize: '1rem' }}>
              Consultation & Contact
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem', color: 'var(--navy-400)', fontSize: '0.875rem' }}>
                <MapPin size={18} color="var(--primary-400)" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>{DOCTOR_INFO.country} • {DOCTOR_INFO.clinicAddressPlaceholder}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem', color: 'var(--navy-400)', fontSize: '0.875rem' }}>
                <Phone size={18} color="var(--primary-400)" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>{DOCTOR_INFO.phonePlaceholder}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem', color: 'var(--navy-400)', fontSize: '0.875rem' }}>
                <Mail size={18} color="var(--primary-400)" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>{DOCTOR_INFO.emailPlaceholder}</span>
              </div>

            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div
          style={{
            borderTop: '1px solid var(--navy-800)',
            paddingTop: '1.5rem',
            textAlign: 'center',
            fontSize: '0.85rem',
            color: 'var(--navy-400)',
          }}
        >
          &copy; {currentYear} {DOCTOR_INFO.name}, {DOCTOR_INFO.qualification}. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

