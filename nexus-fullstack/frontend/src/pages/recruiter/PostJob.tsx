import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Briefcase, MapPin, DollarSign, ArrowLeft, Plus, X } from 'lucide-react';
import PageWrapper from '../../components/layout/PageWrapper';
import GlassCard from '../../components/shared/GlassCard';
import Footer from '../../components/layout/Footer';
import api from '../../lib/api';

export default function PostJob() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '',
    company: '',
    location: '',
    type: 'full-time',
    category: 'engineering',
    experienceLevel: 'mid',
    description: '',
    requirements: [''],
    benefits: [''],
    skills: '',
    salaryMin: '',
    salaryMax: '',
    salaryCurrency: 'USD',
    salaryPeriod: 'year',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await api.jobs.post({
        title: form.title,
        company: form.company,
        location: form.location,
        type: form.type,
        category: form.category,
        experienceLevel: form.experienceLevel,
        description: form.description,
        requirements: form.requirements.filter(r => r.trim()),
        benefits: form.benefits.filter(b => b.trim()),
        skills: form.skills.split(',').map(s => s.trim()).filter(Boolean),
        salary: form.salaryMin ? {
          min: parseInt(form.salaryMin),
          max: parseInt(form.salaryMax) || parseInt(form.salaryMin),
          currency: form.salaryCurrency,
          period: form.salaryPeriod,
        } : undefined,
      });
      navigate('/recruiter/jobs');
    } catch (err: any) {
      setError(err.message || 'Failed to post job');
    } finally {
      setLoading(false);
    }
  };

  const updateListItem = (field: 'requirements' | 'benefits', idx: number, val: string) => {
    setForm(prev => ({ ...prev, [field]: prev[field].map((item, i) => i === idx ? val : item) }));
  };

  const addListItem = (field: 'requirements' | 'benefits') => {
    setForm(prev => ({ ...prev, [field]: [...prev[field], ''] }));
  };

  const removeListItem = (field: 'requirements' | 'benefits', idx: number) => {
    setForm(prev => ({ ...prev, [field]: prev[field].filter((_, i) => i !== idx) }));
  };

  const inputClass = "w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-white/50 transition-colors text-sm";
  const selectClass = "w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:border-white/50 transition-colors text-sm";

  return (
    <PageWrapper>
      <div className="pt-24 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto space-y-6">

          <div className="flex items-center gap-4">
            <Link to="/recruiter/dashboard" className="text-white/70 hover:text-white transition-colors"><ArrowLeft size={22} /></Link>
            <h1 className="text-3xl font-bold text-white">Post a Job</h1>
          </div>

          {error && <div className="px-4 py-3 bg-red-500/20 border border-red-400/30 rounded-xl text-red-200 text-sm">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Info */}
            <GlassCard padding="p-6">
              <h2 className="text-lg font-semibold text-white mb-5">Job Details</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-white/80 text-sm font-medium mb-2">Job Title *</label>
                  <input type="text" required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="e.g. Senior React Developer" className={inputClass} />
                </div>
                <div>
                  <label className="block text-white/80 text-sm font-medium mb-2">Company Name *</label>
                  <input type="text" required value={form.company} onChange={e => setForm({ ...form, company: e.target.value })} placeholder="Your company name" className={inputClass} />
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-white/80 text-sm font-medium mb-2">Location *</label>
                    <input type="text" required value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} placeholder="City, Country or Remote" className={inputClass} />
                  </div>
                  <div>
                    <label className="block text-white/80 text-sm font-medium mb-2">Job Type</label>
                    <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className={selectClass}>
                      <option value="full-time" className="bg-gray-900">Full-time</option>
                      <option value="part-time" className="bg-gray-900">Part-time</option>
                      <option value="contract" className="bg-gray-900">Contract</option>
                      <option value="internship" className="bg-gray-900">Internship</option>
                      <option value="remote" className="bg-gray-900">Remote</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-white/80 text-sm font-medium mb-2">Category</label>
                    <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className={selectClass}>
                      {['engineering','design','marketing','sales','operations','healthcare','education','finance','other'].map(c => (
                        <option key={c} value={c} className="bg-gray-900 capitalize">{c.charAt(0).toUpperCase() + c.slice(1)}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-white/80 text-sm font-medium mb-2">Experience Level</label>
                    <select value={form.experienceLevel} onChange={e => setForm({ ...form, experienceLevel: e.target.value })} className={selectClass}>
                      {['entry','mid','senior','lead','executive'].map(l => (
                        <option key={l} value={l} className="bg-gray-900 capitalize">{l.charAt(0).toUpperCase() + l.slice(1)}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </GlassCard>

            {/* Salary */}
            <GlassCard padding="p-6">
              <h2 className="text-lg font-semibold text-white mb-5">Salary <span className="text-white/40 font-normal text-sm">(optional but recommended)</span></h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-white/80 text-sm font-medium mb-2">Min Salary</label>
                  <input type="number" value={form.salaryMin} onChange={e => setForm({ ...form, salaryMin: e.target.value })} placeholder="e.g. 80000" className={inputClass} />
                </div>
                <div>
                  <label className="block text-white/80 text-sm font-medium mb-2">Max Salary</label>
                  <input type="number" value={form.salaryMax} onChange={e => setForm({ ...form, salaryMax: e.target.value })} placeholder="e.g. 120000" className={inputClass} />
                </div>
                <div>
                  <label className="block text-white/80 text-sm font-medium mb-2">Currency</label>
                  <select value={form.salaryCurrency} onChange={e => setForm({ ...form, salaryCurrency: e.target.value })} className={selectClass}>
                    {['USD','EUR','GBP','INR','CAD','AUD'].map(c => <option key={c} value={c} className="bg-gray-900">{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-white/80 text-sm font-medium mb-2">Per</label>
                  <select value={form.salaryPeriod} onChange={e => setForm({ ...form, salaryPeriod: e.target.value })} className={selectClass}>
                    <option value="hour" className="bg-gray-900">Hour</option>
                    <option value="month" className="bg-gray-900">Month</option>
                    <option value="year" className="bg-gray-900">Year</option>
                  </select>
                </div>
              </div>
            </GlassCard>

            {/* Description */}
            <GlassCard padding="p-6">
              <h2 className="text-lg font-semibold text-white mb-5">Job Description *</h2>
              <textarea
                required
                rows={8}
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                placeholder="Describe the role, responsibilities, and what a typical day looks like..."
                className={`${inputClass} resize-none`}
              />
            </GlassCard>

            {/* Skills */}
            <GlassCard padding="p-6">
              <h2 className="text-lg font-semibold text-white mb-2">Required Skills</h2>
              <p className="text-white/50 text-xs mb-4">Comma-separated list</p>
              <input
                type="text"
                value={form.skills}
                onChange={e => setForm({ ...form, skills: e.target.value })}
                placeholder="React, TypeScript, Node.js, PostgreSQL..."
                className={inputClass}
              />
              {form.skills && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {form.skills.split(',').map(s => s.trim()).filter(Boolean).map(s => (
                    <span key={s} className="px-3 py-1 bg-white/10 border border-white/20 rounded-full text-white/70 text-xs">{s}</span>
                  ))}
                </div>
              )}
            </GlassCard>

            {/* Requirements */}
            <GlassCard padding="p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-semibold text-white">Requirements</h2>
                <button type="button" onClick={() => addListItem('requirements')} className="flex items-center gap-1 px-3 py-1.5 bg-white/10 border border-white/20 rounded-full text-white text-xs hover:bg-white/20 transition-all">
                  <Plus size={12} /> Add
                </button>
              </div>
              <div className="space-y-3">
                {form.requirements.map((req, i) => (
                  <div key={i} className="flex gap-2">
                    <input
                      type="text"
                      value={req}
                      onChange={e => updateListItem('requirements', i, e.target.value)}
                      placeholder={`Requirement ${i + 1}`}
                      className={`${inputClass} flex-1`}
                    />
                    {form.requirements.length > 1 && (
                      <button type="button" onClick={() => removeListItem('requirements', i)} className="p-3 text-red-300/70 hover:text-red-300 transition-colors">
                        <X size={16} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </GlassCard>

            {/* Benefits */}
            <GlassCard padding="p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-semibold text-white">Benefits</h2>
                <button type="button" onClick={() => addListItem('benefits')} className="flex items-center gap-1 px-3 py-1.5 bg-white/10 border border-white/20 rounded-full text-white text-xs hover:bg-white/20 transition-all">
                  <Plus size={12} /> Add
                </button>
              </div>
              <div className="space-y-3">
                {form.benefits.map((ben, i) => (
                  <div key={i} className="flex gap-2">
                    <input
                      type="text"
                      value={ben}
                      onChange={e => updateListItem('benefits', i, e.target.value)}
                      placeholder={`e.g. Health insurance, Remote work, Stock options`}
                      className={`${inputClass} flex-1`}
                    />
                    {form.benefits.length > 1 && (
                      <button type="button" onClick={() => removeListItem('benefits', i)} className="p-3 text-red-300/70 hover:text-red-300 transition-colors">
                        <X size={16} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </GlassCard>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-white/20 backdrop-blur-md rounded-full hover:bg-white/30 transition-all font-semibold border border-white/30 text-white flex items-center justify-center gap-2 disabled:opacity-60 text-lg"
            >
              {loading
                ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                : <><Briefcase size={20} /> Post Job</>}
            </button>
          </form>
        </div>
      </div>
      <Footer />
    </PageWrapper>
  );
}
