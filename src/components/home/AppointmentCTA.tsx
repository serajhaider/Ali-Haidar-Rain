import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, PhoneCall, Clock } from 'lucide-react';
import { Reveal } from '../motion/Reveal';

export const AppointmentCTA: React.FC = () => {
  return (
    <section className="cta-band">
      <div className="container">
        <Reveal>
          <div className="cta-layout">
            <div>
              <div className="cta-eyebrow">
                <Clock size={15} />
                <span>Consultation Enquiry • Nepal Time</span>
              </div>

              <h2 className="cta-title">Schedule a Clinical Consultation Enquiry</h2>

              <p className="cta-copy">
                Planning a non-emergency health check-up or seeking an evidence-based clinical opinion? Submit your preferred date and time online.
              </p>
            </div>

            <div className="cta-side">
              <div className="cta-actions">
                <Link to="/appointment" className="btn btn-lg btn-on-dark">
                  <Calendar size={20} />
                  <span>Book Appointment Enquiry</span>
                </Link>
                <Link to="/contact" className="btn btn-lg btn-on-dark-outline">
                  <PhoneCall size={20} />
                  <span>Contact Doctor's Desk</span>
                </Link>
              </div>

              <p className="cta-note">
                *Online enquiry does not automatically book a slot or confirm a clinical relationship. Our team will verify and reach out via phone or email.
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
