import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import {
  User,
  Mail,
  Phone,
  Calendar,
  MapPin,
  FileText,
  Camera,
  CheckCircle,
  AlertCircle,
  Loader2,
  Save,
  LogOut,
  ShieldCheck,
  ExternalLink,
  ChevronRight,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { updateProfile, uploadAvatar, validateProfileData } from '../../services/authService';

export const ProfilePage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { user, profile, refreshProfile, signOut, isAdmin, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [gender, setGender] = useState('Prefer not to say');
  const [city, setCity] = useState('');
  const [bio, setBio] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');

  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);

  // Sync profile data to form state
  useEffect(() => {
    document.title = 'My Profile | Dr. Ali Haidar Rain';

    if (!authLoading && !user) {
      navigate('/auth/login?reason=auth_required');
      return;
    }

    if (profile) {
      setFullName(profile.full_name || '');
      setPhone(profile.phone || '');
      setDateOfBirth(profile.date_of_birth || '');
      setGender(profile.gender || 'Prefer not to say');
      setCity(profile.city || '');
      setBio(profile.bio || '');
      setAvatarUrl(profile.avatar_url || '');
      setAvatarPreview(profile.avatar_url || null);
    }

    if (searchParams.get('created') === 'true') {
      setSuccessMessage('Profile created successfully! You can update your details at any time below.');
    } else if (searchParams.get('new') === 'true') {
      setSuccessMessage('Welcome! Please complete your contact details below.');
    }
  }, [profile, user, authLoading, navigate, searchParams]);

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setErrors((prev) => ({ ...prev, avatar: 'Please select an image file (JPEG, PNG, WebP).' }));
        return;
      }
      if (file.size > 4 * 1024 * 1024) {
        setErrors((prev) => ({ ...prev, avatar: 'Image size must be less than 4MB.' }));
        return;
      }

      setAvatarFile(file);
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy.avatar;
        return copy;
      });

      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const validateForm = (): boolean => {
    const clientValidation = validateProfileData({
      full_name: fullName,
      phone,
      date_of_birth: dateOfBirth,
      gender,
      city,
    });

    setErrors(clientValidation.errors);
    return clientValidation.valid;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);
    setSuccessMessage(null);

    if (!validateForm() || !user) return;

    setSaving(true);
    try {
      let finalAvatarUrl = avatarUrl;

      // Upload avatar if a new file was selected
      if (avatarFile) {
        const uploadRes = await uploadAvatar(user.id, avatarFile);
        if (uploadRes.success && uploadRes.url) {
          finalAvatarUrl = uploadRes.url;
          setAvatarUrl(finalAvatarUrl);
        } else if (uploadRes.error) {
          setErrors((prev) => ({ ...prev, avatar: uploadRes.error || 'Failed to upload photo.' }));
          setSaving(false);
          return;
        }
      }

      const updateRes = await updateProfile(user.id, {
        full_name: fullName.trim(),
        email: user.email,
        phone: phone.trim() || null,
        date_of_birth: dateOfBirth || null,
        gender: gender || null,
        city: city.trim() || null,
        bio: bio.trim() || null,
        avatar_url: finalAvatarUrl || null,
      });

      if (!updateRes.success) {
        setServerError(updateRes.error || 'Failed to update profile. Please verify your inputs.');
        if (updateRes.errors) {
          setErrors(updateRes.errors);
        }
        setSaving(false);
        return;
      }

      await refreshProfile();
      setAvatarFile(null);
      setSuccessMessage('Your profile changes have been saved successfully.');
      setTimeout(() => setSuccessMessage(null), 5000);
    } catch {
      setServerError('An unexpected error occurred while saving your changes.');
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <div style={{ backgroundColor: '#f8fafc', minHeight: 'calc(100vh - 80px)', padding: '2.5rem 1.5rem' }}>
      <div style={{ maxWidth: '960px', margin: '0 auto' }}>
        {/* Top welcome banner */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '1rem',
            marginBottom: '2rem',
          }}
        >
          <div>
            <h1 style={{ fontSize: '1.85rem', color: 'var(--navy-900)', fontWeight: 800 }}>
              User Profile & Settings
            </h1>
            <p style={{ color: 'var(--navy-600)', fontSize: '0.95rem' }}>
              Manage your personal information, consultation records, and account credentials.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            {isAdmin && (
              <Link to="/admin" className="btn btn-primary btn-sm">
                <ShieldCheck size={16} />
                <span>Doctor Admin Dashboard</span>
              </Link>
            )}
            <button
              type="button"
              onClick={handleSignOut}
              className="btn btn-secondary btn-sm"
              style={{ color: '#dc2626' }}
            >
              <LogOut size={16} />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Success message */}
        {successMessage && (
          <div
            className="alert alert-success"
            style={{
              marginBottom: '1.5rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '1rem 1.25rem',
              borderRadius: 'var(--radius-lg)',
            }}
          >
            <CheckCircle size={20} style={{ flexShrink: 0 }} />
            <span style={{ fontSize: '0.95rem', fontWeight: 500 }}>{successMessage}</span>
          </div>
        )}

        {/* Server error */}
        {serverError && (
          <div
            className="alert alert-error"
            style={{
              marginBottom: '1.5rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '1rem 1.25rem',
              borderRadius: 'var(--radius-lg)',
            }}
          >
            <AlertCircle size={20} style={{ flexShrink: 0 }} />
            <span style={{ fontSize: '0.95rem' }}>{serverError}</span>
          </div>
        )}

        {/* Two Column Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
          {/* Left: Summary Profile Card */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div
              className="card"
              style={{
                padding: '2rem',
                backgroundColor: '#ffffff',
                borderRadius: 'var(--radius-2xl)',
                border: '1px solid var(--navy-200)',
                textAlign: 'center',
              }}
            >
              {/* Avatar circle */}
              <div
                style={{
                  width: '110px',
                  height: '110px',
                  borderRadius: '50%',
                  margin: '0 auto 1.25rem auto',
                  backgroundColor: 'var(--navy-100)',
                  border: '4px solid var(--primary-500)',
                  overflow: 'hidden',
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {avatarPreview ? (
                  <img
                    src={avatarPreview}
                    alt={fullName || 'User'}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  <User size={54} color="var(--navy-400)" />
                )}
              </div>

              <h2 style={{ fontSize: '1.3rem', color: 'var(--navy-900)', fontWeight: 700, marginBottom: '0.25rem' }}>
                {fullName || 'Healthcare Patient'}
              </h2>

              <p style={{ fontSize: '0.875rem', color: 'var(--navy-600)', marginBottom: '1rem' }}>
                {user?.email}
              </p>

              <div style={{ display: 'inline-flex', marginBottom: '1.5rem' }}>
                <span
                  style={{
                    backgroundColor: isAdmin ? 'var(--primary-100)' : 'var(--navy-100)',
                    color: isAdmin ? 'var(--primary-800)' : 'var(--navy-700)',
                    padding: '0.3rem 0.85rem',
                    borderRadius: 'var(--radius-full)',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                  }}
                >
                  {isAdmin ? '🛡️ Administrator' : '👤 Patient / Member'}
                </span>
              </div>

              {/* Photo change button */}
              <div>
                <label
                  htmlFor="change_photo"
                  className="btn btn-secondary btn-sm"
                  style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
                >
                  <Camera size={15} />
                  <span>Change Profile Photo</span>
                </label>
                <input
                  id="change_photo"
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoSelect}
                  style={{ display: 'none' }}
                />
                {errors.avatar && (
                  <div style={{ color: '#dc2626', fontSize: '0.75rem', marginTop: '0.4rem' }}>
                    {errors.avatar}
                  </div>
                )}
              </div>
            </div>

            {/* Quick Actions Card */}
            <div
              className="card"
              style={{
                padding: '1.5rem',
                backgroundColor: '#ffffff',
                borderRadius: 'var(--radius-xl)',
                border: '1px solid var(--navy-200)',
              }}
            >
              <h3 style={{ fontSize: '1rem', color: 'var(--navy-900)', fontWeight: 700, marginBottom: '0.75rem' }}>
                Healthcare Services
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <Link
                  to="/appointment"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.75rem 1rem',
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: 'var(--primary-50)',
                    color: 'var(--primary-800)',
                    fontWeight: 600,
                    fontSize: '0.9rem',
                    textDecoration: 'none',
                  }}
                >
                  <span>Book Consultation Request</span>
                  <ChevronRight size={16} />
                </Link>

                <Link
                  to="/articles"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.75rem 1rem',
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: 'var(--navy-50)',
                    color: 'var(--navy-800)',
                    fontWeight: 600,
                    fontSize: '0.9rem',
                    textDecoration: 'none',
                  }}
                >
                  <span>Read Doctor Health Articles</span>
                  <ChevronRight size={16} />
                </Link>
              </div>
            </div>
          </div>

          {/* Right: Profile Edit Form */}
          <div
            className="card"
            style={{
              padding: '2rem',
              backgroundColor: '#ffffff',
              borderRadius: 'var(--radius-2xl)',
              border: '1px solid var(--navy-200)',
            }}
          >
            <h2 style={{ fontSize: '1.3rem', color: 'var(--navy-900)', fontWeight: 700, marginBottom: '1.5rem' }}>
              Edit Profile Information
            </h2>

            <form onSubmit={handleSave} noValidate>
              {/* Full Name */}
              <div className="form-group" style={{ marginBottom: '1.25rem' }}>
                <label htmlFor="edit_fullname" className="form-label" style={{ fontWeight: 600 }}>
                  Full Name <span style={{ color: '#dc2626' }}>*</span>
                </label>
                <div style={{ position: 'relative' }}>
                  <User
                    size={18}
                    color="var(--navy-400)"
                    style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }}
                  />
                  <input
                    id="edit_fullname"
                    type="text"
                    className="form-input"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    style={{ paddingLeft: '2.75rem' }}
                    required
                  />
                </div>
                {errors.full_name && (
                  <span style={{ color: '#dc2626', fontSize: '0.75rem', marginTop: '0.25rem', display: 'block' }}>
                    {errors.full_name}
                  </span>
                )}
              </div>

              {/* Email (Disabled) */}
              <div className="form-group" style={{ marginBottom: '1.25rem' }}>
                <label className="form-label" style={{ fontWeight: 600 }}>
                  Email Address
                </label>
                <div style={{ position: 'relative' }}>
                  <Mail
                    size={18}
                    color="var(--navy-400)"
                    style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }}
                  />
                  <input
                    type="email"
                    className="form-input"
                    value={user?.email || ''}
                    disabled
                    style={{ paddingLeft: '2.75rem', backgroundColor: '#f1f5f9', cursor: 'not-allowed', color: '#64748b' }}
                  />
                </div>
              </div>

              {/* Phone & Date of Birth */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.25rem' }}>
                <div className="form-group">
                  <label htmlFor="edit_phone" className="form-label" style={{ fontWeight: 600 }}>
                    Phone Number
                  </label>
                  <div style={{ position: 'relative' }}>
                    <Phone
                      size={18}
                      color="var(--navy-400)"
                      style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }}
                    />
                    <input
                      id="edit_phone"
                      type="tel"
                      className="form-input"
                      placeholder="+977 98XXXXXXXX"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      style={{ paddingLeft: '2.75rem' }}
                    />
                  </div>
                  {errors.phone && (
                    <span style={{ color: '#dc2626', fontSize: '0.75rem', marginTop: '0.25rem', display: 'block' }}>
                      {errors.phone}
                    </span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="edit_dob" className="form-label" style={{ fontWeight: 600 }}>
                    Date of Birth
                  </label>
                  <div style={{ position: 'relative' }}>
                    <Calendar
                      size={18}
                      color="var(--navy-400)"
                      style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }}
                    />
                    <input
                      id="edit_dob"
                      type="date"
                      className="form-input"
                      value={dateOfBirth}
                      onChange={(e) => setDateOfBirth(e.target.value)}
                      style={{ paddingLeft: '2.75rem' }}
                      max={new Date().toISOString().split('T')[0]}
                    />
                  </div>
                  {errors.date_of_birth && (
                    <span style={{ color: '#dc2626', fontSize: '0.75rem', marginTop: '0.25rem', display: 'block' }}>
                      {errors.date_of_birth}
                    </span>
                  )}
                </div>
              </div>

              {/* Gender & City */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.25rem' }}>
                <div className="form-group">
                  <label htmlFor="edit_gender" className="form-label" style={{ fontWeight: 600 }}>
                    Gender
                  </label>
                  <select
                    id="edit_gender"
                    className="form-select"
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                    <option value="Prefer not to say">Prefer not to say</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="edit_city" className="form-label" style={{ fontWeight: 600 }}>
                    City / Location
                  </label>
                  <div style={{ position: 'relative' }}>
                    <MapPin
                      size={18}
                      color="var(--navy-400)"
                      style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }}
                    />
                    <input
                      id="edit_city"
                      type="text"
                      className="form-input"
                      placeholder="e.g. Kathmandu"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      style={{ paddingLeft: '2.75rem' }}
                    />
                  </div>
                  {errors.city && (
                    <span style={{ color: '#dc2626', fontSize: '0.75rem', marginTop: '0.25rem', display: 'block' }}>
                      {errors.city}
                    </span>
                  )}
                </div>
              </div>

              {/* Short Bio */}
              <div className="form-group" style={{ marginBottom: '1.75rem' }}>
                <label htmlFor="edit_bio" className="form-label" style={{ fontWeight: 600 }}>
                  Short Bio / Clinical Notes
                </label>
                <textarea
                  id="edit_bio"
                  className="form-textarea"
                  rows={3}
                  placeholder="Medical background, notes, allergies, or health summary..."
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                />
              </div>

              {/* Save changes button */}
              <button
                type="submit"
                disabled={saving}
                className="btn btn-primary"
                style={{ width: '100%', justifyContent: 'center', padding: '0.85rem', fontSize: '0.95rem' }}
              >
                {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                <span>{saving ? 'Saving Profile Changes...' : 'Save Profile Changes'}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;

