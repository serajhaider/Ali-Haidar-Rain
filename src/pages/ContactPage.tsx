import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  Send,
  CheckCircle2,
  AlertCircle,
  Calendar,
  MessageSquare,
} from 'lucide-react';
import { DOCTOR_INFO } from '../lib/constants';
import { ContactMessageInput } from '../types';
import { createMessage } from '../services/messageService';
import { sendContactEmailNotification } from '../services/emailService';

export const ContactPage: React.FC = () => {
  useEffect(() => {
    document.title = `Contact Dr. Ali Haidar Rain | MBBS Doctor in Nepal`;
    window.scrollTo(0, 0);
  }, []);

  const [formData, setFormData] = useState<ContactMessageInput>({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const validate = (): boolean => {
    const errs: Record<string, string> = {};

    if (!formData.name.trim()) errs.name = 'Full name is required';
    if (!formData.email.trim()) {
      errs.email = 'Email address is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      errs.email = 'Please provide a valid email address';
    }
    if (!formData.subject.trim()) errs.subject = 'Subject is required';
    if (!formData.message.trim()) {
      errs.message = 'Message content is required';
    } else if (formData.message.trim().length < 10) {
      errs.message = 'Please provide a descriptive message (at least 10 characters)';
    }

    if (!consent) {
      errs.consent = 'Please read the Privacy Notice and provide consent to continue';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    if (!validate()) return;
    setSubmitting(true);

    try {
      const res = await createMessage(formData);
      if (!res.success) {
        setServerError(res.error || 'Failed to send message. Please try again.');
        setSubmitting(false);
        return;
      }

      await sendContactEmailNotification(formData);

      setSubmitted(true);
      setConsent(false);
      setFormData({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: '',
      });
    } catch {
      setServerError('An error occurred while transmitting your message.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main>
      {/* Header Banner */}
      <section className="page-hero">
        <div className="container">
          <div className="page-hero-copy">
            <div className="section-subtitle">
              <MessageSquare size={16} />
              Doctor's Desk
            </div>
            <h1 style={{ marginBottom: '1rem' }}>Contact &amp; Communications</h1>
            <p className="page-hero-lead">
              Have questions regarding health education, professional medical inquiries, or clinic locations? Send an official message or review contact channels below.
            </p>
          </div>
        </div>
      </section>

      {/* Main Grid */}
      <section className="section section-white" style={{ paddingTop: '2.5rem' }}>
        <div className="container">
          <div className="form-split">
            {/* Left: Contact Form */}
            <div>
              {submitted ? (
                <div className="card success-card">
                  <div className="success-icon">
                    <CheckCircle2 size={36} />
                  </div>
                  <h2>Message Sent Successfully</h2>
                  <p>
                    Thank you for reaching out. Dr. Ali Haidar's desk has received your communication and will reply as soon as clinical duties permit.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="btn btn-primary"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  className="card form-card"
                  noValidate
                >
                  <h2 className="form-card-title">
                    Send a Direct Message
                  </h2>
                  <p className="form-card-intro">
                    Fill out this form for general inquiries or professional correspondence.
                  </p>

                  {serverError && (
                    <div className="alert alert-error">
                      <AlertCircle size={20} />
                      <span>{serverError}</span>
                    </div>
                  )}

                  <div className="form-group">
                    <label htmlFor="name" className="form-label">
                      Your Full Name <span className="required">*</span>
                    </label>
                    <input
                      id="name"
                      type="text"
                      className={`form-input ${errors.name ? 'error' : ''}`}
                      placeholder="e.g. Binod Pokhrel"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      disabled={submitting}
                      required
                    />
                    {errors.name && <span className="form-error">{errors.name}</span>}
                  </div>

                  <div className="field-grid">
                    <div className="form-group">
                      <label htmlFor="email" className="form-label">
                        Email Address <span className="required">*</span>
                      </label>
                      <input
                        id="email"
                        type="email"
                        className={`form-input ${errors.email ? 'error' : ''}`}
                        placeholder="e.g. binod@example.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        disabled={submitting}
                        required
                      />
                      {errors.email && <span className="form-error">{errors.email}</span>}
                    </div>

                    <div className="form-group">
                      <label htmlFor="phone" className="form-label">
                        Phone (Optional)
                      </label>
                      <input
                        id="phone"
                        type="tel"
                        className="form-input"
                        placeholder="e.g. +977 98XXXXXXXX"
                        value={formData.phone || ''}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        disabled={submitting}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="subject" className="form-label">
                      Subject <span className="required">*</span>
                    </label>
                    <input
                      id="subject"
                      type="text"
                      className={`form-input ${errors.subject ? 'error' : ''}`}
                      placeholder="e.g. General Medical Query / Workshop Request"
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      disabled={submitting}
                      required
                    />
                    {errors.subject && <span className="form-error">{errors.subject}</span>}
                  </div>

                  <div className="form-group">
                    <label htmlFor="message" className="form-label">
                      Message <span className="required">*</span>
                    </label>
                    <textarea
                      id="message"
                      rows={5}
                      className={`form-textarea ${errors.message ? 'error' : ''}`}
                      placeholder="Write your message here..."
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      disabled={submitting}
                      required
                    />
                    {errors.message && <span className="form-error">{errors.message}</span>}
                  </div>

                  {/* Consent Checkbox */}
                  <div className="consent-field">
                    <label htmlFor="contact_consent" className="consent-control">
                      <input
                        id="contact_consent"
                        type="checkbox"
                        className={`consent-checkbox${errors.consent ? ' error' : ''}`}
                        checked={consent}
                        onChange={(e) => {
                          setConsent(e.target.checked);
                          if (errors.consent) {
                            setErrors((prev) => {
                              const next = { ...prev };
                              delete next.consent;
                              return next;
                            });
                          }
                        }}
                        disabled={submitting}
                        aria-describedby="contact-consent-privacy-link"
                        aria-invalid={Boolean(errors.consent)}
                        required
                      />
                      <span>
                        I consent to the storage and processing of the information submitted in this form so Dr. Ali Haidar's desk can respond to my message. <span className="required">*</span>
                      </span>
                    </label>
                    <p id="contact-consent-privacy-link" className="consent-privacy-link">
                      Read the <Link to="/privacy" className="inline-link" target="_blank" rel="noopener noreferrer">Privacy Notice</Link> for details on how your data is handled.
                    </p>
                    {errors.consent && (
                      <span className="form-error" role="alert">{errors.consent}</span>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn btn-primary btn-lg btn-block"
                  >
                    <Send size={18} />
                    <span>{submitting ? 'Transmitting...' : 'Send Message'}</span>
                  </button>
                </form>
              )}
            </div>

            {/* Right: Contact Information & Placeholders */}
            <div>
              <div className="card contact-info-card">
                <h3>Direct Contact Details</h3>

                <div className="contact-list">
                  <div className="contact-item">
                    <div className="contact-icon">
                      <Mail size={21} />
                    </div>
                    <div className="contact-item-body">
                      <div className="contact-label">Official Email</div>
                      <a
                        href={`mailto:${DOCTOR_INFO.emailPlaceholder}`}
                        className="contact-value"
                      >
                        {DOCTOR_INFO.emailPlaceholder}
                      </a>
                    </div>
                  </div>

                  <div className="contact-item">
                    <div className="contact-icon">
                      <Phone size={21} />
                    </div>
                    <div className="contact-item-body">
                      <div className="contact-label">Official Phone</div>
                      <div className="contact-value">
                        <span className="placeholder-tag">{DOCTOR_INFO.phonePlaceholder}</span>
                      </div>
                    </div>
                  </div>

                  <div className="contact-item">
                    <div className="contact-icon">
                      <MapPin size={21} />
                    </div>
                    <div className="contact-item-body">
                      <div className="contact-label">Location &amp; Country</div>
                      <div className="contact-value">
                        {DOCTOR_INFO.country}
                      </div>
                      <div className="contact-sub">
                        <span style={{ fontWeight: 600, color: 'var(--navy-700)' }}>{DOCTOR_INFO.clinicAddressPlaceholder}</span>
                      </div>
                    </div>
                  </div>

                  <div className="contact-item">
                    <div className="contact-icon">
                      <Clock size={21} />
                    </div>
                    <div className="contact-item-body">
                      <div className="contact-label">Consultation Timings</div>
                      <div className="contact-value">
                        {DOCTOR_INFO.consultationHoursPlaceholder}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Appointment CTA Side Card */}
              <div className="contact-cta-card">
                <h4>Need an Appointment Enquiry?</h4>
                <p>
                  If you are seeking to book a consultation slot, please use our dedicated appointment enquiry form for priority scheduling.
                </p>
                <Link to="/appointment" className="btn btn-on-dark">
                  <Calendar size={18} />
                  <span>Go to Appointment Form</span>
                </Link>
              </div>
            </div>
          </div>

        </div>
      </section>
    </main>
  );
};
