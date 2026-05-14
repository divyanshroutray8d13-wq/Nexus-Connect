import { useState } from 'react';
import { useNavigate, Link } from 'react-router';
import { Plus, Trash2, ArrowLeft, Save } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import PageWrapper from '../../components/layout/PageWrapper';
import GlassCard from '../../components/shared/GlassCard';
import Footer from '../../components/layout/Footer';
import api from '../../lib/api';

export default function EditProfile() {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    website: user?.website || '',
    headline: user?.headline || '',
    location: user?.location || '',
    about: user?.about || '',
    skills: user?.skills?.join(', ') || '',
    experience: user?.experience || [],
    education: user?.education || [],
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async () => {
    setSaving(true);
    setError('');
    try {
      const payload = {
        ...form,
        skills: form.skills.split(',').map((s: string) => s.trim()).filter(Boolean),
      };
      const r = await api.users.updateProfile(payload);
      updateUser(r.user);
      navigate(`/profile/${user?._id}`);
    } catch (err: any) {
      setError(err.message || 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  const addExperience = () => setForm(prev => ({
    ...prev,
    experience: [...prev.experience, { title: '', company: '', location: '', startDate: '', endDate: '', isCurrent: false, description: '' }],
  }));

  const updateExp = (i: number, field: string, value: any) => setForm(prev => ({
    ...prev,
    experience: prev.experience.map((e: any, idx: number) => idx === i ? { ...e, [field]: value } : e),
  }));

  const removeExp = (i: number) => setForm(prev => ({ ...prev, experience: prev.experience.filter((_: any, idx: number) => idx !== i) }));

  const addEducation = () => setForm(prev => ({
    ...prev,
    education: [...prev.education, { school: '', degree: '', field: '', startYear: '', endYear: '' }],
  }));

  const updateEdu = (i: number, field: string, value: any) => setForm(prev => ({
    ...prev,
    education: prev.education.map((e: any, idx: number) => idx === i ? { ...e, [field]: value } : e),
  }));

  const removeEdu = (i: number) => setForm(prev => ({ ...prev, education: prev.education.filter((_: any, idx: number) => idx !== i) }));

  const inputClass = "w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-white/50 transition-colors text-sm";

  return (
    <PageWrapper>
      <div className="pt-24 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto space-y-6">

          <div className="flex items-center gap-4">
            <Link to={`/profile/${user?._id}`} className="text-white/70 hover:text-white transition-colors">
              <ArrowLeft size={22} />
            </Link>
            <h1 className="text-3xl font-bold text-white">Edit Profile</h1>
          </div>

          {error && (
            <div className="px-4 py-3 bg-red-500/20 border border-red-400/30 rounded-xl text-red-200 text-sm">{error}</div>
          )}

          {/* Basic Info */}
          <GlassCard padding="p-6">
            <h2 className="text-lg font-semibold text-white mb-5">Basic Information</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-white/80 text-sm font-medium mb-2">Full Name</label>
                <input type="text" value={form.fullName} onChange={e => setForm({ ...form, fullName: e.target.value })} className={inputClass} placeholder="Your full name" />
              </div>
              <div>
                <label className="block text-white/80 text-sm font-medium mb-2">Professional Headline</label>
                <input type="text" value={form.headline} onChange={e => setForm({ ...form, headline: e.target.value })} className={inputClass} placeholder="e.g. Senior Software Engineer at Google" maxLength={220} />
                <p className="text-white/40 text-xs mt-1">{form.headline.length}/220</p>
              </div>
              <div>
                <label className="block text-white/80 text-sm font-medium mb-2">Location</label>
                <input type="text" value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} className={inputClass} placeholder="City, Country" />
              </div>
              <div>
                <label className="block text-white/80 text-sm font-medium mb-2">Website</label>
                <input type="url" value={form.website} onChange={e => setForm({ ...form, website: e.target.value })} className={inputClass} placeholder="https://yourwebsite.com" />
              </div>
              <div>
                <label className="block text-white/80 text-sm font-medium mb-2">About</label>
                <textarea value={form.about} onChange={e => setForm({ ...form, about: e.target.value })} rows={5} className={inputClass} placeholder="Tell your professional story..." maxLength={2600} />
                <p className="text-white/40 text-xs mt-1">{form.about.length}/2600</p>
              </div>
            </div>
          </GlassCard>

          {/* Skills */}
          <GlassCard padding="p-6">
            <h2 className="text-lg font-semibold text-white mb-5">Skills</h2>
            <input
              type="text"
              value={form.skills}
              onChange={e => setForm({ ...form, skills: e.target.value })}
              className={inputClass}
              placeholder="React, TypeScript, Node.js, Python... (comma-separated)"
            />
            {form.skills && (
              <div className="flex flex-wrap gap-2 mt-3">
                {form.skills.split(',').map((s: string) => s.trim()).filter(Boolean).map((s: string) => (
                  <span key={s} className="px-3 py-1 bg-white/10 border border-white/20 rounded-full text-white/80 text-xs">{s}</span>
                ))}
              </div>
            )}
          </GlassCard>

          {/* Experience */}
          <GlassCard padding="p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold text-white">Experience</h2>
              <button onClick={addExperience} className="flex items-center gap-2 px-4 py-2 bg-white/10 border border-white/20 rounded-full text-white text-sm hover:bg-white/20 transition-all">
                <Plus size={14} /> Add
              </button>
            </div>
            {form.experience.length === 0 ? (
              <p className="text-white/40 text-sm text-center py-4">No experience added yet. Click Add to get started.</p>
            ) : (
              <div className="space-y-6">
                {form.experience.map((exp: any, i: number) => (
                  <div key={i} className="p-5 bg-white/5 border border-white/10 rounded-xl space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-white/60 text-sm font-medium">Experience {i + 1}</span>
                      <button onClick={() => removeExp(i)} className="text-red-300/70 hover:text-red-300 transition-colors"><Trash2 size={15} /></button>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-3">
                      <input type="text" value={exp.title} onChange={e => updateExp(i, 'title', e.target.value)} placeholder="Job Title" className={inputClass} />
                      <input type="text" value={exp.company} onChange={e => updateExp(i, 'company', e.target.value)} placeholder="Company" className={inputClass} />
                      <input type="text" value={exp.location} onChange={e => updateExp(i, 'location', e.target.value)} placeholder="Location" className={inputClass} />
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          id={`current-${i}`}
                          checked={exp.isCurrent}
                          onChange={e => updateExp(i, 'isCurrent', e.target.checked)}
                          className="w-4 h-4 accent-white"
                        />
                        <label htmlFor={`current-${i}`} className="text-white/70 text-sm">Current role</label>
                      </div>
                      <div>
                        <label className="block text-white/60 text-xs mb-1">Start Date</label>
                        <input type="month" value={exp.startDate ? exp.startDate.slice(0, 7) : ''} onChange={e => updateExp(i, 'startDate', e.target.value)} className={inputClass} />
                      </div>
                      {!exp.isCurrent && (
                        <div>
                          <label className="block text-white/60 text-xs mb-1">End Date</label>
                          <input type="month" value={exp.endDate ? exp.endDate.slice(0, 7) : ''} onChange={e => updateExp(i, 'endDate', e.target.value)} className={inputClass} />
                        </div>
                      )}
                    </div>
                    <textarea value={exp.description} onChange={e => updateExp(i, 'description', e.target.value)} rows={3} placeholder="Describe your role and achievements..." className={inputClass} />
                  </div>
                ))}
              </div>
            )}
          </GlassCard>

          {/* Education */}
          <GlassCard padding="p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold text-white">Education</h2>
              <button onClick={addEducation} className="flex items-center gap-2 px-4 py-2 bg-white/10 border border-white/20 rounded-full text-white text-sm hover:bg-white/20 transition-all">
                <Plus size={14} /> Add
              </button>
            </div>
            {form.education.length === 0 ? (
              <p className="text-white/40 text-sm text-center py-4">No education added yet.</p>
            ) : (
              <div className="space-y-6">
                {form.education.map((edu: any, i: number) => (
                  <div key={i} className="p-5 bg-white/5 border border-white/10 rounded-xl space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-white/60 text-sm font-medium">Education {i + 1}</span>
                      <button onClick={() => removeEdu(i)} className="text-red-300/70 hover:text-red-300 transition-colors"><Trash2 size={15} /></button>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-3">
                      <input type="text" value={edu.school} onChange={e => updateEdu(i, 'school', e.target.value)} placeholder="School / University" className={inputClass} />
                      <input type="text" value={edu.degree} onChange={e => updateEdu(i, 'degree', e.target.value)} placeholder="Degree (e.g. B.Tech, MBA)" className={inputClass} />
                      <input type="text" value={edu.field} onChange={e => updateEdu(i, 'field', e.target.value)} placeholder="Field of study" className={inputClass} />
                      <div className="grid grid-cols-2 gap-2">
                        <input type="number" value={edu.startYear} onChange={e => updateEdu(i, 'startYear', e.target.value)} placeholder="Start year" className={inputClass} />
                        <input type="number" value={edu.endYear} onChange={e => updateEdu(i, 'endYear', e.target.value)} placeholder="End year" className={inputClass} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>

          {/* Save */}
          <button
            onClick={handleSave}
            disabled={saving}
            className="w-full py-4 bg-white/20 backdrop-blur-md rounded-full hover:bg-white/30 transition-all font-semibold border border-white/30 text-white flex items-center justify-center gap-2 disabled:opacity-60 text-lg"
          >
            {saving
              ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              : <><Save size={20} /> Save Profile</>}
          </button>
        </div>
      </div>
      <Footer />
    </PageWrapper>
  );
}
