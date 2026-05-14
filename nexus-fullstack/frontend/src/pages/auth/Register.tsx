import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { Mail, Lock, Eye, EyeOff, User, ArrowRight, Github, CheckCircle, Building2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import PageWrapper from '../../components/layout/PageWrapper';
import GlassCard from '../../components/shared/GlassCard';

const passwordRules = [
  { label: 'At least 8 characters', test: (p: string) => p.length >= 8 },
  { label: 'One uppercase letter', test: (p: string) => /[A-Z]/.test(p) },
  { label: 'One number', test: (p: string) => /[0-9]/.test(p) },
];

export default function Register() {
  const [searchParams] = useSearchParams();
  const isRecruiter = searchParams.get('role') === 'recruiter';
  const [form, setForm] = useState({ fullName: '', email: '', password: '', companyName: '', companySize: '', jobTitle: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await register({ ...form, role: isRecruiter ? 'recruiter' : 'user' });
      navigate('/verify-email', { state: { email: form.email, purpose: 'verify_email' } });
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full pl-11 pr-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-white/50 transition-colors";

  return (
    <PageWrapper showNav={false}>
      <div className="min-h-screen flex flex-col items-center justify-center px-4 py-16">
        <Link to="/" className="text-4xl font-bold text-white drop-shadow-lg mb-2">Nexus</Link>

        <div className={`flex items-center gap-2 px-4 py-1.5 rounded-full border mb-8 text-sm font-medium ${isRecruiter ? 'bg-purple-400/20 border-purple-400/30 text-purple-200' : 'bg-blue-400/20 border-blue-400/30 text-blue-200'}`}>
          {isRecruiter ? <Building2 size={14} /> : <User size={14} />}
          {isRecruiter ? 'Recruiter Account' : 'Job Seeker Account'}
        </div>

        <GlassCard className="w-full max-w-md">
          <h2 className="text-2xl font-bold text-white mb-2">Create your account</h2>
          <p className="text-white/70 mb-8 text-sm">
            {isRecruiter ? 'Start finding top talent on Nexus' : 'Join millions of professionals on Nexus'}
          </p>

          {error && <div className="mb-6 px-4 py-3 bg-red-500/20 border border-red-400/30 rounded-xl text-red-200 text-sm flex items-center justify-between gap-3">{error}{error.includes("already") && <Link to="/login" className="text-white underline text-xs whitespace-nowrap">Sign in →</Link>}</div>}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-white/80 text-sm font-medium mb-2">Full Name</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-white/50" size={18} />
                <input type="text" required value={form.fullName} onChange={e => setForm({ ...form, fullName: e.target.value })} placeholder="Jane Doe" className={inputClass} />
              </div>
            </div>

            {isRecruiter && (
              <>
                <div>
                  <label className="block text-white/80 text-sm font-medium mb-2">Company Name</label>
                  <div className="relative">
                    <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 text-white/50" size={18} />
                    <input type="text" required value={form.companyName} onChange={e => setForm({ ...form, companyName: e.target.value })} placeholder="Acme Corp" className={inputClass} />
                  </div>
                </div>
                <div>
                  <label className="block text-white/80 text-sm font-medium mb-2">Your Job Title</label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-white/50" size={18} />
                    <input type="text" required value={form.jobTitle} onChange={e => setForm({ ...form, jobTitle: e.target.value })} placeholder="HR Manager, Talent Acquisition..." className={inputClass} />
                  </div>
                </div>
                <div>
                  <label className="block text-white/80 text-sm font-medium mb-2">Company Size</label>
                  <select value={form.companySize} onChange={e => setForm({ ...form, companySize: e.target.value })} className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:border-white/50 transition-colors">
                    <option value="" className="bg-gray-900">Select company size</option>
                    <option value="1-10" className="bg-gray-900">1–10 employees</option>
                    <option value="11-50" className="bg-gray-900">11–50 employees</option>
                    <option value="51-200" className="bg-gray-900">51–200 employees</option>
                    <option value="201-1000" className="bg-gray-900">201–1,000 employees</option>
                    <option value="1000+" className="bg-gray-900">1,000+ employees</option>
                  </select>
                </div>
              </>
            )}

            <div>
              <label className="block text-white/80 text-sm font-medium mb-2">{isRecruiter ? 'Work Email' : 'Email'}</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-white/50" size={18} />
                <input type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" className={inputClass} />
              </div>
            </div>

            <div>
              <label className="block text-white/80 text-sm font-medium mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-white/50" size={18} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  placeholder="Create a strong password"
                  className="w-full pl-11 pr-12 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-white/50 transition-colors"
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/50 hover:text-white/80">
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {form.password && (
                <div className="mt-3 space-y-1.5">
                  {passwordRules.map(({ label, test }) => (
                    <div key={label} className={`flex items-center gap-2 text-xs transition-colors ${test(form.password) ? 'text-green-300' : 'text-white/40'}`}>
                      <CheckCircle size={13} className={test(form.password) ? 'opacity-100' : 'opacity-30'} />
                      {label}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={loading || !passwordRules.every(r => r.test(form.password))}
              className="w-full py-3 bg-white/20 backdrop-blur-md rounded-full hover:bg-white/30 transition-all font-semibold border border-white/30 text-white flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {loading
                ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                : <><span>{isRecruiter ? 'Create Recruiter Account' : 'Create Account'}</span><ArrowRight size={18} /></>}
            </button>
          </form>

          {!isRecruiter && (
            <>
              <div className="flex items-center gap-3 my-6">
                <div className="flex-1 h-px bg-white/20" />
                <span className="text-white/50 text-sm">or sign up with</span>
                <div className="flex-1 h-px bg-white/20" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <a href={`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/auth/google`} className="flex items-center justify-center gap-2 py-3 bg-white/10 border border-white/20 rounded-xl hover:bg-white/20 transition-all text-white text-sm font-medium">
                  <svg className="w-5 h-5" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                  Google
                </a>
                <a href={`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/auth/github`} className="flex items-center justify-center gap-2 py-3 bg-white/10 border border-white/20 rounded-xl hover:bg-white/20 transition-all text-white text-sm font-medium">
                  <Github size={20} /> GitHub
                </a>
              </div>
            </>
          )}

          <p className="mt-6 text-center text-white/60 text-sm">
            Already have an account?{' '}
            <Link to="/login" className="text-white font-semibold hover:underline">Sign in</Link>
          </p>
          <p className="mt-2 text-center">
            <Link to="/join" className="text-white/40 hover:text-white/70 text-xs underline">← Change account type</Link>
          </p>
        </GlassCard>
      </div>
    </PageWrapper>
  );
}
