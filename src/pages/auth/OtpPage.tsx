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
    <div className="auth-page">
      {/* Decorative ambient background rings */}
      <div className="auth-ring auth-ring--tl" />
      <div className="auth-ring auth-ring--br" />

      <div className="auth-container">
        {/* Back Link */}
        <div className="auth-back-row">
          <Link to="/auth/login" className="auth-back-link">
            <ArrowLeft size={16} />
            <span>Back to Sign In</span>
          </Link>
        </div>

        {/* Split Screen Card */}
        <div className="auth-shell">
          {/* Left Column: Doctor Avatar */}
          <div className="auth-visual">
            <span className="auth-visual-dot auth-visual-dot--brass" />
            <span className="auth-visual-dot auth-visual-dot--ring" />
            <span className="auth-visual-glow" />

            <div className="auth-visual-copy">
              <div className="auth-pill">
                <Sparkles size={14} />
                <span>Security Verification</span>
              </div>

              <h1>
                Check Inbox <span>!</span>
              </h1>
              <p>
                Enter the 6-digit code sent to your email to verify your identity.
              </p>
            </div>

            {/* Doctor Avatar */}
            <div className="auth-visual-figure">
              <img
                src="/images/doctor-avatar-pointing.png"
                alt="Doctor Avatar"
              />
            </div>
          </div>

          {/* Right Column: OTP Code Input Form */}
          <div className="auth-panel">
            {/* Top decorative rings */}
            <span className="auth-panel-dot" />
            <span className="auth-panel-dot auth-panel-dot--brass" />

            {/* Header */}
            <div className="auth-brand">
              <div className="auth-brand-row">
                <div className="auth-brand-mark">
                  <Stethoscope size={22} />
                </div>
                <div>
                  <div className="auth-brand-name">
                    Dr. Ali Haidar Rain
                  </div>
                  <div className="auth-brand-sub">
                    MBBS &bull; Clinical Portal
                  </div>
                </div>
              </div>

              <h2 className="auth-panel-title">Enter verification code</h2>
              {hasSent ? (
                <p className="auth-subtext">
                  We sent a 6-digit code to <strong>{maskedEmail}</strong>
                </p>
              ) : (
                <p className="auth-subtext">
                  Sending code to {maskedEmail}...
                </p>
              )}
            </div>

            {/* Success Alert */}
            {success && (
              <div className="alert alert-success auth-alert">
                <CheckCircle size={18} />
                <span>{success}</span>
              </div>
            )}

            {/* Error Alert */}
            {error && (
              <div className="alert alert-error auth-alert">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleVerify} noValidate>
              {/* 6 Digit Input Boxes */}
              <div className="otp-row">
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
                    className={`otp-input${digit ? ' is-filled' : ''}`}
                    aria-label={`Digit ${i + 1}`}
                  />
                ))}
              </div>

              {/* Verify Button */}
              <button
                type="submit"
                disabled={verifying || code.length < 6}
                className="btn btn-primary btn-lg btn-block auth-submit"
              >
                {verifying ? <Loader2 size={18} className="animate-spin" /> : null}
                <span>{verifying ? 'Verifying...' : 'Verify Code'}</span>
              </button>

              {/* Resend Button with Cooldown */}
              <button
                type="button"
                onClick={handleSendOtp}
                disabled={cooldown > 0 || sending}
                className="otp-resend"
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

            <p className="auth-footnote">
              Codes are valid for 10 minutes. A maximum of 5 incorrect attempts is allowed.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OtpPage;
