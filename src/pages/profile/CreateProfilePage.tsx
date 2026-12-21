import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  User,
  Phone,
  Calendar,
  MapPin,
  FileText,
  Upload,
  Camera,
  CheckCircle,
  AlertCircle,
  Loader2,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { updateProfile, uploadAvatar, validateProfileData } from '../../services/authService';

export const CreateProfilePage: React.FC = () => {
  const { user, profile, refreshProfile, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [dateOfBirth, setDateOfBirth] = useState(profile?.date_of_birth || '');
  const [gender, setGender] = useState(profile?.gender || 'Prefer not to say');
  const [city, setCity] = useState(profile?.city || '');
  const [bio, setBio] = useState(profile?.bio || '');
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatar_url || '');

  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(profile?.avatar_url || null);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'Create Your Profile | Dr. Ali Haidar Rain';
    if (!user) {
      navigate('/auth/login');
    }
  }, [user, navigate]);

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setErrors((prev) => ({ ...prev, avatar: 'Please select an image file.' }));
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

    const newErrors = { ...clientValidation.errors };

    if (!city.trim()) {
      newErrors.city = 'City or location is required.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    if (!validateForm() || !user) return;

    setSubmitting(true);
    try {
      let finalAvatarUrl = avatarUrl;

      // Upload avatar if selected
      if (avatarFile) {
        const uploadRes = await uploadAvatar(user.id, avatarFile);
        if (uploadRes.success && uploadRes.url) {
          finalAvatarUrl = uploadRes.url;
        } else if (uploadRes.error) {
          setErrors((prev) => ({ ...prev, avatar: uploadRes.error || 'Failed to upload photo.' }));
          setSubmitting(false);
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
        setServerError(updateRes.error || 'Failed to save profile. Please check the fields.');
        if (updateRes.errors) {
          setErrors(updateRes.errors);
        }
        setSubmitting(false);
        return;
      }

      await refreshProfile();

      // Redirect after creation
      if (isAdmin) {
        navigate('/admin');
      } else {
        navigate('/profile?created=true');
      }
    } catch {
      setServerError('An unexpected error occurred while saving profile.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: 'var(--navy-50)',
        padding: '3rem 1.5rem',
      }}
    >
      <div style={{ maxWidth: '640px', margin: '0 auto' }}>
        {/* Header card */}
        <div
          className="card"
          style={{
            padding: '2.5rem',
            backgroundColor: 'var(--surface-white)',
            borderRadius: 'var(--radius-2xl)',
            boxShadow: 'var(--shadow-lg)',
            border: '1px solid var(--navy-200)',
          }}
        >
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <div
              style={{
                width: '60px',
                height: '60px',
                borderRadius: '50%',
                backgroundColor: 'var(--primary-100)',
                color: 'var(--primary-700)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1rem auto',
              }}
            >
              <User size={30} />
            </div>
            <h1 style={{ fontSize: '1.75rem', color: 'var(--navy-900)', fontWeight: 800, marginBottom: '0.5rem' }}>
              Create Your Profile
            </h1>
            <p style={{ color: 'var(--navy-600)', fontSize: '0.95rem' }}>
              Welcome! Please complete your details to personalize your healthcare consultation account.
            </p>
          </div>

          {serverError && (
            <div className="alert alert-error" style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <AlertCircle size={18} style={{ flexShrink: 0 }} />
              <span style={{ fontSize: '0.875rem' }}>{serverError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            {/* Profile Photo Upload */}
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
              <div
                style={{
                  width: '96px',
                  height: '96px',
                  borderRadius: '50%',
                  margin: '0 auto 0.75rem auto',
                  backgroundColor: 'var(--navy-100)',
                  border: '3px solid var(--primary-500)',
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
                    alt="Profile Preview"
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  <User size={48} color="var(--navy-400)" />
                )}
              </div>

              <label
                htmlFor="avatar_upload"
                className="btn btn-secondary btn-sm"
                style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
              >
                <Camera size={15} />
                <span>Upload Photo</span>
              </label>
              <input
                id="avatar_upload"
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

            {/* Full Name */}
            <div className="form-group" style={{ marginBottom: '1.25rem' }}>
              <label htmlFor="full_name" className="form-label" style={{ fontWeight: 600 }}>
                Full Name <span style={{ color: '#dc2626' }}>*</span>
              </label>
              <div style={{ position: 'relative' }}>
                <User
                  size={18}
                  color="var(--navy-400)"
                  style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }}
                />
                <input
                  id="full_name"
                  type="text"
                  className="form-input"
                  placeholder="e.g. Ram Bahadur Thapa"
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

            {/* Email (Read only) */}
            <div className="form-group" style={{ marginBottom: '1.25rem' }}>
              <label className="form-label" style={{ fontWeight: 600 }}>
                Email Address
              </label>
              <input
                type="email"
                className="form-input"
                value={user?.email || ''}
                disabled
                style={{ backgroundColor: '#f1f5f9', cursor: 'not-allowed', color: '#64748b' }}
              />
              <span style={{ fontSize: '0.75rem', color: 'var(--navy-500)', marginTop: '0.25rem', display: 'block' }}>
                Verified via one-time authentication code.
              </span>
            </div>

            {/* Phone & Date of Birth */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem', marginBottom: '1.25rem' }}>
              <div className="form-group">
                <label htmlFor="phone" className="form-label" style={{ fontWeight: 600 }}>
                  Phone Number
                </label>
                <div style={{ position: 'relative' }}>
                  <Phone
                    size={18}
                    color="var(--navy-400)"
                    style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }}
                  />
                  <input
                    id="phone"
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
                <label htmlFor="dob" className="form-label" style={{ fontWeight: 600 }}>
                  Date of Birth
                </label>
                <div style={{ position: 'relative' }}>
                  <Calendar
                    size={18}
                    color="var(--navy-400)"
                    style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }}
                  />
                  <input
                    id="dob"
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
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem', marginBottom: '1.25rem' }}>
              <div className="form-group">
                <label htmlFor="gender" className="form-label" style={{ fontWeight: 600 }}>
                  Gender
                </label>
                <select
                  id="gender"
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
                <label htmlFor="city" className="form-label" style={{ fontWeight: 600 }}>
                  City / Location <span style={{ color: '#dc2626' }}>*</span>
                </label>
                <div style={{ position: 'relative' }}>
                  <MapPin
                    size={18}
                    color="var(--navy-400)"
                    style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }}
                  />
                  <input
                    id="city"
                    type="text"
                    className="form-input"
                    placeholder="e.g. Kathmandu, Birgunj, Kalikot"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    style={{ paddingLeft: '2.75rem' }}
                    required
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
            <div className="form-group" style={{ marginBottom: '2rem' }}>
              <label htmlFor="bio" className="form-label" style={{ fontWeight: 600 }}>
                Short Bio / Medical Notes (Optional)
              </label>
              <textarea
                id="bio"
                className="form-textarea"
                rows={3}
                placeholder="Share any background, medical history notes, or health interests..."
                value={bio}
                onChange={(e) => setBio(e.target.value)}
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary"
              style={{ width: '100%', justifyContent: 'center', padding: '0.9rem', fontSize: '1rem', fontWeight: 700 }}
            >
              {submitting ? <Loader2 size={18} className="animate-spin" /> : null}
              <span>{submitting ? 'Creating Profile...' : 'Complete Profile & Continue'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateProfilePage;

