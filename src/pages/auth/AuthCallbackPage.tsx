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

        const { data: existingProfile } = await getProfile(user.id);

        let finalProfile: UserProfile;

        if (!existingProfile) {
          // New Google user: create profile with metadata defaults.
          // Role is never set from the client; DB defaults to 'user'.
          const created = await createProfile(user.id, {
            full_name: googleName || '',
            email,
            avatar_url: googleAvatar,
            role: 'user',
          });

          if (created.success) {
            const { data: refreshed } = await getProfile(user.id);
            finalProfile = refreshed || {
              user_id: user.id,
              full_name: googleName || '',
              email,
              avatar_url: googleAvatar,
              role: 'user',
            };
          } else {
            finalProfile = {
              user_id: user.id,
              full_name: googleName || '',
              email,
              avatar_url: googleAvatar,
              role: 'user',
            };
          }
        } else {
          finalProfile = existingProfile;
        }

        if (!isMounted) return;

        // Supabase Auth already holds the real session. Update UI state only.
        setSessionProfile(finalProfile);

        if (finalProfile.role === 'admin') {
          navigate('/admin');
        } else if (!finalProfile.phone || !finalProfile.city) {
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
    <div className="auth-callback">
      <LoadingSpinner message={statusMessage} />
    </div>
  );
};

export default AuthCallbackPage;
