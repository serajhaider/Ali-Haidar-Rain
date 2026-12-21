import React, { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, Calendar, ShieldCheck, Stethoscope, User, LogIn } from 'lucide-react';
import { DOCTOR_INFO } from '../../lib/constants';
import { useAuth } from '../../hooks/useAuth';

export const Navbar: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const { user, profile, isAdmin } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 15);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on resize to desktop (>= 992px)
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 992) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'About', path: '/about' },
    { label: 'Experience', path: '/experience' },
    { label: 'Articles', path: '/articles' },
    { label: 'Contact', path: '/contact' },
  ];

  return (
    <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
      <div className="container nav-inner">
        {/* Brand / Logo */}
        <Link to="/" className="nav-brand">
          <span className="nav-brand-mark" aria-hidden="true">
            <Stethoscope size={23} />
          </span>
          <span className="nav-brand-text">
            <span className="nav-brand-name">{DOCTOR_INFO.name}</span>
            <span className="nav-brand-sub">
              {DOCTOR_INFO.qualification} &bull; {DOCTOR_INFO.country}
            </span>
          </span>
        </Link>

        {/* Desktop Navigation (Visible on desktop screens >= 992px) */}
        <nav className="desktop-nav" aria-label="Primary">
          {navLinks.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              className={({ isActive }) => `nav-link${isActive ? ' is-active' : ''}`}
            >
              {link.label}
            </NavLink>
          ))}

          {/* User / Member / Admin Links */}
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <Link
                to="/profile"
                className="btn btn-secondary btn-sm"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', whiteSpace: 'nowrap' }}
                title="View your profile"
              >
                {profile?.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt={profile.full_name || 'Profile'}
                    style={{ width: '20px', height: '20px', borderRadius: '50%', objectFit: 'cover' }}
                  />
                ) : (
                  <User size={15} />
                )}
                <span>{profile?.full_name ? profile.full_name.split(' ')[0] : 'Profile'}</span>
              </Link>

              {isAdmin && (
                <Link
                  to="/admin"
                  className="btn btn-secondary btn-sm"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--primary-700)', whiteSpace: 'nowrap' }}
                  title="Doctor Admin Access"
                >
                  <ShieldCheck size={16} />
                  <span>Admin</span>
                </Link>
              )}
            </div>
          ) : (
            <Link to="/auth/login" className="nav-signin" title="Sign in to patient or doctor portal">
              <LogIn size={16} />
              <span>Sign In</span>
            </Link>
          )}

          <Link to="/appointment" className="btn btn-primary btn-sm" style={{ whiteSpace: 'nowrap' }}>
            <Calendar size={16} />
            <span>Book Enquiry</span>
          </Link>
        </nav>

        {/* Mobile Hamburger Button (Hidden on >= 992px) */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileMenuOpen}
          className="mobile-menu-btn"
        >
          {mobileMenuOpen ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>

      {/* Mobile Navigation Drawer (Dropdown Overlay, Hidden on >= 992px) */}
      {mobileMenuOpen && (
        <div className="mobile-menu-drawer">
          {navLinks.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              className={({ isActive }) => `mobile-nav-link${isActive ? ' is-active' : ''}`}
            >
              {link.label}
            </NavLink>
          ))}

          <div className="mobile-menu-actions">
            {user ? (
              <>
                <Link to="/profile" className="btn btn-secondary btn-sm">
                  <User size={16} />
                  <span>My Profile ({profile?.full_name || user.email})</span>
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="btn btn-secondary btn-sm"
                    style={{ color: 'var(--primary-700)' }}
                  >
                    <ShieldCheck size={16} />
                    <span>Admin Dashboard</span>
                  </Link>
                )}
              </>
            ) : (
              <Link to="/auth/login" className="btn btn-secondary btn-sm">
                <LogIn size={16} />
                <span>Sign In / Register</span>
              </Link>
            )}

            <Link to="/appointment" className="btn btn-primary btn-sm">
              <Calendar size={16} />
              <span>Book Appointment Enquiry</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
