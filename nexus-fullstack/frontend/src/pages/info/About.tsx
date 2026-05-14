import { useEffect, useState } from 'react';
import { Users, Globe, Briefcase, TrendingUp } from 'lucide-react';
import PageWrapper from '../../components/layout/PageWrapper';
import GlassCard from '../../components/shared/GlassCard';
import Footer from '../../components/layout/Footer';
import api from '../../lib/api';

export default function About() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    api.pages.about().then(setData).catch(() => {});
  }, []);

  const stats = data ? [
    { label: 'Members', value: data.stats.members, icon: Users },
    { label: 'Companies', value: data.stats.companies, icon: Briefcase },
    { label: 'Jobs Posted', value: data.stats.jobsPosted, icon: TrendingUp },
    { label: 'Countries', value: data.stats.countriesServed, icon: Globe },
  ] : [];

  return (
    <PageWrapper>
      <div className="pt-28 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">

          {/* Hero */}
          <div className="text-center mb-16">
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">About Nexus</h1>
            <p className="text-xl text-white/80 max-w-3xl mx-auto leading-relaxed">
              {data?.mission || 'Connecting professionals worldwide to create opportunities for meaningful career growth.'}
            </p>
          </div>

          {/* Stats */}
          {stats.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-16">
              {stats.map(({ label, value, icon: Icon }) => (
                <GlassCard key={label} padding="p-6" className="text-center">
                  <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-3">
                    <Icon className="text-white" size={24} />
                  </div>
                  <div className="text-3xl font-bold text-white mb-1">{value}</div>
                  <div className="text-white/60 text-sm">{label}</div>
                </GlassCard>
              ))}
            </div>
          )}

          {/* Mission */}
          <GlassCard className="mb-10 text-center" padding="p-10">
            <h2 className="text-3xl font-bold text-white mb-4">Our Mission</h2>
            <p className="text-white/80 text-lg leading-relaxed max-w-2xl mx-auto">
              We believe that the right connection can change your career — and your life.
              Nexus exists to make those connections easier, smarter, and more meaningful for professionals everywhere.
            </p>
          </GlassCard>

          {/* Team */}
          {data?.team && (
            <div className="mb-10">
              <h2 className="text-3xl font-bold text-white text-center mb-8">Meet the Team</h2>
              <div className="grid md:grid-cols-3 gap-6">
                {data.team.map((member: any) => (
                  <GlassCard key={member.name} padding="p-6" className="text-center">
                    <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold text-white">
                      {member.name[0]}
                    </div>
                    <h3 className="text-white font-semibold text-lg">{member.name}</h3>
                    <p className="text-white/60 text-sm mb-3">{member.role}</p>
                    <p className="text-white/70 text-sm leading-relaxed">{member.bio}</p>
                  </GlassCard>
                ))}
              </div>
            </div>
          )}

          {/* Values */}
          {data?.values && (
            <div>
              <h2 className="text-3xl font-bold text-white text-center mb-8">Our Values</h2>
              <div className="grid md:grid-cols-3 gap-6">
                {data.values.map((v: any) => (
                  <GlassCard key={v.title} padding="p-6">
                    <h3 className="text-white font-semibold text-lg mb-2">{v.title}</h3>
                    <p className="text-white/70 text-sm leading-relaxed">{v.description}</p>
                  </GlassCard>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </PageWrapper>
  );
}
