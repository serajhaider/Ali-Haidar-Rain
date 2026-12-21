import React from 'react';
import { Link } from 'react-router-dom';
import { Home, Stethoscope } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  return (
    <main className="not-found-page">
      <div className="container not-found-inner">
        <div className="not-found-icon">
          <Stethoscope size={36} />
        </div>
        <div className="not-found-code">404</div>
        <h2 className="not-found-title">Page Not Found</h2>
        <p className="not-found-text">
          The medical page or resource you were looking for could not be located. It may have been moved or updated.
        </p>
        <div className="not-found-actions">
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
