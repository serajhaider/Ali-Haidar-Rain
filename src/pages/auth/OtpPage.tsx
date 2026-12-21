import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { ArrowLeft, Stethoscope, AlertCircle, CheckCircle, Loader2, RefreshCw, Sparkles } from 'lucide-react';
import { sendOtp, verifyOtp } from '../../services/authService';
import { useAuth } from '../../hooks/useAuth';

const RESEND_COOLDOWN = 60; // 60 seconds

export const OtpPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const email = (searchParams.get('email') || '').trim().toLowerCase();
  const isNew = searchParams.get('isNew') === 'true';
  const navigate = useNavigate();
  const { setSessionProfile } = useAuth();

  const [digits, setDigits] = useState<string[]>(Array(6).fill(''));
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [sending, setSending] = useState(false);
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN);
  const [hasSent, setHasSent] = useState(false);

  const inputRefs = useRef<Array<HTMLInputElement | null>>(Array(6).fill(null));
  const cooldownRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startCooldown = useCallback(() => {
    setCooldown(RESEND_COOLDOWN);
    if (cooldownRef.current) clearInterval(cooldownRef.current);
    cooldownRef.current = setInterval(() => {
      setCooldown((prev) => {
        if (prev <= 1) {
          clearInterval(cooldownRef.current!);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, []);

  const handleSendOtp = useCallback(async () => {
    if (!email) {
      navigate('/auth/login');
      return;
    }
    setSending(true);
    setError(null);
    try {
      const result = await sendOtp(email);
      if (result.success) {
        setHasSent(true);
        setSuccess(`A 6-digit verification code has been sent to ${email}`);
        startCooldown();
        setTimeout(() => setSuccess(null), 5000);
      } else {
        setError(result.error || 'Failed to dispatch verification code. Please try again.');
      }
    } catch {
      setError('Network error while requesting code. Please try again.');
    } finally {
      setSending(false);
    }
  }, [email, navigate, startCooldown]);

  // Send OTP automatically once on component mount
  useEffect(() => {
    document.title = 'Verify Email Code | Dr. Ali Haidar Rain';
    if (!email) {
      navigate('/auth/login');
      return;
    }
    handleSendOtp();

    return () => {
      if (cooldownRef.current) clearInterval(cooldownRef.current);
    };
  }, [email, handleSendOtp, navigate]);

  const handleDigitChange = (index: number, value: string) => {
    // Allow pasting full 6-digit code into any box
    if (value.length > 1) {
      const pasted = value.replace(/\D/g, '').slice(0, 6);
      const newDigits = [...digits];
      for (let i = 0; i < 6; i++) {
        newDigits[i] = pasted[i] || '';
      }
      setDigits(newDigits);
      const nextFocus = Math.min(pasted.length, 5);
      inputRefs.current[nextFocus]?.focus();
      return;
    }

    const digit = value.replace(/\D/g, '');
    const newDigits = [...digits];
    newDigits[index] = digit;
    setDigits(newDigits);

    if (digit && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = digits.join('');
    if (code.length < 6) {
      setError('Please enter all 6 digits of your verification code.');
      return;
    }

    setError(null);
    setVerifying(true);
    try {
      const result = await verifyOtp(email, code);
      if (result.success && result.profile) {
        setSessionProfile(result.profile);

        if (result.isNewUser || isNew) {
          navigate('/profile/create');
        } else {
          if (result.profile.role === 'admin' || email === 'alihaidarrain98@gmail.com') {
            navigate('/admin');
          } else {
            navigate('/profile');
          }
        }
      } else {
        setError(result.error || 'Invalid or expired code. Please try again.');
        setDigits(Array(6).fill(''));
        inputRefs.current[0]?.focus();
      }
    } catch {
      setError('Verification failed. Please check your connection and try again.');
    } finally {
      setVerifying(false);
    }
  };

  const maskedEmail = email
    ? email.replace(/^(.{2})(.*)(@.*)$/, (_m, a, b, c) => a + b.replace(/./g, '•') + c)
    : '';

  const code = digits.join('');

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #e0f2fe 0%, #f0fdfa 50%, #e0e7ff 100%)',
        padding: '2rem 1rem',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Decorative ambient background rings */}
      <div
        style={{
          position: 'absolute',
          top: '-60px',
          left: '-60px',
          width: '260px',
          height: '260px',
          borderRadius: '50%',
          border: '28px solid rgba(56, 189, 248, 0.15)',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: '-80px',
          right: '-80px',
          width: '320px',
          height: '320px',
          borderRadius: '50%',
          border: '36px solid rgba(45, 212, 191, 0.12)',
          pointerEvents: 'none',
        }}
      />

      <div style={{ width: '100%', maxWidth: '980px', position: 'relative', zIndex: 1 }}>
        {/* Back Link */}
        <div style={{ marginBottom: '1.25rem' }}>
          <Link
            to="/auth/login"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              color: 'var(--navy-700)',
              fontSize: '0.875rem',
              fontWeight: 600,
              textDecoration: 'none',
              padding: '0.4rem 0.8rem',
              borderRadius: 'var(--radius-full)',
              backgroundColor: 'rgba(255, 255, 255, 0.7)',
              backdropFilter: 'blur(8px)',
              boxShadow: '0 2px 8px rgba(15, 23, 42, 0.05)',
              transition: 'all 0.2s ease',
            }}
          >
            <ArrowLeft size={16} />
            <span>Back to Sign In</span>
          </Link>
        </div>

        {/* Split Screen Card */}
        <div
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '28px',
            boxShadow: '0 25px 60px -15px rgba(15, 23, 42, 0.15), 0 0 0 1px rgba(255, 255, 255, 0.8)',
            display: 'flex',
            flexWrap: 'wrap',
            overflow: 'hidden',
            minHeight: '580px',
          }}
        >
          {/* Left Column: 3D Doctor Avatar */}
          <div
            style={{
              flex: '1 1 420px',
              position: 'relative',
              background: 'linear-gradient(150deg, #ecfeff 0%, #dbeafe 60%, #e0f2fe 100%)',
              padding: '3rem 2.5rem 0 2.5rem',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              overflow: 'hidden',
              minHeight: '380px',
            }}
          >
            {/* Soft decorative background circles */}
            <div
              style={{
                position: 'absolute',
                top: '20px',
                right: '40px',
                width: '18px',
                height: '18px',
                borderRadius: '50%',
                backgroundColor: '#38bdf8',
                opacity: 0.4,
              }}
            />
            <div
              style={{
                position: 'absolute',
                top: '70px',
                right: '15px',
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                border: '4px solid #34d399',
                opacity: 0.35,
              }}
            />

            <div style={{ position: 'relative', zIndex: 2 }}>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  backgroundColor: 'rgba(255, 255, 255, 0.85)',
                  padding: '0.35rem 0.85rem',
                  borderRadius: 'var(--radius-full)',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  color: '#0284c7',
                  marginBottom: '1rem',
                  boxShadow: '0 2px 6px rgba(2, 132, 199, 0.08)',
                }}
              >
                <Sparkles size={14} />
                <span>Security Verification</span>
              </div>

              <h1
                style={{
                  fontSize: '2.3rem',
                  fontWeight: 900,
                  color: '#0f172a',
                  letterSpacing: '-0.03em',
                  lineHeight: 1.15,
                  margin: '0 0 0.5rem 0',
                }}
              >
                Check Inbox <span style={{ color: '#0d9488' }}>!</span>
              </h1>
              <p
                style={{
                  fontSize: '0.95rem',
                  color: '#475569',
                  maxWidth: '300px',
                  lineHeight: 1.5,
                  margin: 0,
                  fontWeight: 500,
                }}
              >
                Enter the 6-digit code sent to your email to verify your identity.
              </p>
            </div>

            {/* 3D Doctor Avatar */}
            <div
              style={{
                position: 'relative',
                zIndex: 2,
                marginTop: '1.5rem',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'flex-end',
              }}
            >
              <img
                src="/images/doctor-avatar-pointing.png"
                alt="Doctor Avatar"
                style={{
                  width: '100%',
                  maxWidth: '340px',
                  height: 'auto',
                  objectFit: 'contain',
                  filter: 'drop-shadow(0 15px 25px rgba(15, 23, 42, 0.12))',
                  transform: 'scale(1.05)',
                  transformOrigin: 'bottom center',
                }}
              />
            </div>
          </div>

          {/* Right Column: OTP Code Input Form */}
          <div
            style={{
              flex: '1 1 460px',
              padding: '3rem 3rem',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              backgroundColor: '#ffffff',
              position: 'relative',
            }}
          >
            {/* Top decorative rings */}
            <div
              style={{
                position: 'absolute',
                top: '25px',
                right: '30px',
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                border: '4px solid #34d399',
                opacity: 0.35,
              }}
            />
            <div
              style={{
                position: 'absolute',
                top: '55px',
                right: '20px',
                width: '12px',
                height: '12px',
                borderRadius: '50%',
                backgroundColor: '#f59e0b',
                opacity: 0.45,
              }}
            />

            {/* Header */}
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.6rem',
                  marginBottom: '0.5rem',
                }}
              >
                <div
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '12px',
                    backgroundColor: '#e0f2fe',
                    color: '#0284c7',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Stethoscope size={22} />
                </div>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.01em' }}>
                    Dr. Ali Haidar Rain
                  </div>
                  <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#0284c7' }}>
                    MBBS &bull; Clinical Portal
                  </div>
                </div>
              </div>

              <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0f172a', marginTop: '0.75rem', marginBottom: '0.35rem' }}>
                Enter verification code
              </h2>
              {hasSent ? (
                <p style={{ fontSize: '0.875rem', color: '#64748b', margin: 0 }}>
                  We sent a 6-digit code to <strong style={{ color: '#0f172a' }}>{maskedEmail}</strong>
                </p>
              ) : (
                <p style={{ fontSize: '0.875rem', color: '#64748b', margin: 0 }}>
                  Sending code to {maskedEmail}...
                </p>
              )}
            </div>

            {/* Success Alert */}
            {success && (
              <div
                className="alert alert-success"
                style={{
                  marginBottom: '1.25rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.6rem',
                  borderRadius: '12px',
                }}
              >
                <CheckCircle size={18} style={{ flexShrink: 0 }} />
                <span style={{ fontSize: '0.85rem' }}>{success}</span>
              </div>
            )}

            {/* Error Alert */}
            {error && (
              <div
                className="alert alert-error"
                style={{
                  marginBottom: '1.25rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.6rem',
                  borderRadius: '12px',
                }}
              >
                <AlertCircle size={18} style={{ flexShrink: 0 }} />
                <span style={{ fontSize: '0.85rem' }}>{error}</span>
              </div>
            )}

            <form onSubmit={handleVerify} noValidate>
              {/* 6 Digit Input Boxes */}
              <div
                style={{
                  display: 'flex',
                  gap: '0.5rem',
                  justifyContent: 'center',
                  marginBottom: '1.75rem',
                }}
              >
                {digits.map((digit, i) => (
                  <input
                    key={i}
                    ref={(el) => {
                      inputRefs.current[i] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={digit}
                    onChange={(e) => handleDigitChange(i, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(i, e)}
                    onFocus={(e) => e.target.select()}
                    style={{
                      width: '46px',
                      height: '56px',
                      textAlign: 'center',
                      fontSize: '1.4rem',
                      fontWeight: 800,
                      color: '#0f172a',
                      backgroundColor: digit ? '#f0f9ff' : '#f8fafc',
                      border: `2px solid ${digit ? '#0284c7' : '#e2e8f0'}`,
                      borderRadius: '14px',
                      outline: 'none',
                      transition: 'all 0.15s ease',
                      boxSizing: 'border-box',
                    }}
                    aria-label={`Digit ${i + 1}`}
                  />
                ))}
              </div>

              {/* Verify Button */}
              <button
                type="submit"
                disabled={verifying || code.length < 6}
                style={{
                  width: '100%',
                  padding: '0.9rem',
                  fontSize: '1rem',
                  fontWeight: 700,
                  color: '#ffffff',
                  background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
                  border: 'none',
                  borderRadius: '24px',
                  cursor: verifying || code.length < 6 ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  boxShadow: '0 8px 20px -4px rgba(2, 132, 199, 0.4)',
                  transition: 'all 0.2s ease',
                  marginBottom: '0.75rem',
                  opacity: code.length < 6 ? 0.6 : 1,
                }}
              >
                {verifying ? <Loader2 size={18} className="animate-spin" /> : null}
                <span>{verifying ? 'Verifying...' : 'Verify Code'}</span>
              </button>

              {/* Resend Button with Cooldown */}
              <button
                type="button"
                onClick={handleSendOtp}
                disabled={cooldown > 0 || sending}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  color: cooldown > 0 ? '#94a3b8' : '#0284c7',
                  backgroundColor: 'transparent',
                  border: '1.5px solid #e2e8f0',
                  borderRadius: '24px',
                  cursor: cooldown > 0 || sending ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  transition: 'all 0.2s ease',
                }}
              >
                {sending ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={15} />}
                <span>
                  {sending
                    ? 'Sending new code...'
                    : cooldown > 0
                    ? `Resend code in ${cooldown}s`
                    : 'Resend code'}
                </span>
              </button>
            </form>

            <p
              style={{
                marginTop: '1.75rem',
                fontSize: '0.75rem',
                color: '#94a3b8',
                textAlign: 'center',
                lineHeight: 1.6,
                marginBottom: 0,
              }}
            >
              Codes are valid for 10 minutes. A maximum of 5 incorrect attempts is allowed.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OtpPage;
