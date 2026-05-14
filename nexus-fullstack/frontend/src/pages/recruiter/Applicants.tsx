import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router';
import { ArrowLeft, Users, MapPin, Briefcase, ExternalLink } from 'lucide-react';
import PageWrapper from '../../components/layout/PageWrapper';
import GlassCard from '../../components/shared/GlassCard';
import Footer from '../../components/layout/Footer';
import api from '../../lib/api';

export default function Applicants() {
  const { jobId } = useParams();
  const [job, setJob] = useState<any>(null);
  const [applicants, setApplicants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!jobId) return;
    Promise.all([
      api.jobs.get(jobId),
      api.recruiter.getApplicants(jobId),
    ]).then(([jobRes, appRes]) => {
      setJob(jobRes.job);
      setApplicants(appRes.applicants || []);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [jobId]);

  return (
    <PageWrapper>
      <div className="pt-24 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">

          <div className="flex items-center gap-4 mb-8">
            <Link to="/recruiter/jobs" className="text-white/70 hover:text-white transition-colors"><ArrowLeft size={22} /></Link>
            <div>
              <h1 className="text-3xl font-bold text-white">Applicants</h1>
              {job && <p className="text-white/60 text-sm mt-1">{job.title} · {job.company}</p>}
            </div>
          </div>

          {/* Job Summary */}
          {job && (
            <GlassCard padding="p-5" className="mb-6">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                    <Briefcase className="text-white" size={18} />
                  </div>
                  <div>
                    <p className="text-white font-medium">{job.title}</p>
                    <div className="flex items-center gap-3 text-white/50 text-xs mt-0.5">
                      <span className="flex items-center gap-1"><MapPin size={10} />{job.location}</span>
                      <span>{job.type}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="text-center px-4 py-2 bg-white/10 rounded-xl">
                    <div className="text-white font-bold text-lg">{applicants.length}</div>
                    <div className="text-white/50 text-xs">Total</div>
                  </div>
                </div>
              </div>
            </GlassCard>
          )}

          {loading ? (
            <GlassCard><div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-white/30 border-t-white rounded-full animate-spin" /></div></GlassCard>
          ) : applicants.length === 0 ? (
            <GlassCard className="text-center py-16">
              <Users className="text-white/30 mx-auto mb-4" size={48} />
              <h3 className="text-white text-xl font-semibold mb-2">No applicants yet</h3>
              <p className="text-white/60 text-sm">Share your job listing to attract candidates</p>
            </GlassCard>
          ) : (
            <GlassCard padding="p-6">
              <h2 className="text-lg font-semibold text-white mb-5">{applicants.length} Applicant{applicants.length !== 1 ? 's' : ''}</h2>
              <div className="space-y-4">
                {applicants.map((applicant: any) => (
                  <div key={applicant._id} className="flex items-center gap-4 p-4 bg-white/5 rounded-xl hover:bg-white/10 transition-all">
                    <Link to={`/profile/${applicant._id}`} className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden hover:ring-2 hover:ring-white/40 transition-all">
                      {applicant.avatar
                        ? <img src={applicant.avatar} className="w-full h-full object-cover" alt={applicant.fullName} />
                        : <span className="text-white font-semibold">{applicant.fullName?.[0]}</span>}
                    </Link>
                    <div className="flex-1 min-w-0">
                      <Link to={`/profile/${applicant._id}`} className="text-white font-medium hover:underline block truncate">{applicant.fullName}</Link>
                      <p className="text-white/60 text-sm truncate">{applicant.headline || 'Nexus member'}</p>
                      {applicant.location && (
                        <div className="flex items-center gap-1 text-white/40 text-xs mt-0.5"><MapPin size={10} />{applicant.location}</div>
                      )}
                      {applicant.skills?.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {applicant.skills.slice(0, 4).map((s: string) => (
                            <span key={s} className="px-2 py-0.5 bg-white/10 border border-white/15 rounded-full text-white/60 text-xs">{s}</span>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2 flex-shrink-0">
                      <Link
                        to={`/profile/${applicant._id}`}
                        className="flex items-center gap-1.5 px-3 py-2 bg-white/10 border border-white/20 rounded-xl hover:bg-white/20 transition-all text-white text-xs"
                      >
                        <ExternalLink size={13} /> View Profile
                      </Link>
                      <Link
                        to={`/messages/${applicant._id}`}
                        className="flex items-center gap-1.5 px-3 py-2 bg-white/20 border border-white/30 rounded-xl hover:bg-white/30 transition-all text-white text-xs font-medium"
                      >
                        Message
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>
          )}
        </div>
      </div>
      <Footer />
    </PageWrapper>
  );
}
