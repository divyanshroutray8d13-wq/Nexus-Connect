import { useEffect, useState } from 'react';
import { MapPin, Briefcase, ArrowRight } from 'lucide-react';
import PageWrapper from '../../components/layout/PageWrapper';
import GlassCard from '../../components/shared/GlassCard';
import Footer from '../../components/layout/Footer';
import api from '../../lib/api';

export default function Careers() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    api.pages.careers().then(setData).catch(() => {});
  }, []);

  return (
    <PageWrapper>
      <div className="pt-28 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">

          <div className="text-center mb-14">
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-4">Careers at Nexus</h1>
            <p className="text-xl text-white/80 max-w-2xl mx-auto">
              {data?.tagline || "Help us connect the world's professionals"}
            </p>
          </div>

          {/* Culture */}
          <GlassCard className="mb-10 text-center" padding="p-10">
            <h2 className="text-2xl font-bold text-white mb-3">Our Culture</h2>
            <p className="text-white/80 leading-relaxed max-w-2xl mx-auto">{data?.culture}</p>
          </GlassCard>

          {/* Perks */}
          {data?.perks && (
            <div className="mb-12">
              <h2 className="text-3xl font-bold text-white text-center mb-8">Why Work Here</h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {data.perks.map((perk: string, i: number) => (
                  <GlassCard key={i} padding="p-5" className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0 text-white text-sm font-bold">✓</div>
                    <p className="text-white/80 text-sm leading-relaxed">{perk}</p>
                  </GlassCard>
                ))}
              </div>
            </div>
          )}

          {/* Open Roles */}
          {data?.openRoles && (
            <div>
              <h2 className="text-3xl font-bold text-white text-center mb-8">Open Positions</h2>
              <div className="space-y-4">
                {data.openRoles.map((role: any) => (
                  <GlassCard key={role.id} padding="p-6" className="hover:bg-white/15 transition-all">
                    <div className="flex items-center justify-between flex-wrap gap-4">
                      <div>
                        <h3 className="text-white font-semibold text-lg">{role.title}</h3>
                        <div className="flex items-center gap-4 mt-1 text-white/60 text-sm">
                          <span className="flex items-center gap-1"><Briefcase size={13} /> {role.team}</span>
                          <span className="flex items-center gap-1"><MapPin size={13} /> {role.location}</span>
                          <span className="px-2 py-0.5 bg-white/10 border border-white/20 rounded-full text-xs">{role.type}</span>
                        </div>
                      </div>
                      <a
                        href={`mailto:${data.applicationEmail}?subject=Application for ${role.title}`}
                        className="flex items-center gap-2 px-5 py-2.5 bg-white/20 border border-white/30 rounded-full hover:bg-white/30 transition-all text-white text-sm font-medium"
                      >
                        Apply Now <ArrowRight size={14} />
                      </a>
                    </div>
                  </GlassCard>
                ))}
              </div>
              <p className="text-center text-white/50 text-sm mt-6">
                Don't see a fit? Email us at{' '}
                <a href={`mailto:${data?.applicationEmail}`} className="text-white/80 hover:text-white underline">{data?.applicationEmail}</a>
              </p>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </PageWrapper>
  );
}
