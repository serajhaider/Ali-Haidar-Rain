import React, { useState, useEffect } from 'react';
import {
  Calendar as CalendarIcon,
  Clock,
  User,
  Mail,
  Phone,
  FileText,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
  Send,
  Info,
} from 'lucide-react';
import { DOCTOR_INFO, TIME_SLOTS } from '../lib/constants';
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

      // 2. Dispatch EmailJS notification if configured
      await sendAppointmentEmailNotification(formData);

      setSubmitted(true);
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
    <main style={{ paddingBottom: '5rem' }}>
      {/* Header Banner */}
      <section
        style={{
          background: 'linear-gradient(180deg, #f0f7ff 0%, #ffffff 100%)',
          paddingTop: '3.5rem',
          paddingBottom: '3.5rem',
          borderBottom: '1px solid var(--navy-200)',
        }}
      >
        <div className="container">
          <div style={{ maxWidth: '750px' }}>
            <div className="section-subtitle">
              <CalendarIcon size={16} />
              Appointment Enquiry
            </div>
            <h1 style={{ marginBottom: '1rem' }}>Request a Clinical Consultation</h1>
            <p style={{ fontSize: '1.15rem', color: 'var(--navy-600)', lineHeight: 1.7 }}>
              Submit an online enquiry for non-urgent clinical consultations with Dr. Ali Haidar Rain, MBBS. Our clinic desk will review and confirm availability.
            </p>
          </div>
        </div>
      </section>

      {/* Main Form & Information Section */}
      <section className="section section-white" style={{ paddingTop: '2.5rem' }}>
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: '3.5rem',
              alignItems: 'start',
            }}
          >
            {/* Left Column: The Form */}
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
                    Enquiry Received Successfully
                  </h2>
                  <p style={{ color: 'var(--accent-700)', fontSize: '1.05rem', lineHeight: 1.6, marginBottom: '1.5rem' }}>
                    Thank you. Your appointment enquiry has been safely recorded. Our clinic desk will review Dr. Ali Haidar's schedule and contact you at your provided phone or email to confirm your time slot.
                  </p>
                  <div
                    style={{
                      backgroundColor: 'rgba(255, 255, 255, 0.7)',
                      padding: '1rem',
                      borderRadius: 'var(--radius-lg)',
                      fontSize: '0.875rem',
                      color: 'var(--accent-800)',
                      marginBottom: '2rem',
                      border: '1px solid var(--accent-200)',
                    }}
                  >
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
                  className="card"
                  style={{ padding: '2.5rem' }}
                  noValidate
                >
                  <h2 style={{ fontSize: '1.4rem', color: 'var(--navy-900)', marginBottom: '0.5rem' }}>
                    Patient Consultation Details
                  </h2>
                  <p style={{ fontSize: '0.9rem', color: 'var(--navy-600)', marginBottom: '1.75rem' }}>
                    Please fill out the details below. All fields marked with (<span style={{ color: '#dc2626' }}>*</span>) are required.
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
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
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
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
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
                  <div
                    style={{
                      backgroundColor: 'var(--navy-50)',
                      border: '1px solid var(--navy-200)',
                      borderRadius: 'var(--radius-lg)',
                      padding: '0.85rem 1rem',
                      fontSize: '0.8rem',
                      color: 'var(--navy-600)',
                      marginBottom: '1.5rem',
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '0.5rem',
                    }}
                  >
                    <ShieldCheck size={18} color="var(--primary-600)" style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span>
                      <strong>Health Privacy Notice:</strong> For patient safety and privacy, please do not attach or submit sensitive laboratory investigations, confidential scans, or personal health records in this web enquiry form.
                    </span>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn btn-primary btn-lg"
                    style={{ width: '100%', justifyContent: 'center' }}
                  >
                    <Send size={18} />
                    <span>{submitting ? 'Submitting Enquiry...' : 'Submit Appointment Request'}</span>
                  </button>
                </form>
              )}
            </div>

            {/* Right Column: Appointment Guidelines & Doctor Practice Info */}
            <div>
              <div
                className="card"
                style={{
                  backgroundColor: 'var(--primary-50)',
                  border: '1px solid var(--primary-200)',
                  padding: '2rem',
                  marginBottom: '2rem',
                }}
              >
                <h3 style={{ fontSize: '1.25rem', color: 'var(--navy-900)', marginBottom: '1rem' }}>
                  Consultation Guidelines
                </h3>
                <ul
                  style={{
                    listStyle: 'none',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '1rem',
                  }}
                >
                  <li style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', fontSize: '0.925rem', color: 'var(--navy-800)' }}>
                    <CheckCircle2 size={18} color="var(--primary-700)" style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span>
                      <strong>Enquiry vs. Confirmation:</strong> Submitting this form expresses your preferred timing. Confirmation occurs after clinic schedule verification.
                    </span>
                  </li>
                  <li style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', fontSize: '0.925rem', color: 'var(--navy-800)' }}>
                    <CheckCircle2 size={18} color="var(--primary-700)" style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span>
                      <strong>Preparation:</strong> When attending your consultation, bring prior medical files, medication packs, and recent blood test records.
                    </span>
                  </li>
                  <li style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', fontSize: '0.925rem', color: 'var(--navy-800)' }}>
                    <CheckCircle2 size={18} color="var(--primary-700)" style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span>
                      <strong>Cancellation / Rescheduling:</strong> If you are unable to attend, please notify as early as possible so slots can be offered to other waiting patients.
                    </span>
                  </li>
                </ul>
              </div>

              {/* Consultation Timings Card */}
              <div className="card" style={{ padding: '2rem' }}>
                <h3 style={{ fontSize: '1.15rem', color: 'var(--navy-900)', marginBottom: '1rem' }}>
                  Consultation Hours (Nepal Time)
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.9rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '0.5rem', borderBottom: '1px solid var(--navy-100)' }}>
                    <span style={{ color: 'var(--navy-600)' }}>Sunday – Thursday:</span>
                    <strong style={{ color: 'var(--navy-900)' }}>09:00 AM – 05:00 PM</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '0.5rem', borderBottom: '1px solid var(--navy-100)' }}>
                    <span style={{ color: 'var(--navy-600)' }}>Friday:</span>
                    <strong style={{ color: 'var(--navy-900)' }}>09:00 AM – 02:00 PM</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--navy-600)' }}>Saturday / Public Holidays:</span>
                    <span style={{ color: 'var(--status-pending)', fontWeight: 600 }}>Emergency Only / Off</span>
                  </div>
                </div>

                <div
                  style={{
                    marginTop: '1.5rem',
                    padding: '0.85rem',
                    backgroundColor: 'rgba(239, 68, 68, 0.08)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid rgba(239, 68, 68, 0.2)',
                    fontSize: '0.825rem',
                    color: '#991b1b',
                  }}
                >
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

