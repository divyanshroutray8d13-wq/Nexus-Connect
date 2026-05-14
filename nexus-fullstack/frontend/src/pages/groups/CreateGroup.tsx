import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { ArrowLeft, Plus, X, Upload } from 'lucide-react';
import PageWrapper from '../../components/layout/PageWrapper';
import GlassCard from '../../components/shared/GlassCard';
import Footer from '../../components/layout/Footer';
import api from '../../lib/api';

const categories = ['technology','business','design','marketing','education','healthcare','finance','engineering','science','arts','sports','other'];

export default function CreateGroup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '', description: '', about: '',
    category: 'technology', privacy: 'public',
    tags: '', rules: [{ title: '', description: '' }],
    coverImage: '', avatar: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleImageUpload = (field: 'coverImage' | 'avatar', e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setForm(prev => ({ ...prev, [field]: reader.result as string }));
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const payload = {
        ...form,
        tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
        rules: form.rules.filter(r => r.title.trim()),
      };
      const r = await api.groups.create(payload);
      navigate(`/groups/${r.group._id}`);
    } catch (err: any) {
      setError(err.message || 'Failed to create group');
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-white/50 transition-colors text-sm";

  return (
    <PageWrapper>
      <div className="pt-24 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="flex items-center gap-4">
            <Link to="/groups" className="text-white/70 hover:text-white"><ArrowLeft size={22} /></Link>
            <div>
              <h1 className="text-3xl font-bold text-white">Create a Group</h1>
              <p className="text-white/60 text-sm mt-0.5">Build a community around a shared interest or profession</p>
            </div>
          </div>

          {error && <div className="px-4 py-3 bg-red-500/20 border border-red-400/30 rounded-xl text-red-200 text-sm">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Cover & Avatar */}
            <GlassCard padding="p-6">
              <h2 className="text-lg font-semibold text-white mb-5">Group Visuals</h2>

              {/* Cover Image */}
              <div className="mb-5">
                <label className="block text-white/80 text-sm font-medium mb-2">Cover Image</label>
                <div className="relative h-36 bg-white/5 border-2 border-dashed border-white/20 rounded-xl overflow-hidden hover:border-white/40 transition-colors">
                  {form.coverImage
                    ? <img src={form.coverImage} className="w-full h-full object-cover" />
                    : <div className="flex flex-col items-center justify-center h-full text-white/40">
                        <Upload size={24} className="mb-2" />
                        <span className="text-sm">Click to upload cover image</span>
                      </div>}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={e => handleImageUpload('coverImage', e)}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                </div>
              </div>

              {/* Avatar */}
              <div>
                <label className="block text-white/80 text-sm font-medium mb-2">Group Icon</label>
                <div className="flex items-center gap-4">
                  <div className="relative w-16 h-16 bg-white/10 border-2 border-dashed border-white/20 rounded-2xl overflow-hidden hover:border-white/40 transition-colors flex-shrink-0">
                    {form.avatar
                      ? <img src={form.avatar} className="w-full h-full object-cover" />
                      : <div className="flex items-center justify-center h-full text-white/40"><Upload size={20} /></div>}
                    <input type="file" accept="image/*" onChange={e => handleImageUpload('avatar', e)} className="absolute inset-0 opacity-0 cursor-pointer" />
                  </div>
                  <p className="text-white/50 text-xs">Recommended: square image, at least 200×200px</p>
                </div>
              </div>
            </GlassCard>

            {/* Basic Info */}
            <GlassCard padding="p-6">
              <h2 className="text-lg font-semibold text-white mb-5">Basic Information</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-white/80 text-sm font-medium mb-2">Group Name *</label>
                  <input type="text" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. React Developers India" className={inputClass} maxLength={100} />
                  <p className="text-white/40 text-xs mt-1">{form.name.length}/100</p>
                </div>
                <div>
                  <label className="block text-white/80 text-sm font-medium mb-2">Short Description *</label>
                  <textarea required rows={2} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="What is this group about? (shown in search results)" className={`${inputClass} resize-none`} maxLength={200} />
                  <p className="text-white/40 text-xs mt-1">{form.description.length}/200</p>
                </div>
                <div>
                  <label className="block text-white/80 text-sm font-medium mb-2">About (detailed)</label>
                  <textarea rows={4} value={form.about} onChange={e => setForm({ ...form, about: e.target.value })} placeholder="Detailed description — goals, who should join, what members can expect..." className={`${inputClass} resize-none`} maxLength={5000} />
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-white/80 text-sm font-medium mb-2">Category</label>
                    <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className={inputClass}>
                      {categories.map(c => <option key={c} value={c} className="bg-gray-900 capitalize">{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-white/80 text-sm font-medium mb-2">Privacy</label>
                    <select value={form.privacy} onChange={e => setForm({ ...form, privacy: e.target.value })} className={inputClass}>
                      <option value="public" className="bg-gray-900">🌍 Public — Anyone can join</option>
                      <option value="private" className="bg-gray-900">🔒 Private — Approval required</option>
                      <option value="invite_only" className="bg-gray-900">✉️ Invite Only</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-white/80 text-sm font-medium mb-2">Tags</label>
                  <input type="text" value={form.tags} onChange={e => setForm({ ...form, tags: e.target.value })} placeholder="react, javascript, frontend, webdev (comma-separated)" className={inputClass} />
                  {form.tags && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {form.tags.split(',').map(t => t.trim()).filter(Boolean).map(t => (
                        <span key={t} className="px-2 py-1 bg-white/10 border border-white/20 rounded-full text-white/70 text-xs">{t}</span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </GlassCard>

            {/* Group Rules */}
            <GlassCard padding="p-6">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-lg font-semibold text-white">Group Rules</h2>
                  <p className="text-white/50 text-xs mt-0.5">Help members understand what's expected</p>
                </div>
                <button
                  type="button"
                  onClick={() => setForm(prev => ({ ...prev, rules: [...prev.rules, { title: '', description: '' }] }))}
                  className="flex items-center gap-1.5 px-4 py-2 bg-white/10 border border-white/20 rounded-full text-white text-xs hover:bg-white/20 transition-all"
                >
                  <Plus size={12} /> Add Rule
                </button>
              </div>
              <div className="space-y-4">
                {form.rules.map((rule, i) => (
                  <div key={i} className="p-4 bg-white/5 border border-white/10 rounded-xl space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-white/50 text-xs font-medium">Rule {i + 1}</span>
                      {form.rules.length > 1 && (
                        <button type="button" onClick={() => setForm(prev => ({ ...prev, rules: prev.rules.filter((_, idx) => idx !== i) }))} className="text-red-300/60 hover:text-red-300 transition-colors">
                          <X size={14} />
                        </button>
                      )}
                    </div>
                    <input type="text" value={rule.title} onChange={e => { const r = [...form.rules]; r[i].title = e.target.value; setForm({ ...form, rules: r }); }} placeholder="Rule title (e.g. Be respectful)" className={inputClass} />
                    <textarea rows={2} value={rule.description} onChange={e => { const r = [...form.rules]; r[i].description = e.target.value; setForm({ ...form, rules: r }); }} placeholder="Explain this rule in detail..." className={`${inputClass} resize-none`} />
                  </div>
                ))}
              </div>
            </GlassCard>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-white/20 backdrop-blur-md rounded-full hover:bg-white/30 transition-all font-semibold border border-white/30 text-white flex items-center justify-center gap-2 disabled:opacity-60 text-lg"
            >
              {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Plus size={20} /> Create Group</>}
            </button>
          </form>
        </div>
      </div>
      <Footer />
    </PageWrapper>
  );
}
