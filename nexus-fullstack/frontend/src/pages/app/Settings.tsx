import { useState, useEffect } from 'react';
import { Bell, Lock, Eye, Shield, Palette, Save, Sun, Moon, Monitor, CheckCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import PageWrapper from '../../components/layout/PageWrapper';
import GlassCard from '../../components/shared/GlassCard';
import Footer from '../../components/layout/Footer';
import api from '../../lib/api';
import { usePushNotifications } from '../../hooks/usePushNotifications';

export default function Settings() {
  const { user, updateUser } = useAuth();
  const { theme, setTheme } = useTheme();
  const { permission, supported, requestPermission, isSubscribed } = usePushNotifications();
  const [settings, setSettings] = useState<any>(user?.settings || {});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [pwLoading, setPwLoading] = useState(false);
  const [pwMsg, setPwMsg] = useState('');
  const [showPwMsg, setShowPwMsg] = useState(false);

  const handleToggle = (key: string) => setSettings((prev: any) => ({ ...prev, [key]: !prev[key] }));

  const handleSave = async () => {
    setSaving(true);
    try {
      const r = await api.settings.update({ ...settings, theme });
      updateUser({ settings: { ...r.settings, theme } });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch {}
    setSaving(false);
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirm) { setPwMsg('Passwords do not match'); setShowPwMsg(true); return; }
    if (passwords.newPassword.length < 8) { setPwMsg('Password must be at least 8 characters'); setShowPwMsg(true); return; }
    setPwLoading(true);
    setPwMsg('');
    try {
      await api.users.changePassword({ currentPassword: passwords.currentPassword, newPassword: passwords.newPassword });
      setPwMsg('✓ Password changed successfully!');
      setPasswords({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err: any) {
      setPwMsg(err.message || 'Failed to change password');
    }
    setShowPwMsg(true);
    setPwLoading(false);
  };

  const ToggleSwitch = ({ checked, onChange }: { checked: boolean; onChange: () => void }) => (
    <button
      onClick={onChange}
      className={`relative w-12 h-6 rounded-full border transition-all duration-200 ${checked ? 'bg-white/40 border-white/50' : 'bg-white/10 border-white/20'}`}
    >
      <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all duration-200 ${checked ? 'left-6' : 'left-0.5'}`} />
    </button>
  );

  const themeOptions = [
    { id: 'light', label: 'Light', icon: Sun },
    { id: 'dark', label: 'Dark', icon: Moon },
    { id: 'system', label: 'System', icon: Monitor },
  ];

  return (
    <PageWrapper>
      <div className="pt-24 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto space-y-6">
          <h1 className="text-3xl font-bold text-white">Settings</h1>

          {/* Appearance */}
          <GlassCard padding="p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center"><Palette className="text-white" size={20} /></div>
              <div>
                <h2 className="text-lg font-semibold text-white">Appearance</h2>
                <p className="text-white/50 text-xs">Choose how Nexus looks for you</p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {themeOptions.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setTheme(id as any)}
                  className={`flex flex-col items-center gap-2 py-4 px-3 rounded-xl border transition-all duration-200 ${
                    theme === id
                      ? 'bg-white/30 border-white/60 text-white shadow-lg scale-105'
                      : 'bg-white/10 border-white/20 text-white/70 hover:bg-white/20 hover:scale-102'
                  }`}
                >
                  <Icon size={22} />
                  <span className="text-sm font-medium">{label}</span>
                  {theme === id && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                </button>
              ))}
            </div>
          </GlassCard>

          {/* Push Notifications */}
          <GlassCard padding="p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center"><Bell className="text-white" size={20} /></div>
              <div>
                <h2 className="text-lg font-semibold text-white">Push Notifications</h2>
                <p className="text-white/50 text-xs">Get notified even when Nexus isn't open</p>
              </div>
            </div>

            {!supported ? (
              <div className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white/50 text-sm">
                Push notifications are not supported in your browser.
              </div>
            ) : permission === 'granted' && isSubscribed ? (
              <div className="flex items-center gap-3 px-4 py-3 bg-green-400/15 border border-green-400/30 rounded-xl">
                <CheckCircle className="text-green-300 flex-shrink-0" size={18} />
                <div>
                  <p className="text-green-300 text-sm font-medium">Push notifications are active</p>
                  <p className="text-green-300/70 text-xs mt-0.5">You'll get notified for connections, messages, and more — even when Nexus is closed.</p>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-white/70 text-sm leading-relaxed">
                  Allow Nexus to send you browser notifications for new messages, connection requests, and activity — even when you're not on the site.
                </p>
                {permission === 'denied' ? (
                  <div className="px-4 py-3 bg-red-400/15 border border-red-400/30 rounded-xl text-red-300 text-sm">
                    Notifications are blocked. To enable, click the 🔒 lock icon in your browser address bar and allow notifications for this site.
                  </div>
                ) : (
                  <button
                    onClick={requestPermission}
                    className="flex items-center gap-2 px-5 py-3 bg-white/20 border border-white/30 rounded-full hover:bg-white/30 transition-all text-white font-medium text-sm"
                  >
                    <Bell size={16} /> Enable Push Notifications
                  </button>
                )}
              </div>
            )}

            <div className="mt-5 pt-5 border-t border-white/10 space-y-4">
              <p className="text-white/50 text-xs font-medium uppercase tracking-wider">Notification Preferences</p>
              {[
                { key: 'emailNotifications', label: 'Email Notifications', desc: 'Receive updates via email' },
                { key: 'connectionRequests', label: 'Connection Requests', desc: 'Notify when someone wants to connect' },
                { key: 'messageNotifications', label: 'Message Notifications', desc: 'Notify on new messages' },
                { key: 'jobAlerts', label: 'Job Alerts', desc: 'Get notified about relevant job postings' },
              ].map(({ key, label, desc }) => (
                <div key={key} className="flex items-center justify-between py-2 border-b border-white/10 last:border-0">
                  <div>
                    <p className="text-white text-sm font-medium">{label}</p>
                    <p className="text-white/50 text-xs mt-0.5">{desc}</p>
                  </div>
                  <ToggleSwitch checked={!!settings[key]} onChange={() => handleToggle(key)} />
                </div>
              ))}
            </div>
          </GlassCard>

          {/* Privacy */}
          <GlassCard padding="p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center"><Eye className="text-white" size={20} /></div>
              <h2 className="text-lg font-semibold text-white">Privacy</h2>
            </div>
            <div>
              <label className="block text-white/80 text-sm font-medium mb-2">Profile Visibility</label>
              <select
                value={settings.profileVisibility || 'public'}
                onChange={e => setSettings((prev: any) => ({ ...prev, profileVisibility: e.target.value }))}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:border-white/50 transition-colors"
              >
                <option value="public" className="bg-gray-900">🌍 Public — Anyone can see your profile</option>
                <option value="connections" className="bg-gray-900">🔗 Connections only</option>
                <option value="private" className="bg-gray-900">🔒 Private</option>
              </select>
            </div>
          </GlassCard>

          {/* Security */}
          <GlassCard padding="p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center"><Shield className="text-white" size={20} /></div>
              <h2 className="text-lg font-semibold text-white">Security</h2>
            </div>
            <div className="flex items-center justify-between py-2">
              <div>
                <p className="text-white text-sm font-medium">Two-Factor Authentication</p>
                <p className="text-white/50 text-xs mt-0.5">Require an email OTP at every login</p>
              </div>
              <ToggleSwitch checked={!!settings.twoFactorEnabled} onChange={() => handleToggle('twoFactorEnabled')} />
            </div>
          </GlassCard>

          {/* Save */}
          <button
            onClick={handleSave}
            disabled={saving}
            className="w-full py-3.5 bg-white/20 backdrop-blur-md rounded-full hover:bg-white/30 transition-all font-semibold border border-white/30 text-white flex items-center justify-center gap-2 disabled:opacity-60 text-base"
          >
            {saving
              ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              : saved
              ? <><CheckCircle size={18} /> Saved!</>
              : <><Save size={18} /> Save Settings</>}
          </button>

          {/* Change Password */}
          <GlassCard padding="p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center"><Lock className="text-white" size={20} /></div>
              <h2 className="text-lg font-semibold text-white">Change Password</h2>
            </div>
            {showPwMsg && pwMsg && (
              <div className={`mb-4 px-4 py-3 rounded-xl text-sm flex items-center gap-2 ${pwMsg.startsWith('✓') ? 'bg-green-500/20 border border-green-400/30 text-green-300' : 'bg-red-500/20 border border-red-400/30 text-red-200'}`}>
                {pwMsg}
              </div>
            )}
            <form onSubmit={handlePasswordChange} className="space-y-4">
              {[
                { key: 'currentPassword', label: 'Current Password' },
                { key: 'newPassword', label: 'New Password' },
                { key: 'confirm', label: 'Confirm New Password' },
              ].map(({ key, label }) => (
                <div key={key}>
                  <label className="block text-white/80 text-sm font-medium mb-2">{label}</label>
                  <input
                    type="password"
                    value={(passwords as any)[key]}
                    onChange={e => { setPasswords(prev => ({ ...prev, [key]: e.target.value })); setShowPwMsg(false); }}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-white/50 transition-colors"
                    required
                  />
                </div>
              ))}
              <button
                type="submit"
                disabled={pwLoading}
                className="w-full py-3 bg-white/20 rounded-full hover:bg-white/30 transition-all font-semibold border border-white/30 text-white flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {pwLoading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Update Password'}
              </button>
            </form>
          </GlassCard>
        </div>
      </div>
      <Footer />
    </PageWrapper>
  );
}
