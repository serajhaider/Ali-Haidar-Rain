import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, PhoneCall, ShieldAlert, Clock, ArrowRight } from 'lucide-react';
import { Reveal } from '../motion/Reveal';

export const AppointmentCTA: React.FC = () => {
  return (
    <section className="cta-band">
      <div className="container">
        <Reveal>
        <div className="cta-layout">
          <div>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              backgroundColor: 'rgba(255, 255, 255, 0.15)',
              backdropFilter: 'blur(4px)',
              padding: '0.4rem 1rem',
              borderRadius: 'var(--radius-full)',
              fontSize: '0.85rem',
              fontWeight: 600,
              marginBottom: '1.5rem',
            }}
          >
            <Clock size={16} />
            <span>Consultation Enquiry • Nepal Time</span>
          </div>

          <h2
            style={{
              color: 'var(--surface-white)',
              fontSize: 'clamp(2rem, 3.5vw, 2.75rem)',
              fontWeight: 800,
              marginBottom: '1.25rem',
              lineHeight: 1.2,
            }}
          >
            Schedule a Clinical Consultation Enquiry
          </h2>

          <p
            style={{
              color: 'var(--primary-100)',
              fontSize: '1.1rem',
              lineHeight: 1.7,
              marginBottom: 0,
              maxWidth: '38rem',
            }}
          >
            Planning a non-emergency health check-up or seeking an evidence-based clinical opinion? Submit your preferred date and time online.
          </p>
          </div>

          <div>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '1rem',
              marginBottom: '1.25rem',
            }}
          >
            <Link
              to="/appointment"
              className="btn btn-lg"
              style={{
                backgroundColor: 'var(--surface-white)',
                color: 'var(--primary-800)',
                fontWeight: 700,
              }}
            >
              <Calendar size={20} />
              <span>Book Appointment Enquiry</span>
            </Link>
            <Link
              to="/contact"
              className="btn btn-lg btn-outline"
              style={{
                borderColor: 'rgba(255, 255, 255, 0.5)',
                color: 'var(--surface-white)',
              }}
            >
              <PhoneCall size={20} />
              <span>Contact Doctor's Desk</span>
            </Link>
          </div>

          <p
            style={{
              fontSize: '0.825rem',
              color: 'var(--primary-200)',
              maxWidth: '600px',
              margin: '0 auto',
              lineHeight: 1.5,
            }}
          >
            *Online enquiry does not automatically book a slot or confirm a clinical relationship. Our team will verify and reach out via phone or email.
          </p>
          </div>
        </div>
        </Reveal>
      </div>
    </section>
  );
};

