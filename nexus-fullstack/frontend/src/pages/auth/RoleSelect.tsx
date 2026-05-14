import { Link } from 'react-router';
import { Briefcase, User, ArrowRight, Search, Building2 } from 'lucide-react';
import PageWrapper from '../../components/layout/PageWrapper';

export default function RoleSelect() {
  return (
    <PageWrapper showNav={false}>
      <div className="min-h-screen flex flex-col items-center justify-center px-4 py-16">
        <Link to="/" className="text-4xl font-bold text-white drop-shadow-lg mb-4">Nexus</Link>
        <p className="text-white/70 mb-12 text-lg">What brings you to Nexus?</p>

        <div className="grid sm:grid-cols-2 gap-6 w-full max-w-2xl">
          {/* Job Seeker */}
          <Link to="/register?role=seeker">
            <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-8 hover:bg-white/20 transition-all shadow-2xl group cursor-pointer h-full flex flex-col">
              <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Search className="text-white" size={32} />
              </div>
              <h2 className="text-2xl font-bold text-white mb-3">I'm a Job Seeker</h2>
              <p className="text-white/70 text-sm leading-relaxed flex-1">
                Find your next opportunity, connect with professionals, build your network and grow your career.
              </p>
              <div className="mt-6 flex items-center gap-2 text-white/80 text-sm font-medium group-hover:text-white transition-colors">
                Join as Job Seeker <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </Link>

          {/* Recruiter */}
          <Link to="/register?role=recruiter">
            <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-8 hover:bg-white/20 transition-all shadow-2xl group cursor-pointer h-full flex flex-col">
              <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Building2 className="text-white" size={32} />
              </div>
              <h2 className="text-2xl font-bold text-white mb-3">I'm a Recruiter</h2>
              <p className="text-white/70 text-sm leading-relaxed flex-1">
                Post jobs, find top talent, manage applicants and build your company's presence on Nexus.
              </p>
              <div className="mt-6 flex items-center gap-2 text-white/80 text-sm font-medium group-hover:text-white transition-colors">
                Join as Recruiter <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </Link>
        </div>

        <p className="mt-8 text-white/50 text-sm">
          Already have an account?{' '}
          <Link to="/login" className="text-white font-semibold hover:underline">Sign in</Link>
        </p>
      </div>
    </PageWrapper>
  );
}
