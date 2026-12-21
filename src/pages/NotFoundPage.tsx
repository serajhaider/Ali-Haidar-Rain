import React from 'react';
import { Link } from 'react-router-dom';
import { Home, ArrowLeft, Stethoscope } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  return (
    <main
      style={{
        minHeight: '70vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '3rem 1.5rem',
      }}
    >
      <div className="container" style={{ maxWidth: '600px', textAlign: 'center' }}>
        <div
          style={{
            width: '72px',
            height: '72px',
            borderRadius: '50%',
            backgroundColor: 'var(--primary-100)',
            color: 'var(--primary-700)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1.5rem auto',
          }}
        >
          <Stethoscope size={36} />
        </div>
        <h1 style={{ fontSize: '3rem', fontWeight: 800, color: 'var(--primary-700)', marginBottom: '0.5rem' }}>
          404
        </h1>
        <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: 'var(--navy-900)' }}>
          Page Not Found
        </h2>
        <p style={{ color: 'var(--navy-600)', marginBottom: '2rem', lineHeight: 1.6 }}>
          The medical page or resource you were looking for could not be located. It may have been moved or updated.
        </p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/" className="btn btn-primary">
            <Home size={18} />
            <span>Return to Homepage</span>
          </Link>
          <Link to="/appointment" className="btn btn-secondary">
            <span>Book Appointment Enquiry</span>
          </Link>
        </div>
      </div>
    </main>
  );
};

