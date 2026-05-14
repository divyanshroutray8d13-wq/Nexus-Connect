import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { Lock, Eye, EyeOff, ArrowRight, CheckCircle } from 'lucide-react';
import PageWrapper from '../../components/layout/PageWrapper';
import GlassCard from '../../components/shared/GlassCard';
import api from '../../lib/api';

const rules = [
  { label: 'At least 8 characters', test: (p: string) => p.length >= 8 },
  { label: 'One uppercase letter', test: (p: string) => /[A-Z]/.test(p) },
  { label: 'One number', test: (p: string) => /[0-9]/.test(p) },
];

export default function ResetPassword() {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token') || '';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) { setError('Passwords do not match'); return; }
    setLoading(true);
    setError('');
    try {
      await api.auth.resetPassword({ token, password });
      setDone(true);
      setTimeout(() => navigate('/login'), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to reset password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageWrapper showNav={false}>
      <div className="min-h-screen flex flex-col items-center justify-center px-4 py-16">
        <Link to="/" className="text-4xl font-bold text-white drop-shadow-lg mb-8">Nexus</Link>

        <GlassCard className="w-full max-w-md">
          {done ? (
            <div className="text-center">
              <div className="w-16 h-16 bg-green-400/20 border border-green-400/30 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="text-green-300" size={32} />
              </div>
              <h2 className="text-2xl font-bold text-white mb-3">Password reset!</h2>
              <p className="text-white/70 text-sm mb-6">Your password has been updated. Redirecting to sign in...</p>
              <Link to="/login" className="text-white font-semibold hover:underline text-sm">Go to Sign In →</Link>
            </div>
          ) : (
            <>
              <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mb-6">
                <Lock className="text-white" size={32} />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">Set new password</h2>
              <p className="text-white/70 mb-8 text-sm">Choose a strong password for your account.</p>

              {error && <div className="mb-6 px-4 py-3 bg-red-500/20 border border-red-400/30 rounded-xl text-red-200 text-sm">{error}</div>}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-white/80 text-sm font-medium mb-2">New Password</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-white/50" size={18} />
                    <input
                      type={showPass ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      className="w-full pl-11 pr-12 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-white/50 transition-colors"
                    />
                    <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/50">
                      {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  {password && (
                    <div className="mt-3 space-y-1.5">
                      {rules.map(({ label, test }) => (
                        <div key={label} className={`flex items-center gap-2 text-xs ${test(password) ? 'text-green-300' : 'text-white/40'}`}>
                          <CheckCircle size={13} className={test(password) ? 'opacity-100' : 'opacity-30'} />
                          {label}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-white/80 text-sm font-medium mb-2">Confirm Password</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-white/50" size={18} />
                    <input
                      type={showPass ? 'text' : 'password'}
                      required
                      value={confirm}
                      onChange={e => setConfirm(e.target.value)}
                      className={`w-full pl-11 pr-4 py-3 bg-white/10 border rounded-xl text-white placeholder-white/40 focus:outline-none transition-colors ${confirm && confirm !== password ? 'border-red-400/60' : 'border-white/20 focus:border-white/50'}`}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading || !rules.every(r => r.test(password))}
                  className="w-full py-3 bg-white/20 backdrop-blur-md rounded-full hover:bg-white/30 transition-all font-semibold border border-white/30 text-white flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><span>Reset Password</span><ArrowRight size={18} /></>}
                </button>
              </form>
            </>
          )}
        </GlassCard>
      </div>
    </PageWrapper>
  );
}
