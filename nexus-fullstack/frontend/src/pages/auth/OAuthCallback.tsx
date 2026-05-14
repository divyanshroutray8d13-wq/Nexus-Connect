import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { useAuth } from '../../context/AuthContext';
import api from '../../lib/api';
import PageWrapper from '../../components/layout/PageWrapper';

export default function OAuthCallback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { fetchMe } = useAuth();

  useEffect(() => {
    const accessToken = searchParams.get('accessToken');
    const refreshToken = searchParams.get('refreshToken');
    const error = searchParams.get('error');

    if (error) {
      navigate('/login?error=oauth_failed');
      return;
    }

    if (accessToken) {
      api.setTokens(accessToken, refreshToken || '');
      fetchMe().then(() => navigate('/dashboard'));
    } else {
      navigate('/login');
    }
  }, []);

  return (
    <PageWrapper showNav={false}>
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-white/30 border-t-white rounded-full animate-spin mx-auto mb-4" />
          <p className="text-white/80 text-lg font-medium">Signing you in...</p>
        </div>
      </div>
    </PageWrapper>
  );
}
