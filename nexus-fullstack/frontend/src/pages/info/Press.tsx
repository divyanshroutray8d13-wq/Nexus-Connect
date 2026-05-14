// Press.tsx
import { useEffect, useState } from 'react';
import { ExternalLink, Download } from 'lucide-react';
import PageWrapper from '../../components/layout/PageWrapper';
import GlassCard from '../../components/shared/GlassCard';
import Footer from '../../components/layout/Footer';
import api from '../../lib/api';

export default function Press() {
  const [data, setData] = useState<any>(null);
  useEffect(() => { api.pages.press().then(setData).catch(() => {}); }, []);

  return (
    <PageWrapper>
      <div className="pt-28 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-14">
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-4">Press & Media</h1>
            <p className="text-white/80 text-lg">News, coverage, and media resources</p>
          </div>

          <GlassCard className="mb-10 text-center" padding="p-8">
            <h2 className="text-xl font-bold text-white mb-3">Press Kit</h2>
            <p className="text-white/70 text-sm mb-5">{data?.pressKit?.description}</p>
            <div className="flex items-center justify-center gap-4">
              <a href={data?.pressKit?.downloadUrl || '#'} className="flex items-center gap-2 px-5 py-3 bg-white/20 border border-white/30 rounded-full hover:bg-white/30 transition-all text-white text-sm font-medium">
                <Download size={16} /> Download Press Kit
              </a>
              <a href={`mailto:${data?.contact}`} className="flex items-center gap-2 px-5 py-3 bg-white/10 border border-white/20 rounded-full hover:bg-white/20 transition-all text-white text-sm">
                Contact Press Team
              </a>
            </div>
          </GlassCard>

          {data?.mentions && (
            <div>
              <h2 className="text-2xl font-bold text-white mb-6">In the News</h2>
              <div className="space-y-4">
                {data.mentions.map((m: any, i: number) => (
                  <GlassCard key={i} padding="p-6" className="hover:bg-white/15 transition-all">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <span className="text-white/50 text-xs font-semibold uppercase tracking-wider">{m.publication}</span>
                        <h3 className="text-white font-medium mt-1 leading-snug">{m.headline}</h3>
                        <p className="text-white/50 text-xs mt-2">{new Date(m.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
                      </div>
                      <a href={m.url} className="text-white/50 hover:text-white transition-colors flex-shrink-0 mt-1">
                        <ExternalLink size={16} />
                      </a>
                    </div>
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
