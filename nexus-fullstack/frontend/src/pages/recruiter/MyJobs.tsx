import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Briefcase, Users, Eye, MapPin, Plus, Trash2, ToggleLeft, ToggleRight } from 'lucide-react';
import PageWrapper from '../../components/layout/PageWrapper';
import GlassCard from '../../components/shared/GlassCard';
import Footer from '../../components/layout/Footer';
import api from '../../lib/api';

export default function MyJobs() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.recruiter.myJobs().then(r => setJobs(r.jobs || [])).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const toggleActive = async (jobId: string, current: boolean) => {
    try {
      await api.recruiter.toggleJob(jobId, !current);
      setJobs(prev => prev.map(j => j._id === jobId ? { ...j, isActive: !current } : j));
    } catch {}
  };

  const deleteJob = async (jobId: string) => {
    if (!confirm('Delete this job listing?')) return;
    try {
      await api.recruiter.deleteJob(jobId);
      setJobs(prev => prev.filter(j => j._id !== jobId));
    } catch {}
  };

  return (
    <PageWrapper>
      <div className="pt-24 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">

          <div className="flex items-center justify-between flex-wrap gap-4 mb-8">
            <h1 className="text-3xl font-bold text-white">My Job Listings</h1>
            <Link to="/recruiter/post-job" className="flex items-center gap-2 px-5 py-2.5 bg-white/20 border border-white/30 rounded-full hover:bg-white/30 transition-all text-white font-medium text-sm">
              <Plus size={16} /> Post New Job
            </Link>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[1,2,3].map(i => (
                <GlassCard key={i} padding="p-6">
                  <div className="animate-pulse space-y-3">
                    <div className="h-4 bg-white/20 rounded w-1/3" />
                    <div className="h-3 bg-white/10 rounded w-1/4" />
                  </div>
                </GlassCard>
              ))}
            </div>
          ) : jobs.length === 0 ? (
            <GlassCard className="text-center py-16">
              <Briefcase className="text-white/30 mx-auto mb-4" size={48} />
              <h3 className="text-white text-xl font-semibold mb-2">No jobs posted yet</h3>
              <p className="text-white/60 text-sm mb-6">Create your first job listing to start receiving applicants</p>
              <Link to="/recruiter/post-job" className="inline-flex items-center gap-2 px-6 py-3 bg-white/20 border border-white/30 rounded-full hover:bg-white/30 transition-all text-white font-medium">
                <Plus size={16} /> Post Your First Job
              </Link>
            </GlassCard>
          ) : (
            <div className="space-y-4">
              {jobs.map((job: any) => (
                <GlassCard key={job._id} padding="p-6" className="hover:bg-white/15 transition-all">
                  <div className="flex items-start justify-between flex-wrap gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 flex-wrap mb-2">
                        <h3 className="text-white font-semibold text-lg">{job.title}</h3>
                        <span className={`px-2 py-0.5 rounded-full text-xs border ${job.isActive ? 'bg-green-400/20 border-green-400/30 text-green-300' : 'bg-white/10 border-white/20 text-white/50'}`}>
                          {job.isActive ? 'Active' : 'Closed'}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-4 text-white/60 text-sm">
                        <span className="flex items-center gap-1"><MapPin size={13} />{job.location}</span>
                        <span className="capitalize">{job.type}</span>
                        <span className="flex items-center gap-1"><Users size={13} />{job.applicants?.length || 0} applicants</span>
                        <span className="flex items-center gap-1"><Eye size={13} />{job.views || 0} views</span>
                        <span className="text-white/40 text-xs">{new Date(job.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Link
                        to={`/recruiter/jobs/${job._id}/applicants`}
                        className="flex items-center gap-2 px-4 py-2 bg-white/10 border border-white/20 rounded-full hover:bg-white/20 transition-all text-white text-sm"
                      >
                        <Users size={14} /> Applicants ({job.applicants?.length || 0})
                      </Link>
                      <button
                        onClick={() => toggleActive(job._id, job.isActive)}
                        className="p-2 bg-white/10 border border-white/20 rounded-xl hover:bg-white/20 transition-all text-white/70"
                        title={job.isActive ? 'Close listing' : 'Reopen listing'}
                      >
                        {job.isActive ? <ToggleRight size={20} className="text-green-300" /> : <ToggleLeft size={20} />}
                      </button>
                      <button
                        onClick={() => deleteJob(job._id)}
                        className="p-2 bg-white/10 border border-white/20 rounded-xl hover:bg-red-500/20 hover:border-red-400/30 transition-all text-white/70 hover:text-red-300"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                </GlassCard>
              ))}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </PageWrapper>
  );
}
