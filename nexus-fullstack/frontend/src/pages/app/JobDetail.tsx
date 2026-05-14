// JobDetail.tsx
import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router';
import { MapPin, Briefcase, DollarSign, Clock, ArrowLeft, Bookmark, CheckCircle } from 'lucide-react';
import PageWrapper from '../../components/layout/PageWrapper';
import GlassCard from '../../components/shared/GlassCard';
import Footer from '../../components/layout/Footer';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

export default function JobDetail() {
  const { jobId } = useParams();
  const { isAuthenticated } = useAuth();
  const [job, setJob] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [applied, setApplied] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!jobId) return;
    api.jobs.get(jobId).then(r => { setJob(r.job); setApplied(r.job.hasApplied); setSaved(r.job.isSaved); }).catch(() => {}).finally(() => setLoading(false));
  }, [jobId]);

  const handleApply = async () => {
    if (!isAuthenticated) { window.location.href = '/login'; return; }
    setApplying(true);
    try { await api.jobs.apply(jobId!); setApplied(true); } catch {}
    setApplying(false);
  };

  const handleSave = async () => {
    if (!isAuthenticated) { window.location.href = '/login'; return; }
    try { const r = await api.jobs.save(jobId!); setSaved(r.isSaved); } catch {}
  };

  if (loading) return <PageWrapper><div className="pt-24 flex items-center justify-center min-h-screen"><div className="w-8 h-8 border-4 border-white/30 border-t-white rounded-full animate-spin" /></div></PageWrapper>;
  if (!job) return <PageWrapper><div className="pt-24 text-center text-white text-xl">Job not found</div></PageWrapper>;

  return (
    <PageWrapper>
      <div className="pt-24 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <Link to="/jobs" className="inline-flex items-center gap-2 text-white/70 hover:text-white mb-8 transition-colors text-sm">
            <ArrowLeft size={16} /> Back to Jobs
          </Link>

          <GlassCard className="mb-6" padding="p-8">
            <div className="flex items-start justify-between flex-wrap gap-4 mb-6">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center flex-shrink-0">
                  <Briefcase className="text-white" size={28} />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-white mb-1">{job.title}</h1>
                  <p className="text-white/80 text-base">{job.company}</p>
                  <div className="flex flex-wrap items-center gap-3 mt-2 text-white/60 text-sm">
                    <span className="flex items-center gap-1"><MapPin size={13} />{job.location}</span>
                    <span className="flex items-center gap-1"><Clock size={13} />{job.type}</span>
                    {job.salary?.min && <span className="flex items-center gap-1"><DollarSign size={13} />{job.salary.min.toLocaleString()}–{job.salary.max?.toLocaleString()} {job.salary.currency}/{job.salary.period}</span>}
                  </div>
                </div>
              </div>
              <div className="flex gap-3">
                <button onClick={handleSave} className={`p-3 rounded-xl border transition-all ${saved ? 'bg-white/30 border-white/50' : 'bg-white/10 border-white/20 hover:bg-white/20'}`}>
                  <Bookmark className={saved ? 'text-white fill-white' : 'text-white/70'} size={20} />
                </button>
                <button
                  onClick={handleApply}
                  disabled={applying || applied}
                  className={`px-6 py-3 rounded-xl border font-semibold transition-all flex items-center gap-2 ${
                    applied ? 'bg-green-400/20 border-green-400/30 text-green-300' : 'bg-white/20 border-white/30 hover:bg-white/30 text-white'
                  }`}
                >
                  {applying ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : applied ? <><CheckCircle size={18} />Applied</> : 'Apply Now'}
                </button>
              </div>
            </div>

            {/* Skills */}
            {job.skills?.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-6">
                {job.skills.map((s: string) => <span key={s} className="px-3 py-1 bg-white/10 border border-white/20 rounded-full text-white/80 text-sm">{s}</span>)}
              </div>
            )}
          </GlassCard>

          <GlassCard padding="p-8">
            <h2 className="text-xl font-bold text-white mb-4">Job Description</h2>
            <p className="text-white/80 leading-relaxed whitespace-pre-line">{job.description}</p>

            {job.requirements?.length > 0 && (
              <div className="mt-6">
                <h3 className="text-lg font-semibold text-white mb-3">Requirements</h3>
                <ul className="space-y-2">
                  {job.requirements.map((r: string, i: number) => (
                    <li key={i} className="flex items-start gap-3 text-white/80 text-sm">
                      <CheckCircle className="text-green-300 flex-shrink-0 mt-0.5" size={16} />
                      {r}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {job.benefits?.length > 0 && (
              <div className="mt-6">
                <h3 className="text-lg font-semibold text-white mb-3">Benefits</h3>
                <ul className="space-y-2">
                  {job.benefits.map((b: string, i: number) => (
                    <li key={i} className="flex items-start gap-3 text-white/80 text-sm">
                      <CheckCircle className="text-blue-300 flex-shrink-0 mt-0.5" size={16} />
                      {b}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-8 pt-6 border-t border-white/20 flex justify-between items-center">
              <p className="text-white/50 text-sm">{job.applicants?.length || 0} applicants</p>
              <button
                onClick={handleApply}
                disabled={applying || applied}
                className={`px-8 py-3 rounded-full border font-semibold transition-all flex items-center gap-2 ${
                  applied ? 'bg-green-400/20 border-green-400/30 text-green-300' : 'bg-white/20 border-white/30 hover:bg-white/30 text-white'
                }`}
              >
                {applied ? <><CheckCircle size={18} />Applied</> : 'Apply for This Job'}
              </button>
            </div>
          </GlassCard>
        </div>
      </div>
      <Footer />
    </PageWrapper>
  );
}
