import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, ArrowLeft, Mail, Calendar, Lock } from 'lucide-react';
import { DOCTOR_INFO } from '../lib/constants';

export const PrivacyPage: React.FC = () => {
  useEffect(() => {
    document.title = `Privacy Notice | ${DOCTOR_INFO.name}`;
    window.scrollTo(0, 0);
  }, []);

  return (
    <main>
      <section className="page-hero">
        <div className="container">
          <div className="page-hero-copy">
            <div className="section-subtitle">
              <ShieldCheck size={16} />
              Privacy &amp; Data Handling
            </div>
            <h1 style={{ marginBottom: '1rem' }}>Privacy Notice</h1>
            <p className="page-hero-lead">
              How information submitted through this website is collected, used, and protected.
            </p>
          </div>
        </div>
      </section>

      <section className="section section-white" style={{ paddingTop: '2.5rem' }}>
        <div className="container">
          <div className="legal-card card">
            <p className="legal-updated">Last updated: December 2026</p>

            <h2>1. Who is responsible for your information?</h2>
            <p>
              This website is operated for {DOCTOR_INFO.name}, {DOCTOR_INFO.qualification}.
              It provides general information about the doctor's background and allows visitors to
              send appointment enquiries and contact messages. Questions about this notice can be
              sent through the <Link to="/contact" className="inline-link">Contact page</Link>.
            </p>

            <h2>2. What information this website collects</h2>
            <ul>
              <li>
                <strong>Appointment enquiries:</strong> patient name, email address, phone number,
                preferred date and time slot, and any optional reason or message you choose to provide.
              </li>
              <li>
                <strong>Contact messages:</strong> name, email address, optional phone number,
                subject, and message content.
              </li>
              <li>
                <strong>Member accounts (optional):</strong> if you sign in with an email one-time
                code or Google, Supabase Auth processes your email address and basic profile details
                (name and profile photo) to create and secure your session. Profile details you add
                (such as city or bio) are stored only for your account.
              </li>
              <li>
                <strong>Chat assistant:</strong> messages you type into the chat widget are sent to
                a server-side Supabase Edge Function to retrieve relevant passages from this website
                and the attached Nepal Ministry of Health and Population emergency care protocol
                PDF, and are processed by an external AI model provider to generate a reply. Chat
                messages are not stored in this website's database and the chat history exists only
                in your browser's memory for the current session (it clears when you refresh or
                close the page). Please do not enter personal health details, identification
                numbers, or sensitive medical records into the chat.
              </li>
              <li>
                <strong>Technical data:</strong> the authentication provider stores a session token in
                your browser so you can stay signed in. This site does not use advertising trackers
                or third-party analytics cookies.
              </li>
            </ul>

            <h2>3. Why your information is used</h2>
            <ul>
              <li>To review and respond to appointment enquiries and arrange clinic scheduling.</li>
              <li>To reply to general or professional messages sent through the contact form.</li>
              <li>To operate the optional member profile and administrator sign-in securely.</li>
              <li>To notify the doctor's desk by email that a new enquiry or message was submitted.</li>
              <li>To answer questions asked through the chat assistant using only the website and the attached Nepal MoHP emergency care protocol PDF.</li>
            </ul>

            <h2>4. Important health information notice</h2>
            <p>
              The web forms are for administrative enquiries only. Please do not submit sensitive
              medical records, laboratory reports, scans, or detailed clinical histories through
              these forms. The website does not provide medical diagnosis, emergency care, or
              personalised treatment advice. For urgent symptoms, contact your nearest emergency
              department or call the local emergency number immediately.
            </p>

            <h2>5. How your information is stored and protected</h2>
            <p>
              Form submissions are stored in a Supabase-hosted PostgreSQL database with Row Level
              Security enabled. Only the authenticated administrator can read patient enquiries and
              contact messages; public visitors can only create new submissions. Email notifications
              are sent from a server-side function so that email provider credentials never reach
              the browser. Authentication is handled by Supabase Auth, and no custom passwords are
              stored by this website.
            </p>

            <h2>6. Sharing and third-party processors</h2>
            <p>
              Your information is not sold or shared for marketing. It is processed by service
              providers needed to run this website: Supabase (database, authentication, and server
              functions), Google (only if you choose "Continue with Google"), Resend (for
              sending notification emails), and the external AI model provider used by the chat
              Edge Function to generate replies from the retrieved website and PDF passages. These
              providers process data on behalf of the website
              under their own security safeguards.
            </p>

            <h2>7. Retention</h2>
            <p>
              Enquiries and messages are kept only as long as needed to respond to your request and
              meet reasonable clinic or legal record-keeping needs. You may ask for your enquiry or
              message to be corrected or deleted by contacting the doctor's desk.
            </p>

            <h2>8. Your choices and rights</h2>
            <ul>
              <li>
                Providing consent on the appointment or contact form is required before submission
                because the form cannot be processed without storing the details you enter.
              </li>
              <li>
                You may request access to, correction of, or deletion of information you submitted
                by reaching out through the <Link to="/contact" className="inline-link">Contact page</Link>.
              </li>
              <li>
                You can sign out of your member account at any time; signing out clears the active
                session from your browser.
              </li>
            </ul>

            <div className="legal-actions">
              <Link to="/appointment" className="btn btn-primary">
                <Calendar size={18} />
                <span>Appointment Enquiry</span>
              </Link>
              <Link to="/contact" className="btn btn-secondary">
                <Mail size={18} />
                <span>Contact the Desk</span>
              </Link>
              <Link to="/" className="btn btn-secondary">
                <ArrowLeft size={18} />
                <span>Back to Home</span>
              </Link>
            </div>

            <div className="privacy-note legal-note">
              <Lock size={18} />
              <span>
                <strong>Consent reminder:</strong> By ticking the consent box on either form and
                submitting, you confirm that you have read this Privacy Notice and agree to the
                handling of your information as described above.
              </span>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default PrivacyPage;
