import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  Phone,
  Calendar,
  MapPin,
  Camera,
  AlertCircle,
  Loader2,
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
    <main className="profile-page">
      <div className="container profile-create-container">
        {/* Header card */}
        <div className="card profile-create-card">
          <div className="profile-create-head">
            <div className="profile-create-mark">
              <User size={30} />
            </div>
            <h1>Create Your Profile</h1>
            <p>
              Welcome! Please complete your details to personalize your healthcare consultation account.
            </p>
          </div>

          {serverError && (
            <div className="alert alert-error profile-alert">
              <AlertCircle size={18} />
              <span>{serverError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            {/* Profile Photo Upload */}
            <div className="profile-photo-block">
              <div className="profile-avatar profile-avatar--create">
                {avatarPreview ? (
                  <img src={avatarPreview} alt="Profile Preview" />
                ) : (
                  <User size={46} />
                )}
              </div>

              <label htmlFor="avatar_upload" className="btn btn-secondary btn-sm profile-photo-btn">
                <Camera size={15} />
                <span>Upload Photo</span>
              </label>
              <input
                id="avatar_upload"
                type="file"
                accept="image/*"
                onChange={handlePhotoSelect}
                className="sr-only"
              />
              {errors.avatar && (
                <div className="profile-error">{errors.avatar}</div>
              )}
            </div>

            {/* Full Name */}
            <div className="form-group">
              <label htmlFor="full_name" className="form-label">
                Full Name <span className="profile-required">*</span>
              </label>
              <div className="profile-input-wrap">
                <span className="profile-input-icon">
                  <User size={18} />
                </span>
                <input
                  id="full_name"
                  type="text"
                  className="form-input"
                  placeholder="e.g. Ram Bahadur Thapa"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>
              {errors.full_name && (
                <span className="form-error">{errors.full_name}</span>
              )}
            </div>

            {/* Email (Read only) */}
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                className="form-input"
                value={user?.email || ''}
                disabled
              />
              <span className="profile-readonly-hint">
                Verified via one-time authentication code.
              </span>
            </div>

            {/* Phone & Date of Birth */}
            <div className="profile-field-grid">
              <div className="form-group">
                <label htmlFor="phone" className="form-label">
                  Phone Number
                </label>
                <div className="profile-input-wrap">
                  <span className="profile-input-icon">
                    <Phone size={18} />
                  </span>
                  <input
                    id="phone"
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
                <label htmlFor="dob" className="form-label">
                  Date of Birth
                </label>
                <div className="profile-input-wrap">
                  <span className="profile-input-icon">
                    <Calendar size={18} />
                  </span>
                  <input
                    id="dob"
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
                <label htmlFor="gender" className="form-label">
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
                <label htmlFor="city" className="form-label">
                  City / Location <span className="profile-required">*</span>
                </label>
                <div className="profile-input-wrap">
                  <span className="profile-input-icon">
                    <MapPin size={18} />
                  </span>
                  <input
                    id="city"
                    type="text"
                    className="form-input"
                    placeholder="e.g. Kathmandu, Birgunj, Kalikot"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    required
                  />
                </div>
                {errors.city && (
                  <span className="form-error">{errors.city}</span>
                )}
              </div>
            </div>

            {/* Short Bio */}
            <div className="form-group">
              <label htmlFor="bio" className="form-label">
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
              className="btn btn-primary btn-lg btn-block profile-submit-btn"
            >
              {submitting ? <Loader2 size={18} className="animate-spin" /> : null}
              <span>{submitting ? 'Creating Profile...' : 'Complete Profile & Continue'}</span>
            </button>
          </form>
        </div>
      </div>
    </main>
  );
};

export default CreateProfilePage;
