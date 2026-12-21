import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Mail, AlertCircle, Info, Loader2, Stethoscope, Sparkles } from 'lucide-react';
import { signInWithGoogle, checkEmailExists } from '../../services/authService';
import { useAuth } from '../../hooks/useAuth';

// Inline Google "G" SVG icon
const GoogleIcon: React.FC = () => (
  <svg width="20" height="20" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.875 2.684-6.615z"
      fill="#4285F4"
    />
    <path
      d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.258c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z"
      fill="#34A853"
    />
    <path
      d="M3.964 10.707A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.707V4.961H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.039l3.007-2.332z"
      fill="#FBBC05"
    />
    <path
      d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.961L3.964 6.293C4.672 4.166 6.656 3.58 9 3.58z"
      fill="#EA4335"
    />
  </svg>
);

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export const LoginPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [loadingEmail, setLoadingEmail] = useState(false);
  const [loadingGoogle, setLoadingGoogle] = useState(false);

  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    document.title = 'Sign In | Dr. Ali Haidar Rain Portal';

    const reason = searchParams.get('reason');
    if (reason === 'admin_required') {
      setError('You must sign in with an administrator account to access the admin portal.');
    } else if (reason === 'auth_required') {
      setError('Please sign in to access your profile and member features.');
    }

    if (user) {
      if (isAdmin) {
        navigate('/admin');
      } else {
        navigate('/profile');
      }
    }
  }, [user, isAdmin, navigate, searchParams]);

  const handleGoogleSignIn = async () => {
    setError(null);
    setInfoMessage(null);
    setLoadingGoogle(true);
    try {
      await signInWithGoogle();
    } catch (err: any) {
      setError(err.message || 'Failed to initiate Google sign-in. Please try again.');
      setLoadingGoogle(false);
    }
  };

  const handleEmailContinue = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMessage(null);

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail) {
      setError('Please enter your email address.');
      return;
    }
    if (!isValidEmail(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoadingEmail(true);
    try {
      const exists = await checkEmailExists(cleanEmail);

      if (exists) {
        setInfoMessage('An account with this email already exists. Sending code to sign in...');
        setTimeout(() => {
          navigate(`/auth/otp?email=${encodeURIComponent(cleanEmail)}&isNew=false`);
        }, 1200);
      } else {
        navigate(`/auth/otp?email=${encodeURIComponent(cleanEmail)}&isNew=true`);
      }
    } catch (err: any) {
      setError(err.message || 'Verification error. Please try again.');
    } finally {
      setLoadingEmail(false);
    }
  };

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
        <div style={{ marginBottom: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Link
            to="/"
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
            <span>Return to Website</span>
          </Link>
        </div>

        {/* Main Split-Screen Card */}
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
          {/* Left Column: 3D Doctor Avatar & Welcome Art */}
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
            <div
              style={{
                position: 'absolute',
                bottom: '100px',
                left: '-40px',
                width: '180px',
                height: '180px',
                borderRadius: '50%',
                backgroundColor: 'rgba(186, 230, 253, 0.4)',
                filter: 'blur(30px)',
              }}
            />

            {/* Left Header Text */}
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
                <span>Dr. Ali Haidar Rain Portal</span>
              </div>

              <h1
                style={{
                  fontSize: '2.5rem',
                  fontWeight: 900,
                  color: '#0f172a',
                  letterSpacing: '-0.03em',
                  lineHeight: 1.1,
                  margin: '0 0 0.5rem 0',
                }}
              >
                HELLO <span style={{ color: '#0d9488' }}>!</span>
              </h1>
              <p
                style={{
                  fontSize: '1rem',
                  color: '#475569',
                  maxWidth: '280px',
                  lineHeight: 1.5,
                  margin: 0,
                  fontWeight: 500,
                }}
              >
                Please enter your details to continue to the medical portal.
              </p>
            </div>

            {/* 3D Doctor Avatar Illustration Pointing to the Right */}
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
                alt="Doctor Ali Haidar Rain 3D Avatar"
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

          {/* Right Column: Clean, Stylish Form */}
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
            {/* Top decorative ring in corner like in reference */}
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

            {/* Brand Logo Header */}
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.6rem',
                  marginBottom: '0.4rem',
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
              <p style={{ fontSize: '0.875rem', color: '#64748b', marginTop: '0.5rem', marginBottom: 0 }}>
                Sign in with Google or your email address
              </p>
            </div>

            {/* Info Message */}
            {infoMessage && (
              <div
                className="alert alert-info"
                style={{
                  marginBottom: '1.25rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.6rem',
                  borderRadius: '12px',
                  backgroundColor: '#f0f9ff',
                  border: '1px solid #bae6fd',
                }}
              >
                <Info size={18} color="#0284c7" style={{ flexShrink: 0 }} />
                <span style={{ fontSize: '0.85rem', color: '#0369a1' }}>{infoMessage}</span>
              </div>
            )}

            {/* Error Message */}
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

            {/* Continue with Google button */}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loadingGoogle || loadingEmail}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.75rem',
                padding: '0.85rem 1.25rem',
                backgroundColor: '#ffffff',
                border: '1.5px solid #e2e8f0',
                borderRadius: '14px',
                cursor: loadingGoogle ? 'not-allowed' : 'pointer',
                fontSize: '0.95rem',
                fontWeight: 600,
                color: '#1e293b',
                transition: 'all 0.2s ease',
                boxShadow: '0 2px 4px rgba(15, 23, 42, 0.04)',
                marginBottom: '1.5rem',
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#f8fafc';
                (e.currentTarget as HTMLButtonElement).style.borderColor = '#cbd5e1';
                (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 4px 12px rgba(15, 23, 42, 0.08)';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#ffffff';
                (e.currentTarget as HTMLButtonElement).style.borderColor = '#e2e8f0';
                (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 2px 4px rgba(15, 23, 42, 0.04)';
              }}
            >
              {loadingGoogle ? <Loader2 size={18} className="animate-spin" /> : <GoogleIcon />}
              <span>{loadingGoogle ? 'Connecting to Google...' : 'Continue with Google'}</span>
            </button>

            {/* Divider labeled "or" */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                marginBottom: '1.5rem',
              }}
            >
              <div style={{ flex: 1, height: '1px', backgroundColor: '#e2e8f0' }} />
              <span style={{ fontSize: '0.825rem', color: '#94a3b8', fontWeight: 600, textTransform: 'lowercase' }}>
                or
              </span>
              <div style={{ flex: 1, height: '1px', backgroundColor: '#e2e8f0' }} />
            </div>

            {/* Email Form */}
            <form onSubmit={handleEmailContinue} noValidate>
              <div style={{ marginBottom: '1.5rem' }}>
                <label
                  htmlFor="login_email"
                  style={{
                    display: 'block',
                    fontSize: '0.85rem',
                    fontWeight: 700,
                    color: '#334155',
                    marginBottom: '0.45rem',
                  }}
                >
                  Email address
                </label>
                <div style={{ position: 'relative' }}>
                  <Mail
                    size={18}
                    color="#94a3b8"
                    style={{
                      position: 'absolute',
                      left: '1.1rem',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      pointerEvents: 'none',
                    }}
                  />
                  <input
                    id="login_email"
                    type="email"
                    placeholder="Enter your email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.85rem 1rem 0.85rem 2.85rem',
                      fontSize: '0.95rem',
                      color: '#0f172a',
                      backgroundColor: '#f8fafc',
                      border: '1.5px solid #e2e8f0',
                      borderRadius: '14px',
                      outline: 'none',
                      transition: 'all 0.2s ease',
                      boxSizing: 'border-box',
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = '#0284c7';
                      e.target.style.backgroundColor = '#ffffff';
                      e.target.style.boxShadow = '0 0 0 4px rgba(2, 132, 199, 0.12)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = '#e2e8f0';
                      e.target.style.backgroundColor = '#f8fafc';
                      e.target.style.boxShadow = 'none';
                    }}
                    required
                    autoComplete="email"
                    autoFocus
                  />
                </div>
              </div>

              {/* Continue Button */}
              <button
                type="submit"
                disabled={loadingEmail || loadingGoogle}
                style={{
                  width: '100%',
                  padding: '0.9rem',
                  fontSize: '1rem',
                  fontWeight: 700,
                  color: '#ffffff',
                  background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
                  border: 'none',
                  borderRadius: '24px',
                  cursor: loadingEmail ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  boxShadow: '0 8px 20px -4px rgba(2, 132, 199, 0.4)',
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-1px)';
                  (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 12px 24px -4px rgba(2, 132, 199, 0.5)';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(0)';
                  (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 8px 20px -4px rgba(2, 132, 199, 0.4)';
                }}
              >
                {loadingEmail ? <Loader2 size={18} className="animate-spin" /> : null}
                <span>{loadingEmail ? 'Verifying email...' : 'Continue'}</span>
              </button>
            </form>

            {/* Footer notice */}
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
              Passwordless login with one-time verification code. New users will be guided to profile creation.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
