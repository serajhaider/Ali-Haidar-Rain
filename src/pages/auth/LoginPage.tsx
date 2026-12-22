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
    const oauthError = searchParams.get('error');
    if (oauthError === 'oauth_failed') {
      setError('Google sign-in could not be completed. Please try again.');
    } else if (oauthError === 'oauth_error') {
      setError('An unexpected error occurred during Google sign-in. Please try again.');
    } else if (reason === 'admin_required') {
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
      // The server-side check only tailors the next screen; login itself is
      // handled by Supabase Auth OTP and works whether or not this check succeeds.
      const exists = await checkEmailExists(cleanEmail);
      navigate(`/auth/otp?email=${encodeURIComponent(cleanEmail)}&isNew=${exists ? 'false' : 'true'}`);
    } catch (err: any) {
      setError(err.message || 'Verification error. Please try again.');
    } finally {
      setLoadingEmail(false);
    }
  };

  return (
    <div className="auth-page">
      {/* Decorative ambient background rings */}
      <div className="auth-ring auth-ring--tl" />
      <div className="auth-ring auth-ring--br" />

      <div className="auth-container">
        {/* Back Link */}
        <div className="auth-back-row">
          <Link to="/" className="auth-back-link">
            <ArrowLeft size={16} />
            <span>Return to Website</span>
          </Link>
        </div>

        {/* Main Split-Screen Card */}
        <div className="auth-shell">
          {/* Left Column: Welcome Art */}
          <div className="auth-visual">
            <span className="auth-visual-dot auth-visual-dot--brass" />
            <span className="auth-visual-dot auth-visual-dot--ring" />
            <span className="auth-visual-glow" />

            {/* Left Header Text */}
            <div className="auth-visual-copy">
              <div className="auth-pill">
                <Sparkles size={14} />
                <span>Dr. Ali Haidar Rain Portal</span>
              </div>

              <h1>
                HELLO <span>!</span>
              </h1>
              <p>
                Please enter your details to continue to the medical portal.
              </p>
            </div>

            {/* Doctor Avatar Illustration Pointing to the Right */}
            <div className="auth-visual-figure">
              <img
                src="/images/doctor-avatar-pointing.png"
                alt="Doctor Ali Haidar Rain 3D Avatar"
              />
            </div>
          </div>

          {/* Right Column: Clean, Stylish Form */}
          <div className="auth-panel">
            {/* Top decorative ring in corner */}
            <span className="auth-panel-dot" />
            <span className="auth-panel-dot auth-panel-dot--brass" />

            {/* Brand Logo Header */}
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
              <p className="auth-brand-tagline">
                Sign in with Google or your email address
              </p>
            </div>

            {/* Info Message */}
            {infoMessage && (
              <div className="alert alert-info auth-alert">
                <Info size={18} />
                <span>{infoMessage}</span>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="alert alert-error auth-alert">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            {/* Continue with Google button */}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loadingGoogle || loadingEmail}
              className="auth-oauth-btn"
            >
              {loadingGoogle ? <Loader2 size={18} className="animate-spin" /> : <GoogleIcon />}
              <span>{loadingGoogle ? 'Connecting to Google...' : 'Continue with Google'}</span>
            </button>

            {/* Divider labeled "or" */}
            <div className="auth-divider">
              <span>or</span>
            </div>

            {/* Email Form */}
            <form onSubmit={handleEmailContinue} noValidate>
              <div className="auth-field">
                <label htmlFor="login_email" className="auth-field-label">
                  Email address
                </label>
                <div className="auth-input-wrap">
                  <Mail size={18} className="auth-input-icon" />
                  <input
                    id="login_email"
                    type="email"
                    placeholder="Enter your email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="auth-input"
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
                className="btn btn-primary btn-lg btn-block auth-submit"
              >
                {loadingEmail ? <Loader2 size={18} className="animate-spin" /> : null}
                <span>{loadingEmail ? 'Verifying email...' : 'Continue'}</span>
              </button>
            </form>

            {/* Footer notice */}
            <p className="auth-footnote">
              Passwordless login with one-time verification code. New users will be guided to profile creation.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
