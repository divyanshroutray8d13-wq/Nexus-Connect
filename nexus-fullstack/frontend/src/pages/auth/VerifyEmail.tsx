import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router';
import { Mail, ArrowRight, RefreshCw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import PageWrapper from '../../components/layout/PageWrapper';
import GlassCard from '../../components/shared/GlassCard';
import api from '../../lib/api';

export default function VerifyEmail() {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState('');
  const [countdown, setCountdown] = useState(60);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const { verifyEmail, verifyLoginOtp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const email = location.state?.email || '';
  const purpose = location.state?.purpose || 'verify_email';
  const isLoginOtp = purpose === 'login';

  useEffect(() => {
    if (!email) navigate('/login');
    inputRefs.current[0]?.focus();
  }, []);

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  const handleChange = (idx: number, val: string) => {
    if (!/^\d*$/.test(val)) return;
    const next = [...otp];
    next[idx] = val.slice(-1);
    setOtp(next);
    if (val && idx < 5) inputRefs.current[idx + 1]?.focus();
    if (next.every(d => d !== '') && next.join('').length === 6) {
      handleVerify(next.join(''));
    }
  };

  const handleKeyDown = (idx: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[idx] && idx > 0) {
      inputRefs.current[idx - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pasted.length === 6) {
      setOtp(pasted.split(''));
      handleVerify(pasted);
    }
  };

  const handleVerify = async (code: string) => {
    setLoading(true);
    setError('');
    try {
      if (isLoginOtp) {
        await verifyLoginOtp({ email, otp: code });
      } else {
        await verifyEmail({ email, otp: code });
      }
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Invalid OTP. Please try again.');
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    setError('');
    try {
      await api.auth.resendOtp({ email, purpose });
      setCountdown(60);
    } catch (err: any) {
      setError(err.message || 'Failed to resend OTP');
    } finally {
      setResending(false);
    }
  };

  return (
    <PageWrapper showNav={false}>
      <div className="min-h-screen flex flex-col items-center justify-center px-4 py-16">
        <Link to="/" className="text-4xl font-bold text-white drop-shadow-lg mb-8">Nexus</Link>

        <GlassCard className="w-full max-w-md text-center">
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Mail className="text-white" size={32} />
          </div>

          <h2 className="text-2xl font-bold text-white mb-2">
            {isLoginOtp ? 'Two-Factor Verification' : 'Verify your email'}
          </h2>
          <p className="text-white/70 mb-2 text-sm">
            We sent a 6-digit code to
          </p>
          <p className="text-white font-semibold mb-8 text-sm">{email}</p>

          {error && (
            <div className="mb-6 px-4 py-3 bg-red-500/20 border border-red-400/30 rounded-xl text-red-200 text-sm">
              {error}
            </div>
          )}

          {/* OTP Input Boxes */}
          <div className="flex gap-3 justify-center mb-8" onPaste={handlePaste}>
            {otp.map((digit, idx) => (
              <input
                key={idx}
                ref={el => { inputRefs.current[idx] = el; }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={e => handleChange(idx, e.target.value)}
                onKeyDown={e => handleKeyDown(idx, e)}
                className={`w-12 h-14 text-center text-2xl font-bold bg-white/10 border-2 rounded-xl text-white focus:outline-none transition-all ${
                  digit ? 'border-white/60 bg-white/20' : 'border-white/20'
                } focus:border-white/60`}
              />
            ))}
          </div>

          <button
            onClick={() => handleVerify(otp.join(''))}
            disabled={loading || otp.some(d => !d)}
            className="w-full py-3 bg-white/20 backdrop-blur-md rounded-full hover:bg-white/30 transition-all font-semibold border border-white/30 text-white flex items-center justify-center gap-2 disabled:opacity-60 mb-6"
          >
            {loading
              ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              : <><span>Verify Code</span><ArrowRight size={18} /></>}
          </button>

          <div className="text-center">
            {countdown > 0 ? (
              <p className="text-white/50 text-sm">Resend code in <span className="text-white font-semibold">{countdown}s</span></p>
            ) : (
              <button
                onClick={handleResend}
                disabled={resending}
                className="text-white/70 hover:text-white text-sm flex items-center gap-2 mx-auto transition-colors"
              >
                <RefreshCw size={14} className={resending ? 'animate-spin' : ''} />
                {resending ? 'Sending...' : 'Resend verification code'}
              </button>
            )}
          </div>

          <p className="mt-6 text-white/50 text-xs">
            Wrong email?{' '}
            <Link to="/register" className="text-white hover:underline">Go back</Link>
          </p>
        </GlassCard>
      </div>
    </PageWrapper>
  );
}
