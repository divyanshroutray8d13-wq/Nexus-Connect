import { useState } from 'react';
import { Mail, Clock, MapPin, Send, CheckCircle } from 'lucide-react';
import PageWrapper from '../../components/layout/PageWrapper';
import GlassCard from '../../components/shared/GlassCard';
import Footer from '../../components/layout/Footer';
import api from '../../lib/api';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const channels = [
    { type: 'Support', email: 'support@nexus.app', responseTime: '24–48 hours', icon: Mail },
    { type: 'Press', email: 'press@nexus.app', responseTime: '24 hours', icon: Mail },
    { type: 'Legal', email: 'legal@nexus.app', responseTime: '2–3 business days', icon: Mail },
    { type: 'Security', email: 'security@nexus.app', responseTime: '24 hours', icon: Mail },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await api.pages.sendContact(form);
      setSent(true);
    } catch (err: any) {
      setError(err.message || 'Failed to send message. Please try email directly.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageWrapper>
      <div className="pt-28 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">

          <div className="text-center mb-14">
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-4">Contact Us</h1>
            <p className="text-xl text-white/80">We'd love to hear from you. Get in touch with our team.</p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Contact Form */}
            <GlassCard padding="p-8">
              {sent ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-green-400/20 border border-green-400/30 rounded-2xl flex items-center justify-center mx-auto mb-5">
                    <CheckCircle className="text-green-300" size={32} />
                  </div>
                  <h3 className="text-white text-xl font-bold mb-2">Message Sent!</h3>
                  <p className="text-white/70 text-sm">We'll get back to you within 24–48 hours.</p>
                </div>
              ) : (
                <>
                  <h2 className="text-xl font-bold text-white mb-6">Send a Message</h2>
                  {error && <div className="mb-4 px-4 py-3 bg-red-500/20 border border-red-400/30 rounded-xl text-red-200 text-sm">{error}</div>}
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-white/80 text-sm font-medium mb-2">Name</label>
                        <input
                          type="text"
                          required
                          value={form.name}
                          onChange={e => setForm({ ...form, name: e.target.value })}
                          placeholder="Your name"
                          className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-white/50 transition-colors text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-white/80 text-sm font-medium mb-2">Email</label>
                        <input
                          type="email"
                          required
                          value={form.email}
                          onChange={e => setForm({ ...form, email: e.target.value })}
                          placeholder="you@example.com"
                          className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-white/50 transition-colors text-sm"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-white/80 text-sm font-medium mb-2">Subject</label>
                      <input
                        type="text"
                        required
                        value={form.subject}
                        onChange={e => setForm({ ...form, subject: e.target.value })}
                        placeholder="How can we help?"
                        className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-white/50 transition-colors text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-white/80 text-sm font-medium mb-2">Message</label>
                      <textarea
                        required
                        rows={5}
                        value={form.message}
                        onChange={e => setForm({ ...form, message: e.target.value })}
                        placeholder="Tell us more about your inquiry..."
                        className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-white/50 transition-colors resize-none text-sm"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full py-3 bg-white/20 backdrop-blur-md rounded-full hover:bg-white/30 transition-all font-semibold border border-white/30 text-white flex items-center justify-center gap-2 disabled:opacity-60"
                    >
                      {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Send size={16} /> Send Message</>}
                    </button>
                  </form>
                </>
              )}
            </GlassCard>

            {/* Contact Channels */}
            <div className="space-y-4">
              <div className="flex items-center gap-3 mb-2">
                <Clock className="text-white/60" size={16} />
                <p className="text-white/60 text-sm">Monday–Friday, 9am–6pm PT</p>
              </div>
              <div className="flex items-center gap-3 mb-6">
                <MapPin className="text-white/60" size={16} />
                <p className="text-white/60 text-sm">San Francisco, CA</p>
              </div>

              {channels.map(({ type, email, responseTime, icon: Icon }) => (
                <GlassCard key={type} padding="p-5" className="hover:bg-white/15 transition-all">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
                      <Icon className="text-white" size={18} />
                    </div>
                    <div>
                      <h3 className="text-white font-medium">{type}</h3>
                      <a href={`mailto:${email}`} className="text-white/70 hover:text-white text-sm transition-colors">{email}</a>
                      <p className="text-white/40 text-xs mt-1">Response time: {responseTime}</p>
                    </div>
                  </div>
                </GlassCard>
              ))}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </PageWrapper>
  );
}
