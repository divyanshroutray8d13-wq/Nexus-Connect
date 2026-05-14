import { useState } from 'react';
import { Link } from 'react-router';
import { Mail, ArrowRight, CheckCircle } from 'lucide-react';
import PageWrapper from '../../components/layout/PageWrapper';
import GlassCard from '../../components/shared/GlassCard';
import api from '../../lib/api';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await api.auth.forgotPassword(email);
      setSent(true);
    } catch (err: any) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageWrapper showNav={false}>
      <div className="min-h-screen flex flex-col items-center justify-center px-4 py-16">
        <Link to="/" className="text-4xl font-bold text-white drop-shadow-lg mb-8">Nexus</Link>

        <GlassCard className="w-full max-w-md">
          {sent ? (
            <div className="text-center">
              <div className="w-16 h-16 bg-green-400/20 border border-green-400/30 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="text-green-300" size={32} />
              </div>
              <h2 className="text-2xl font-bold text-white mb-3">Check your inbox</h2>
              <p className="text-white/70 text-sm mb-2">We sent a password reset link to</p>
              <p className="text-white font-semibold text-sm mb-8">{email}</p>
              <p className="text-white/50 text-xs mb-6">The link expires in 1 hour. Check your spam folder if you don't see it.</p>
              <Link to="/login" className="text-white/70 hover:text-white text-sm transition-colors">← Back to sign in</Link>
            </div>
          ) : (
            <>
              <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mb-6">
                <Mail className="text-white" size={32} />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">Forgot your password?</h2>
              <p className="text-white/70 mb-8 text-sm">Enter your email and we'll send you a reset link.</p>

              {error && (
                <div className="mb-6 px-4 py-3 bg-red-500/20 border border-red-400/30 rounded-xl text-red-200 text-sm">{error}</div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-white/80 text-sm font-medium mb-2">Email address</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-white/50" size={18} />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full pl-11 pr-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-white/50 transition-colors"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-white/20 backdrop-blur-md rounded-full hover:bg-white/30 transition-all font-semibold border border-white/30 text-white flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><span>Send Reset Link</span><ArrowRight size={18} /></>}
                </button>
              </form>

              <p className="mt-6 text-center text-white/60 text-sm">
                Remember your password?{' '}
                <Link to="/login" className="text-white font-semibold hover:underline">Sign in</Link>
              </p>
            </>
          )}
        </GlassCard>
      </div>
    </PageWrapper>
  );
}
