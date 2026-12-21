import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import {
  User,
  Mail,
  Phone,
  Calendar,
  MapPin,
  Camera,
  CheckCircle,
  AlertCircle,
  Loader2,
  Save,
  LogOut,
  ShieldCheck,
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
    <main className="profile-page">
      <div className="container profile-container">
        {/* Top welcome banner */}
        <div className="profile-head">
          <div className="profile-head-copy">
            <h1 className="profile-title">User Profile &amp; Settings</h1>
            <p className="profile-subtitle">
              Manage your personal information, consultation records, and account credentials.
            </p>
          </div>

          <div className="profile-head-actions">
            {isAdmin && (
              <Link to="/admin" className="btn btn-primary btn-sm">
                <ShieldCheck size={16} />
                <span>Doctor Admin Dashboard</span>
              </Link>
            )}
            <button
              type="button"
              onClick={handleSignOut}
              className="btn btn-secondary btn-sm profile-signout"
            >
              <LogOut size={16} />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Success message */}
        {successMessage && (
          <div className="alert alert-success profile-alert">
            <CheckCircle size={20} />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Server error */}
        {serverError && (
          <div className="alert alert-error profile-alert">
            <AlertCircle size={20} />
            <span>{serverError}</span>
          </div>
        )}

        {/* Two Column Grid */}
        <div className="profile-grid">
          {/* Left: Summary Profile Card */}
          <div className="profile-side">
            <div className="card profile-summary-card">
              {/* Avatar circle */}
              <div className="profile-avatar">
                {avatarPreview ? (
                  <img src={avatarPreview} alt={fullName || 'User'} />
                ) : (
                  <User size={52} />
                )}
              </div>

              <h2 className="profile-name">{fullName || 'Healthcare Patient'}</h2>

              <p className="profile-email">{user?.email}</p>

              <div className="profile-role-row">
                <span className={`profile-role${isAdmin ? ' profile-role--admin' : ''}`}>
                  {isAdmin ? '🛡️ Administrator' : '👤 Patient / Member'}
                </span>
              </div>

              {/* Photo change button */}
              <div>
                <label htmlFor="change_photo" className="btn btn-secondary btn-sm profile-photo-btn">
                  <Camera size={15} />
                  <span>Change Profile Photo</span>
                </label>
                <input
                  id="change_photo"
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoSelect}
                  className="sr-only"
                />
                {errors.avatar && (
                  <div className="profile-error">{errors.avatar}</div>
                )}
              </div>
            </div>

            {/* Quick Actions Card */}
            <div className="card profile-quick-card">
              <h3 className="profile-quick-title">Healthcare Services</h3>
              <div className="profile-quick-links">
                <Link to="/appointment" className="profile-quick-link">
                  <span>Book Consultation Request</span>
                  <ChevronRight size={16} />
                </Link>

                <Link to="/articles" className="profile-quick-link profile-quick-link--navy">
                  <span>Read Doctor Health Articles</span>
                  <ChevronRight size={16} />
                </Link>
              </div>
            </div>
          </div>

          {/* Right: Profile Edit Form */}
          <div className="card profile-form-card">
            <h2 className="profile-form-title">Edit Profile Information</h2>

            <form onSubmit={handleSave} noValidate>
              {/* Full Name */}
              <div className="form-group">
                <label htmlFor="edit_fullname" className="form-label">
                  Full Name <span className="profile-required">*</span>
                </label>
                <div className="profile-input-wrap">
                  <span className="profile-input-icon">
                    <User size={18} />
                  </span>
                  <input
                    id="edit_fullname"
                    type="text"
                    className="form-input"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                </div>
                {errors.full_name && (
                  <span className="form-error">{errors.full_name}</span>
                )}
              </div>

              {/* Email (Disabled) */}
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <div className="profile-input-wrap">
                  <span className="profile-input-icon">
                    <Mail size={18} />
                  </span>
                  <input
                    type="email"
                    className="form-input"
                    value={user?.email || ''}
                    disabled
                  />
                </div>
              </div>

              {/* Phone & Date of Birth */}
              <div className="profile-field-grid">
                <div className="form-group">
                  <label htmlFor="edit_phone" className="form-label">
                    Phone Number
                  </label>
                  <div className="profile-input-wrap">
                    <span className="profile-input-icon">
                      <Phone size={18} />
                    </span>
                    <input
                      id="edit_phone"
                      type="tel"
                      className="form-input"
                      placeholder="+977 98XXXXXXXX"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                  {errors.phone && (
                    <span className="form-error">{errors.phone}</span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="edit_dob" className="form-label">
                    Date of Birth
                  </label>
                  <div className="profile-input-wrap">
                    <span className="profile-input-icon">
                      <Calendar size={18} />
                    </span>
                    <input
                      id="edit_dob"
                      type="date"
                      className="form-input"
                      value={dateOfBirth}
                      onChange={(e) => setDateOfBirth(e.target.value)}
                      max={new Date().toISOString().split('T')[0]}
                    />
                  </div>
                  {errors.date_of_birth && (
                    <span className="form-error">{errors.date_of_birth}</span>
                  )}
                </div>
              </div>

              {/* Gender & City */}
              <div className="profile-field-grid">
                <div className="form-group">
                  <label htmlFor="edit_gender" className="form-label">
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
                  <label htmlFor="edit_city" className="form-label">
                    City / Location
                  </label>
                  <div className="profile-input-wrap">
                    <span className="profile-input-icon">
                      <MapPin size={18} />
                    </span>
                    <input
                      id="edit_city"
                      type="text"
                      className="form-input"
                      placeholder="e.g. Kathmandu"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                    />
                  </div>
                  {errors.city && (
                    <span className="form-error">{errors.city}</span>
                  )}
                </div>
              </div>

              {/* Short Bio */}
              <div className="form-group">
                <label htmlFor="edit_bio" className="form-label">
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
                className="btn btn-primary btn-lg btn-block profile-save-btn"
              >
                {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                <span>{saving ? 'Saving Profile Changes...' : 'Save Profile Changes'}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
};

export default ProfilePage;
