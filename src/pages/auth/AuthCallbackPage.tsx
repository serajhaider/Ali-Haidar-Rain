import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { getProfile, createProfile, UserProfile } from '../../services/authService';
import { useAuth } from '../../hooks/useAuth';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export const AuthCallbackPage: React.FC = () => {
  const navigate = useNavigate();
  const { setSessionProfile } = useAuth();
  const [statusMessage, setStatusMessage] = useState('Finalizing Google sign-in...');

  useEffect(() => {
    let isMounted = true;

    const handleOAuthCallback = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();

        if (error || !session?.user) {
          console.error('OAuth callback error:', error);
          if (isMounted) {
            navigate('/auth/login?error=oauth_failed');
          }
          return;
        }

        const user = session.user;
        const email = user.email?.trim().toLowerCase() || '';
        const googleMeta = user.user_metadata || {};

        const googleName =
          googleMeta.full_name ||
          googleMeta.name ||
          (googleMeta.given_name ? `${googleMeta.given_name} ${googleMeta.family_name || ''}`.trim() : '');
        const googleAvatar = googleMeta.avatar_url || googleMeta.picture || null;

        setStatusMessage('Syncing user profile...');

        // Check if profile exists
        const { data: existingProfile } = await getProfile(user.id);

        let finalProfile: UserProfile;

        if (!existingProfile) {
          // New Google user: auto-create profile pre-filled from Google
          finalProfile = {
            user_id: user.id,
            full_name: googleName || '',
            email,
            avatar_url: googleAvatar,
            phone: '',
            date_of_birth: '',
            gender: '',
            city: '',
            bio: '',
            role: email === 'alihaidarrain98@gmail.com' ? 'admin' : 'user',
          };

          await createProfile(user.id, finalProfile);
        } else {
          // Returning user: pre-fill avatar or name if missing
          finalProfile = {
            ...existingProfile,
            avatar_url: existingProfile.avatar_url || googleAvatar,
            full_name: existingProfile.full_name || googleName || '',
          };
        }

        // Set session profile
        setSessionProfile(finalProfile);

        // Store cookie tokens
        if (typeof document !== 'undefined') {
          const isHttps = window.location.protocol === 'https:';
          document.cookie = `sb_auth_token=${session.access_token}; path=/; max-age=604800; SameSite=Lax${isHttps ? '; Secure' : ''}`;
          document.cookie = `sb_auth_user=${encodeURIComponent(JSON.stringify(finalProfile))}; path=/; max-age=604800; SameSite=Lax${isHttps ? '; Secure' : ''}`;
        }

        // Redirect based on role or profile completeness
        if (finalProfile.role === 'admin' || email === 'alihaidarrain98@gmail.com') {
          navigate('/admin');
        } else if (!finalProfile.phone || !finalProfile.city) {
          // Profile incomplete -> profile editing
          navigate('/profile?new=true');
        } else {
          navigate('/profile');
        }
      } catch (err) {
        console.error('Error during OAuth callback:', err);
        if (isMounted) {
          navigate('/auth/login?error=oauth_error');
        }
      }
    };

    handleOAuthCallback();

    return () => {
      isMounted = false;
    };
  }, [navigate, setSessionProfile]);

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#0f172a',
      }}
    >
      <LoadingSpinner message={statusMessage} />
    </div>
  );
};

export default AuthCallbackPage;

