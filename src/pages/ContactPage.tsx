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
  Shield,
  HelpCircle,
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
    <main style={{ paddingBottom: '5rem' }}>
      {/* Header Banner */}
      <section className="page-hero">
        <div className="container">
          <div className="page-hero-copy">
            <div className="section-subtitle">
              <MessageSquare size={16} />
              Doctor's Desk
            </div>
            <h1 style={{ marginBottom: '1rem' }}>Contact & Communications</h1>
            <p style={{ fontSize: '1.15rem', color: 'var(--navy-600)', lineHeight: 1.7 }}>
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
                <div
                  className="card"
                  style={{
                    backgroundColor: 'var(--accent-50)',
                    borderColor: 'var(--accent-200)',
                    padding: '3rem 2rem',
                    textAlign: 'center',
                  }}
                >
                  <div
                    style={{
                      width: '64px',
                      height: '64px',
                      borderRadius: '50%',
                      backgroundColor: 'var(--accent-500)',
                      color: 'var(--surface-white)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      margin: '0 auto 1.5rem auto',
                    }}
                  >
                    <CheckCircle2 size={36} />
                  </div>
                  <h2 style={{ color: 'var(--accent-800)', fontSize: '1.75rem', marginBottom: '0.75rem' }}>
                    Message Sent Successfully
                  </h2>
                  <p style={{ color: 'var(--accent-700)', fontSize: '1.05rem', lineHeight: 1.6, marginBottom: '2rem' }}>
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
                  className="card"
                  style={{ padding: '2.5rem' }}
                  noValidate
                >
                  <h2 style={{ fontSize: '1.4rem', color: 'var(--navy-900)', marginBottom: '0.5rem' }}>
                    Send a Direct Message
                  </h2>
                  <p style={{ fontSize: '0.9rem', color: 'var(--navy-600)', marginBottom: '1.75rem' }}>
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

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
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

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn btn-primary btn-lg"
                    style={{ width: '100%', justifyContent: 'center' }}
                  >
                    <Send size={18} />
                    <span>{submitting ? 'Transmitting...' : 'Send Message'}</span>
                  </button>
                </form>
              )}
            </div>

            {/* Right: Contact Information & Placeholders */}
            <div>
              <div
                className="card"
                style={{
                  padding: '2.25rem',
                  marginBottom: '2rem',
                }}
              >
                <h3 style={{ fontSize: '1.3rem', color: 'var(--navy-900)', marginBottom: '1.25rem' }}>
                  Direct Contact Details
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                    <div
                      style={{
                        width: '44px',
                        height: '44px',
                        borderRadius: 'var(--radius-lg)',
                        backgroundColor: 'var(--primary-100)',
                        color: 'var(--primary-700)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Mail size={22} />
                    </div>
                    <div>
                      <div style={{ fontSize: '0.825rem', color: 'var(--navy-500)', textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: 600 }}>
                        Official Email
                      </div>
                      <a
                        href={`mailto:${DOCTOR_INFO.emailPlaceholder}`}
                        style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--primary-700)' }}
                      >
                        {DOCTOR_INFO.emailPlaceholder}
                      </a>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                    <div
                      style={{
                        width: '44px',
                        height: '44px',
                        borderRadius: 'var(--radius-lg)',
                        backgroundColor: 'var(--primary-100)',
                        color: 'var(--primary-700)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Phone size={22} />
                    </div>
                    <div>
                      <div style={{ fontSize: '0.825rem', color: 'var(--navy-500)', textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: 600 }}>
                        Official Phone
                      </div>
                      <div style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--navy-800)' }}>
                        <span className="placeholder-tag">{DOCTOR_INFO.phonePlaceholder}</span>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                    <div
                      style={{
                        width: '44px',
                        height: '44px',
                        borderRadius: 'var(--radius-lg)',
                        backgroundColor: 'var(--primary-100)',
                        color: 'var(--primary-700)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <MapPin size={22} />
                    </div>
                    <div>
                      <div style={{ fontSize: '0.825rem', color: 'var(--navy-500)', textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: 600 }}>
                        Location & Country
                      </div>
                      <div style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--navy-800)' }}>
                        {DOCTOR_INFO.country}
                      </div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--navy-600)', marginTop: '0.2rem' }}>
                        <span style={{ fontWeight: 600, color: 'var(--navy-700)' }}>{DOCTOR_INFO.clinicAddressPlaceholder}</span>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                    <div
                      style={{
                        width: '44px',
                        height: '44px',
                        borderRadius: 'var(--radius-lg)',
                        backgroundColor: 'var(--primary-100)',
                        color: 'var(--primary-700)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Clock size={22} />
                    </div>
                    <div>
                      <div style={{ fontSize: '0.825rem', color: 'var(--navy-500)', textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: 600 }}>
                        Consultation Timings
                      </div>
                      <div style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--navy-800)' }}>
                        {DOCTOR_INFO.consultationHoursPlaceholder}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Appointment CTA Side Card */}
              <div
                style={{
                  background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
                  borderRadius: 'var(--radius-xl)',
                  padding: '2rem',
                  color: '#ffffff',
                }}
              >
                <h4 style={{ fontSize: '1.2rem', color: '#ffffff', marginBottom: '0.5rem' }}>
                  Need an Appointment Enquiry?
                </h4>
                <p style={{ color: '#e0effe', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '1.25rem' }}>
                  If you are seeking to book a consultation slot, please use our dedicated appointment enquiry form for priority scheduling.
                </p>
                <Link
                  to="/appointment"
                  className="btn"
                  style={{
                    backgroundColor: '#ffffff',
                    color: 'var(--primary-800)',
                    fontWeight: 700,
                  }}
                >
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

