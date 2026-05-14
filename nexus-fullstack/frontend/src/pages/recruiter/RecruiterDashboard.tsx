import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Briefcase, Users, Eye, TrendingUp, Plus, ArrowRight, Clock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import PageWrapper from '../../components/layout/PageWrapper';
import GlassCard from '../../components/shared/GlassCard';
import Footer from '../../components/layout/Footer';
import api from '../../lib/api';

export default function RecruiterDashboard() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.recruiter.myJobs().then(r => setJobs(r.jobs || [])).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const totalApplicants = jobs.reduce((sum, j) => sum + (j.applicants?.length || 0), 0);
  const totalViews = jobs.reduce((sum, j) => sum + (j.views || 0), 0);
  const activeJobs = jobs.filter(j => j.isActive).length;

  const stats = [
    { label: 'Jobs Posted', value: jobs.length, icon: Briefcase, link: '/recruiter/jobs' },
    { label: 'Total Applicants', value: totalApplicants, icon: Users, link: '/recruiter/jobs' },
    { label: 'Total Views', value: totalViews, icon: Eye, link: '/recruiter/jobs' },
    { label: 'Active Listings', value: activeJobs, icon: TrendingUp, link: '/recruiter/jobs' },
  ];

  return (
    <PageWrapper>
      <div className="pt-24 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">

          {/* Header */}
          <div className="flex items-center justify-between flex-wrap gap-4 mb-10">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-white mb-1">
                Welcome, {user?.fullName?.split(' ')[0]} 👋
              </h1>
              <p className="text-white/70">Manage your job listings and find top talent</p>
            </div>
            <Link
              to="/recruiter/post-job"
              className="flex items-center gap-2 px-6 py-3 bg-white/20 backdrop-blur-md rounded-full hover:bg-white/30 transition-all font-semibold border border-white/30 text-white"
            >
              <Plus size={18} /> Post a Job
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
            {stats.map(({ label, value, icon: Icon, link }) => (
              <Link to={link} key={label}>
                <GlassCard padding="p-6" className="hover:bg-white/15 transition-all cursor-pointer">
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                      <Icon className="text-white" size={20} />
                    </div>
                    <ArrowRight className="text-white/40" size={16} />
                  </div>
                  <div className="text-2xl font-bold text-white">{value}</div>
                  <div className="text-white/70 text-sm mt-1">{label}</div>
                </GlassCard>
              </Link>
            ))}
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Recent Jobs */}
            <div className="lg:col-span-2">
              <GlassCard padding="p-6">
                <div className="flex items-center justify-between mb-5">
                  <h3 className="text-lg font-semibold text-white">Recent Job Listings</h3>
                  <Link to="/recruiter/jobs" className="text-white/60 hover:text-white text-sm transition-colors">View all →</Link>
                </div>

                {loading ? (
                  <div className="space-y-4">
                    {[1,2,3].map(i => (
                      <div key={i} className="animate-pulse flex gap-4">
                        <div className="w-10 h-10 bg-white/20 rounded-xl" />
                        <div className="flex-1 space-y-2">
                          <div className="h-3 bg-white/20 rounded w-1/2" />
                          <div className="h-3 bg-white/10 rounded w-1/3" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : jobs.length === 0 ? (
                  <div className="text-center py-10">
                    <Briefcase className="text-white/30 mx-auto mb-3" size={36} />
                    <p className="text-white/60 text-sm mb-4">No jobs posted yet</p>
                    <Link to="/recruiter/post-job" className="inline-flex items-center gap-2 px-5 py-2.5 bg-white/20 border border-white/30 rounded-full text-white text-sm hover:bg-white/30 transition-all">
                      <Plus size={14} /> Post Your First Job
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {jobs.slice(0, 5).map((job: any) => (
                      <div key={job._id} className="flex items-center gap-4 p-4 bg-white/5 rounded-xl hover:bg-white/10 transition-all">
                        <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
                          <Briefcase className="text-white" size={18} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <Link to={`/recruiter/jobs/${job._id}/applicants`} className="text-white font-medium text-sm hover:underline truncate block">{job.title}</Link>
                          <p className="text-white/50 text-xs">{job.location} · {job.type}</p>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <div className="text-white font-semibold text-sm">{job.applicants?.length || 0}</div>
                          <div className="text-white/50 text-xs">applicants</div>
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs border flex-shrink-0 ${job.isActive ? 'bg-green-400/20 border-green-400/30 text-green-300' : 'bg-white/10 border-white/20 text-white/50'}`}>
                          {job.isActive ? 'Active' : 'Closed'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </GlassCard>
            </div>

            {/* Quick Actions */}
            <div className="space-y-4">
              <GlassCard padding="p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Quick Actions</h3>
                <div className="space-y-3">
                  {[
                    { label: 'Post a New Job', icon: Plus, link: '/recruiter/post-job', desc: 'Create a job listing' },
                    { label: 'My Job Listings', icon: Briefcase, link: '/recruiter/jobs', desc: 'Manage your posts' },
                    { label: 'View Applicants', icon: Users, link: '/recruiter/jobs', desc: 'Review candidates' },
                    { label: 'Company Profile', icon: Eye, link: `/profile/${user?._id}`, desc: 'Edit your profile' },
                  ].map(({ label, icon: Icon, link, desc }) => (
                    <Link key={label} to={link} className="flex items-center gap-4 p-3 rounded-xl bg-white/10 hover:bg-white/20 transition-all">
                      <div className="w-9 h-9 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Icon className="text-white" size={18} />
                      </div>
                      <div>
                        <div className="text-white text-sm font-medium">{label}</div>
                        <div className="text-white/50 text-xs">{desc}</div>
                      </div>
                    </Link>
                  ))}
                </div>
              </GlassCard>

              {/* Tips */}
              <GlassCard padding="p-6">
                <h3 className="text-base font-semibold text-white mb-3">💡 Tips for Better Results</h3>
                <ul className="space-y-2 text-white/60 text-xs leading-relaxed">
                  <li>• Add detailed job descriptions to attract quality candidates</li>
                  <li>• Include salary range — listings with salary get 3x more applicants</li>
                  <li>• List required skills clearly to filter better matches</li>
                  <li>• Respond to applicants within 48 hours</li>
                </ul>
              </GlassCard>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </PageWrapper>
  );
}
