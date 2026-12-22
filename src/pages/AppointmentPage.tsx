import React, { useState, useEffect } from 'react';
import {
  Calendar as CalendarIcon,
  Clock,
  FileText,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
  Send,
} from 'lucide-react';
import { DOCTOR_INFO, TIME_SLOTS } from '../lib/constants';
import { Link } from 'react-router-dom';
import { AppointmentInput } from '../types';
import { createAppointment } from '../services/appointmentService';
import { sendAppointmentEmailNotification } from '../services/emailService';

export const AppointmentPage: React.FC = () => {
  useEffect(() => {
    document.title = `Book Appointment Enquiry | ${DOCTOR_INFO.name}`;
    window.scrollTo(0, 0);
  }, []);

  // Form State
  const [formData, setFormData] = useState<AppointmentInput>({
    patient_name: '',
    email: '',
    phone: '',
    preferred_date: '',
    preferred_time: TIME_SLOTS[0],
    reason: '',
    message: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  // Minimum date is tomorrow
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDateString = tomorrow.toISOString().split('T')[0];

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.patient_name.trim()) {
      newErrors.patient_name = 'Patient full name is required';
    } else if (formData.patient_name.trim().length < 3) {
      newErrors.patient_name = 'Please provide a valid full name (at least 3 characters)';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required for confirmation';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      newErrors.email = 'Please provide a valid email address';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Contact phone number is required';
    } else if (!/^[0-9+() -]{7,18}$/.test(formData.phone.trim())) {
      newErrors.phone = 'Please provide a valid phone number (e.g., +977 98XXXXXXXX)';
    }

    if (!formData.preferred_date) {
      newErrors.preferred_date = 'Preferred date is required';
    } else if (new Date(formData.preferred_date) < new Date(minDateString)) {
      newErrors.preferred_date = 'Preferred date should be from tomorrow onward';
    }

    if (!formData.preferred_time) {
      newErrors.preferred_time = 'Preferred time slot is required';
    }

    if (!consent) {
      newErrors.consent = 'Please read the Privacy Notice and provide consent to continue';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    if (!validate()) return;

    setSubmitting(true);

    try {
      // 1. Save to Supabase (or local fallback)
      const res = await createAppointment(formData);

      if (!res.success) {
        setServerError(res.error || 'Failed to submit appointment enquiry. Please try again.');
        setSubmitting(false);
        return;
      }

      // 2. Dispatch server-side email notification via Supabase Edge Function
      await sendAppointmentEmailNotification(formData);

      setSubmitted(true);
      setConsent(false);
      setFormData({
        patient_name: '',
        email: '',
        phone: '',
        preferred_date: '',
        preferred_time: TIME_SLOTS[0],
        reason: '',
        message: '',
      });
    } catch (err: any) {
      setServerError('An unexpected error occurred. Please try again or contact via phone.');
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
              <CalendarIcon size={16} />
              Appointment Enquiry
            </div>
            <h1 style={{ marginBottom: '1rem' }}>Request a Clinical Consultation</h1>
            <p className="page-hero-lead">
              Submit an online enquiry for non-urgent clinical consultations with Dr. Ali Haidar Rain, MBBS. Our clinic desk will review and confirm availability.
            </p>
          </div>
        </div>
      </section>

      {/* Main Form & Information Section */}
      <section className="section section-white" style={{ paddingTop: '2.5rem' }}>
        <div className="container">
          <div className="appointment-layout">
            {/* Left Column: The Form */}
            <div>
              {submitted ? (
                <div className="card success-card">
                  <div className="success-icon">
                    <CheckCircle2 size={36} />
                  </div>
                  <h2>Enquiry Received Successfully</h2>
                  <p>
                    Thank you. Your appointment enquiry has been safely recorded. Our clinic desk will review Dr. Ali Haidar's schedule and contact you at your provided phone or email to confirm your time slot.
                  </p>
                  <div className="success-note">
                    Please note: This enquiry is not an immediate confirmed booking. You will receive a direct phone call or message before your consultation.
                  </div>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="btn btn-primary"
                  >
                    Submit Another Enquiry
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  className="card form-card"
                  noValidate
                >
                  <h2 className="form-card-title">
                    Patient Consultation Details
                  </h2>
                  <p className="form-card-intro">
                    Please fill out the details below. All fields marked with (<span style={{ color: 'var(--status-cancelled)' }}>*</span>) are required.
                  </p>

                  {serverError && (
                    <div className="alert alert-error">
                      <AlertCircle size={20} />
                      <span>{serverError}</span>
                    </div>
                  )}

                  {/* Patient Name */}
                  <div className="form-group">
                    <label htmlFor="patient_name" className="form-label">
                      Patient Full Name <span className="required">*</span>
                    </label>
                    <input
                      id="patient_name"
                      type="text"
                      className={`form-input ${errors.patient_name ? 'error' : ''}`}
                      placeholder="e.g. Ramesh Kumar Shrestha"
                      value={formData.patient_name}
                      onChange={(e) => setFormData({ ...formData, patient_name: e.target.value })}
                      disabled={submitting}
                      required
                    />
                    {errors.patient_name && <span className="form-error">{errors.patient_name}</span>}
                  </div>

                  {/* Email & Phone Grid */}
                  <div className="field-grid">
                    <div className="form-group">
                      <label htmlFor="email" className="form-label">
                        Email Address <span className="required">*</span>
                      </label>
                      <input
                        id="email"
                        type="email"
                        className={`form-input ${errors.email ? 'error' : ''}`}
                        placeholder="e.g. ramesh@example.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        disabled={submitting}
                        required
                      />
                      {errors.email && <span className="form-error">{errors.email}</span>}
                    </div>

                    <div className="form-group">
                      <label htmlFor="phone" className="form-label">
                        Contact Phone <span className="required">*</span>
                      </label>
                      <input
                        id="phone"
                        type="tel"
                        className={`form-input ${errors.phone ? 'error' : ''}`}
                        placeholder="e.g. +977 98XXXXXXXX"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        disabled={submitting}
                        required
                      />
                      {errors.phone && <span className="form-error">{errors.phone}</span>}
                    </div>
                  </div>

                  {/* Preferred Date & Time Slot Grid */}
                  <div className="field-grid">
                    <div className="form-group">
                      <label htmlFor="preferred_date" className="form-label">
                        Preferred Date <span className="required">*</span>
                      </label>
                      <input
                        id="preferred_date"
                        type="date"
                        min={minDateString}
                        className={`form-input ${errors.preferred_date ? 'error' : ''}`}
                        value={formData.preferred_date}
                        onChange={(e) => setFormData({ ...formData, preferred_date: e.target.value })}
                        disabled={submitting}
                        required
                      />
                      {errors.preferred_date && <span className="form-error">{errors.preferred_date}</span>}
                    </div>

                    <div className="form-group">
                      <label htmlFor="preferred_time" className="form-label">
                        Preferred Time Slot <span className="required">*</span>
                      </label>
                      <select
                        id="preferred_time"
                        className={`form-select ${errors.preferred_time ? 'error' : ''}`}
                        value={formData.preferred_time}
                        onChange={(e) => setFormData({ ...formData, preferred_time: e.target.value })}
                        disabled={submitting}
                        required
                      >
                        {TIME_SLOTS.map((slot) => (
                          <option key={slot} value={slot}>
                            {slot}
                          </option>
                        ))}
                      </select>
                      {errors.preferred_time && <span className="form-error">{errors.preferred_time}</span>}
                    </div>
                  </div>

                  {/* Reason for Appointment (General / Optional) */}
                  <div className="form-group">
                    <label htmlFor="reason" className="form-label">
                      Reason for Consultation (Optional)
                    </label>
                    <input
                      id="reason"
                      type="text"
                      className="form-input"
                      placeholder="e.g. General Health Checkup, BP follow-up, Seasonal Flu"
                      value={formData.reason}
                      onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                      disabled={submitting}
                    />
                    <span className="form-hint">Brief phrase summarizing your visit goal.</span>
                  </div>

                  {/* Additional Message */}
                  <div className="form-group">
                    <label htmlFor="message" className="form-label">
                      Additional Message (Optional)
                    </label>
                    <textarea
                      id="message"
                      rows={3}
                      className="form-textarea"
                      placeholder="Any specific note regarding schedule or general questions..."
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      disabled={submitting}
                    />
                  </div>

                  {/* Privacy & Health Notice */}
                  <div className="privacy-note">
                    <ShieldCheck size={18} />
                    <span>
                      <strong>Health Privacy Notice:</strong> For patient safety and privacy, please do not attach or submit sensitive laboratory investigations, confidential scans, or personal health records in this web enquiry form.
                    </span>
                  </div>

                  {/* Consent Checkbox */}
                  <div className="consent-field">
                    <label htmlFor="consent" className="consent-control">
                      <input
                        id="consent"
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
                        aria-describedby="consent-privacy-link"
                        aria-invalid={Boolean(errors.consent)}
                        required
                      />
                      <span>
                        I consent to the storage and processing of the information submitted in this form so the clinic desk can review and respond to my appointment enquiry. <span className="required">*</span>
                      </span>
                    </label>
                    <p id="consent-privacy-link" className="consent-privacy-link">
                      Read the <Link to="/privacy" className="inline-link" target="_blank" rel="noopener noreferrer">Privacy Notice</Link> for details on how your data is handled.
                    </p>
                    {errors.consent && (
                      <span className="form-error" role="alert">{errors.consent}</span>
                    )}
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn btn-primary btn-lg btn-block"
                  >
                    <Send size={18} />
                    <span>{submitting ? 'Submitting Enquiry...' : 'Submit Appointment Request'}</span>
                  </button>
                </form>
              )}
            </div>

            {/* Right Column: Appointment Guidelines & Doctor Practice Info */}
            <div className="appointment-side">
              <div className="card guidelines-card">
                <h3>Consultation Guidelines</h3>
                <ul className="guidelines-list">
                  <li className="guideline-item">
                    <CheckCircle2 size={18} />
                    <span>
                      <strong>Enquiry vs. Confirmation:</strong> Submitting this form expresses your preferred timing. Confirmation occurs after clinic schedule verification.
                    </span>
                  </li>
                  <li className="guideline-item">
                    <CheckCircle2 size={18} />
                    <span>
                      <strong>Preparation:</strong> When attending your consultation, bring prior medical files, medication packs, and recent blood test records.
                    </span>
                  </li>
                  <li className="guideline-item">
                    <CheckCircle2 size={18} />
                    <span>
                      <strong>Cancellation / Rescheduling:</strong> If you are unable to attend, please notify as early as possible so slots can be offered to other waiting patients.
                    </span>
                  </li>
                </ul>
              </div>

              {/* Consultation Timings Card */}
              <div className="card hours-card">
                <h3>Consultation Hours (Nepal Time)</h3>
                <div className="hours-rows">
                  <div className="hours-row">
                    <span className="hours-day">Sunday – Thursday:</span>
                    <strong className="hours-time">09:00 AM – 05:00 PM</strong>
                  </div>
                  <div className="hours-row">
                    <span className="hours-day">Friday:</span>
                    <strong className="hours-time">09:00 AM – 02:00 PM</strong>
                  </div>
                  <div className="hours-row">
                    <span className="hours-day">Saturday / Public Holidays:</span>
                    <span className="hours-time hours-time--closed">Emergency Only / Off</span>
                  </div>
                </div>

                <div className="emergency-box">
                  <strong>Immediate Emergencies:</strong> For acute chest pain, major trauma, or severe breathing distress, dial 102 or report directly to hospital casualty.
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>
    </main>
  );
};
