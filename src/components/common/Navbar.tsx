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
      <div
        className="container"
        style={{
          height: 'var(--header-height)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          position: 'relative',
        }}
      >
        {/* Brand / Logo */}
        <Link
          to="/"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            textDecoration: 'none',
            flexShrink: 0,
          }}
        >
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
              boxShadow: 'var(--shadow-xs)',
              flexShrink: 0,
            }}
          >
            <Stethoscope size={24} />
          </div>
          <div>
            <div
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: '1.15rem',
                fontWeight: 700,
                color: 'var(--navy-900)',
                lineHeight: 1.2,
                whiteSpace: 'nowrap',
              }}
            >
              {DOCTOR_INFO.name}
            </div>
            <div
              style={{
                fontSize: '0.8rem',
                fontWeight: 600,
                color: 'var(--primary-600)',
                letterSpacing: '0.02em',
                whiteSpace: 'nowrap',
              }}
            >
              {DOCTOR_INFO.qualification} &bull; {DOCTOR_INFO.country}
            </div>
          </div>
        </Link>

        {/* Desktop Navigation (Visible on desktop screens >= 992px) */}
        <nav className="desktop-nav">
          {navLinks.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              className={({ isActive }) => `nav-link${isActive ? ' is-active' : ''}`}
              style={({ isActive }) => ({
                fontSize: '0.925rem',
                fontWeight: isActive ? 600 : 500,
                color: isActive ? 'var(--primary-600)' : 'var(--navy-700)',
                padding: '0.35rem 0',
                whiteSpace: 'nowrap',
              })}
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
                    style={{ width: '18px', height: '18px', borderRadius: '50%', objectFit: 'cover' }}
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
            <Link
              to="/auth/login"
              style={{
                fontSize: '0.9rem',
                fontWeight: 600,
                color: 'var(--navy-700)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                textDecoration: 'none',
                whiteSpace: 'nowrap',
                transition: 'color var(--transition-fast)',
              }}
              title="Sign in to patient or doctor portal"
            >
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
              style={({ isActive }) => ({
                fontSize: '1rem',
                fontWeight: isActive ? 600 : 500,
                color: isActive ? 'var(--primary-600)' : 'var(--navy-800)',
                padding: '0.6rem 0',
                borderBottom: '1px solid var(--navy-100)',
              })}
            >
              {link.label}
            </NavLink>
          ))}

          {user ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginTop: '0.5rem' }}>
              <Link
                to="/profile"
                className="btn btn-secondary btn-sm"
                style={{ width: '100%', justifyContent: 'center' }}
              >
                <User size={16} />
                <span>My Profile ({profile?.full_name || user.email})</span>
              </Link>
              {isAdmin && (
                <Link
                  to="/admin"
                  className="btn btn-secondary btn-sm"
                  style={{ width: '100%', justifyContent: 'center', color: 'var(--primary-700)' }}
                >
                  <ShieldCheck size={16} />
                  <span>Admin Dashboard</span>
                </Link>
              )}
            </div>
          ) : (
            <Link
              to="/auth/login"
              className="btn btn-secondary btn-sm"
              style={{ width: '100%', justifyContent: 'center', marginTop: '0.5rem' }}
            >
              <LogIn size={16} />
              <span>Sign In / Register</span>
            </Link>
          )}

          <Link
            to="/appointment"
            className="btn btn-primary btn-sm"
            style={{ width: '100%', justifyContent: 'center' }}
          >
            <Calendar size={16} />
            <span>Book Appointment Enquiry</span>
          </Link>
        </div>
      )}
    </header>
  );
};

export default Navbar;
