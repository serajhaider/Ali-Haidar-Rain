import React from 'react';
import { Link } from 'react-router-dom';
import { Stethoscope, Phone, Mail, MapPin, ShieldCheck } from 'lucide-react';
import { DOCTOR_INFO } from '../../lib/constants';

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container footer-main">
        {/* Main Footer Grid */}
        <div className="footer-grid">
          {/* Column 1: Doctor Info */}
          <div>
            <div className="footer-brand">
              <span className="footer-brand-mark" aria-hidden="true">
                <Stethoscope size={20} />
              </span>
              <span className="footer-brand-name">{DOCTOR_INFO.name}</span>
            </div>
            <p className="footer-text">
              {DOCTOR_INFO.qualification} graduate from {DOCTOR_INFO.medicalCollege}, serving patients with dedication, medical ethics, and evidence-based care in {DOCTOR_INFO.country}.
            </p>
            <div className="footer-chip">
              <ShieldCheck size={16} />
              <span>2 Years of Clinical Experience</span>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h4 className="footer-heading">Quick Navigation</h4>
            <ul className="footer-links">
              <li>
                <Link to="/" className="footer-link">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/about" className="footer-link">
                  About Dr. Ali Haidar
                </Link>
              </li>
              <li>
                <Link to="/experience" className="footer-link">
                  Clinical Experience
                </Link>
              </li>
              <li>
                <Link to="/articles" className="footer-link">
                  Health Articles
                </Link>
              </li>
              <li>
                <Link to="/appointment" className="footer-link">
                  Appointment Enquiry
                </Link>
              </li>
              <li>
                <Link to="/contact" className="footer-link">
                  Contact Information
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="footer-link">
                  Privacy Notice
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Contact Details (Placeholders clearly marked) */}
          <div>
            <h4 className="footer-heading">Consultation &amp; Contact</h4>
            <div className="footer-contact">
              <div className="footer-contact-row">
                <MapPin size={18} />
                <span>{DOCTOR_INFO.country} • {DOCTOR_INFO.clinicAddressPlaceholder}</span>
              </div>
              <div className="footer-contact-row">
                <Phone size={18} />
                <span>{DOCTOR_INFO.phonePlaceholder}</span>
              </div>
              <div className="footer-contact-row">
                <Mail size={18} />
                <span>{DOCTOR_INFO.emailPlaceholder}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="footer-bottom">
          <span>&copy; {currentYear} {DOCTOR_INFO.name}, {DOCTOR_INFO.qualification}. All rights reserved.</span>
        </div>
      </div>
    </footer>
  );
};
