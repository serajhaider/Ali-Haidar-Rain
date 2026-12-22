import { supabase, isSupabaseConfigured } from '../lib/supabase';

export interface UserProfile {
  id?: string;
  user_id: string;
  full_name: string;
  email: string;
  phone?: string | null;
  date_of_birth?: string | null;
  gender?: string | null;
  city?: string | null;
  bio?: string | null;
  avatar_url?: string | null;
  role: 'admin' | 'user';
  created_at?: string;
  updated_at?: string;
}

const AUTH_NOT_CONFIGURED =
  'Authentication service is not configured. Please contact the site administrator.';

const requireSupabase = () => {
  if (!isSupabaseConfigured()) {
    throw new Error(AUTH_NOT_CONFIGURED);
  }
};

const normalizeEmail = (email: string) => email.trim().toLowerCase();

const mapAuthError = (message?: string): string => {
  const raw = (message || '').trim();
  const lower = raw.toLowerCase();
  if (lower.includes('rate limit') || lower.includes('security purposes') || lower.includes('too many')) {
    return 'Too many verification requests. Please wait a few minutes before requesting a new code.';
  }
  if (lower.includes('expired') || lower.includes('invalid')) {
    return 'This verification code is invalid or has expired. Please request a new code.';
  }
  return raw || 'Verification failed. Please try again.';
};

/**
 * Check whether an email is already registered in profiles.
 * Uses the server-side `check-email` Edge Function (service role) because
 * profiles is protected by RLS and cannot be queried by anonymous clients.
 * Returns false on transient failure so login can still proceed; the real
 * new/returning decision is made after Supabase verifies the OTP.
 */
export const checkEmailExists = async (email: string): Promise<boolean> => {
  const normalizedEmail = normalizeEmail(email);
  if (!normalizedEmail || !isSupabaseConfigured()) return false;

  try {
    const { data, error } = await supabase.functions.invoke('check-email', {
      body: { email: normalizedEmail },
    });
    if (error) {
      console.warn('check-email function unavailable:', error.message || error);
      return false;
    }
    return Boolean((data as { exists?: boolean } | null)?.exists);
  } catch (err) {
    console.warn('check-email function exception:', err);
    return false;
  }
};

/**
 * Send a native Supabase email OTP (6-digit token / magic link).
 * Supabase Auth stores the code server-side, enforces its own rate limits,
 * and never exposes the OTP through an application table or the client bundle.
 * Configure the Supabase Auth email template to include {{ .Token }} so the
 * email shows the 6-digit code accepted by the OTP page.
 */
export const sendOtp = async (email: string): Promise<{ success: boolean; error?: string }> => {
  try {
    requireSupabase();
    const normalizedEmail = normalizeEmail(email);
    if (!normalizedEmail) {
      return { success: false, error: 'Please enter a valid email address.' };
    }

    const { error } = await supabase.auth.signInWithOtp({
      email: normalizedEmail,
      options: {
        shouldCreateUser: true,
      },
    });

    if (error) {
      return { success: false, error: mapAuthError(error.message) };
    }

    return { success: true };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to send verification code. Please check your network.';
    return { success: false, error: message };
  }
};

/**
 * Verify the Supabase email OTP. On success Supabase creates a real session
 * (JWT + refresh token) which satisfies RLS for profile reads/writes.
 */
export const verifyOtp = async (
  email: string,
  code: string
): Promise<{
  success: boolean;
  error?: string;
  isNewUser?: boolean;
  profile?: UserProfile;
}> => {
  try {
    requireSupabase();
    const normalizedEmail = normalizeEmail(email);
    const token = code.trim();

    if (!normalizedEmail || !token) {
      return { success: false, error: 'Please enter all 6 digits of your verification code.' };
    }

    const { data, error } = await supabase.auth.verifyOtp({
      email: normalizedEmail,
      token,
      type: 'email',
    });

    if (error || !data.session || !data.user) {
      return { success: false, error: mapAuthError(error?.message) };
    }

    const authUser = data.user;
    const { data: existing } = await getProfile(authUser.id);
    let profile = existing;
    let isNewUser = false;

    if (!profile) {
      isNewUser = true;
      const fullName =
        (authUser.user_metadata?.full_name as string | undefined) ||
        (authUser.user_metadata?.name as string | undefined) ||
        '';
      await createProfile(authUser.id, {
        full_name: fullName,
        email: authUser.email || normalizedEmail,
        role: 'user',
      });
      const refetched = await getProfile(authUser.id);
      profile = refetched.data;
    } else {
      isNewUser = !profile.full_name && !profile.phone && !profile.city;
    }

    if (!profile) {
      profile = {
        user_id: authUser.id,
        full_name: '',
        email: authUser.email || normalizedEmail,
        role: 'user',
      };
    }

    return { success: true, isNewUser, profile };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Verification failed. Please try again.';
    return { success: false, error: message };
  }
};

/**
 * Initiate Google OAuth sign-in flow through Supabase Auth.
 */
export const signInWithGoogle = async (): Promise<void> => {
  requireSupabase();
  const redirectUri = `${window.location.origin}/auth/callback`;
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: redirectUri,
      queryParams: {
        access_type: 'offline',
        prompt: 'consent',
      },
    },
  });

  if (error) {
    throw error;
  }
};

/**
 * Sign out the current Supabase session. No custom auth cookies are used.
 */
export const signOut = async (): Promise<void> => {
  try {
    await supabase.auth.signOut();
  } catch {
    // Ignore sign-out network errors; AuthContext clears local UI state.
  }
};

/**
 * Client-side profile field validation.
 */
export const validateProfileData = (
  data: Partial<UserProfile>
): { valid: boolean; errors: Record<string, string> } => {
  const errors: Record<string, string> = {};

  if (data.full_name !== undefined) {
    if (!data.full_name.trim()) {
      errors.full_name = 'Full name is required.';
    } else if (data.full_name.trim().length < 2) {
      errors.full_name = 'Full name must be at least 2 characters.';
    }
  }

  if (data.phone !== undefined && data.phone !== null && data.phone.trim() !== '') {
    if (!/^[0-9+() -]{7,20}$/.test(data.phone.trim())) {
      errors.phone = 'Please provide a valid phone number (e.g., +977 98XXXXXXXX).';
    }
  }

  if (data.date_of_birth !== undefined && data.date_of_birth !== null && data.date_of_birth.trim() !== '') {
    const dob = new Date(data.date_of_birth);
    if (isNaN(dob.getTime())) {
      errors.date_of_birth = 'Invalid date format.';
    } else if (dob > new Date()) {
      errors.date_of_birth = 'Date of birth cannot be in the future.';
    }
  }

  if (data.gender !== undefined && data.gender !== null && data.gender.trim() !== '') {
    const validGenders = ['Male', 'Female', 'Other', 'Prefer not to say'];
    if (!validGenders.includes(data.gender)) {
      errors.gender = 'Please select a valid gender option.';
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
};

const getCurrentUser = async () => {
  requireSupabase();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    throw new Error('You must be signed in to manage your profile.');
  }
  return data.user;
};

const buildSafeProfileFields = (data: Partial<UserProfile>) => {
  const fields: Record<string, string | null> = {};
  const textFields = ['full_name', 'phone', 'gender', 'city', 'bio', 'avatar_url', 'date_of_birth'] as const;

  for (const key of textFields) {
    if (data[key] === undefined) continue;
    const raw = data[key];
    if (raw === null) {
      fields[key] = null;
      continue;
    }
    const trimmed = typeof raw === 'string' ? raw.trim() : String(raw);
    fields[key] = trimmed === '' ? (key === 'full_name' ? '' : null) : trimmed;
  }
  return fields;
};

/**
 * Create (or fill in) the signed-in user's own profile.
 * The payload is explicitly whitelisted: role, user_id, and email are never
 * accepted from caller data. handle_new_user normally creates the row first.
 */
export const createProfile = async (
  userId: string,
  data: Partial<UserProfile>
): Promise<{ success: boolean; error?: string; errors?: Record<string, string> }> => {
  try {
    const authUser = await getCurrentUser();
    if (authUser.id !== userId) {
      return { success: false, error: 'You can only create your own profile.' };
    }

    const validation = validateProfileData(data);
    if (!validation.valid) {
      return { success: false, errors: validation.errors };
    }

    const safeFields = buildSafeProfileFields(data);
    const payload: Record<string, string | null> = {
      user_id: authUser.id,
      email: (authUser.email || data.email || '').trim().toLowerCase(),
      full_name: (safeFields.full_name as string) ?? '',
      phone: (safeFields.phone as string | null) ?? null,
      date_of_birth: (safeFields.date_of_birth as string | null) ?? null,
      gender: (safeFields.gender as string | null) ?? null,
      city: (safeFields.city as string | null) ?? null,
      bio: (safeFields.bio as string | null) ?? null,
      avatar_url: (safeFields.avatar_url as string | null) ?? null,
    };

    const { error } = await supabase.from('profiles').upsert([payload], {
      onConflict: 'user_id',
      ignoreDuplicates: true,
    });

    if (error) {
      console.error('Supabase profile creation error:', error);
      return { success: false, error: error.message || 'Failed to create profile.' };
    }

    return { success: true };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to create profile.';
    return { success: false, error: message };
  }
};

/**
 * Get the current user's profile. RLS limits this to the user's own row and
 * administrators.
 */
export const getProfile = async (
  userId: string
): Promise<{ data?: UserProfile; error?: string }> => {
  try {
    if (!isSupabaseConfigured()) {
      return { error: AUTH_NOT_CONFIGURED };
    }

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) {
      return { error: error.message };
    }
    if (!data) {
      return { error: 'Profile not found' };
    }
    return { data: data as UserProfile };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to fetch profile';
    return { error: message };
  }
};

/**
 * Update the signed-in user's profile. Only whitelisted profile fields are sent
 * to Postgres; role/email/user_id/timestamps can never be changed through this
 * function. The database trigger additionally blocks role changes.
 */
export const updateProfile = async (
  userId: string,
  data: Partial<UserProfile>
): Promise<{ success: boolean; error?: string; errors?: Record<string, string> }> => {
  try {
    const authUser = await getCurrentUser();
    if (authUser.id !== userId) {
      return { success: false, error: 'You can only update your own profile.' };
    }

    const validation = validateProfileData(data);
    if (!validation.valid) {
      return { success: false, errors: validation.errors };
    }

    const updatePayload = buildSafeProfileFields(data);
    if (Object.keys(updatePayload).length === 0) {
      return { success: true };
    }

    const { error } = await supabase
      .from('profiles')
      .update(updatePayload)
      .eq('user_id', authUser.id);

    if (error) {
      console.error('Supabase updateProfile error:', error);
      return { success: false, error: error.message || 'Failed to update profile.' };
    }

    return { success: true };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to update profile.';
    return { success: false, error: message };
  }
};

/**
 * Upload a profile photo to the Supabase storage bucket 'avatars'.
 * Falls back to an inline data URL only if storage is unavailable.
 */
export const uploadAvatar = async (
  userId: string,
  file: File
): Promise<{ success: boolean; url?: string; error?: string }> => {
  try {
    if (!file.type.startsWith('image/')) {
      return { success: false, error: 'Please upload an image file (PNG, JPG, WebP).' };
    }
    if (file.size > 4 * 1024 * 1024) {
      return { success: false, error: 'Image size must be less than 4MB.' };
    }

    if (isSupabaseConfigured()) {
      try {
        const { data: authData } = await supabase.auth.getUser();
        if (!authData.user || authData.user.id !== userId) {
          return { success: false, error: 'You can only upload an avatar for your own account.' };
        }

        const fileExt = file.name.split('.').pop();
        const filePath = `${userId}/avatar-${Date.now()}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from('avatars')
          .upload(filePath, file, { upsert: true });

        if (!uploadError) {
          const { data } = supabase.storage.from('avatars').getPublicUrl(filePath);
          if (data?.publicUrl) {
            return { success: true, url: data.publicUrl };
          }
        }
      } catch (err) {
        console.warn('Supabase storage upload error, falling back to data URL:', err);
      }
    }

    // High quality data URL fallback so photo upload works without needing storage bucket configuration
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        resolve({ success: true, url: reader.result as string });
      };
      reader.onerror = () => {
        resolve({ success: false, error: 'Failed to read image file.' });
      };
      reader.readAsDataURL(file);
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to upload image.';
    return { success: false, error: message };
  }
};
