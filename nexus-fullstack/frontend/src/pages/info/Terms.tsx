import { useEffect, useState } from 'react';
import PageWrapper from '../../components/layout/PageWrapper';
import GlassCard from '../../components/shared/GlassCard';
import Footer from '../../components/layout/Footer';
import api from '../../lib/api';

export default function Terms() {
  const [data, setData] = useState<any>(null);
  useEffect(() => { api.pages.terms().then(setData).catch(() => {}); }, []);

  return (
    <PageWrapper>
      <div className="pt-28 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-5xl font-bold text-white mb-4">Terms of Service</h1>
            {data?.lastUpdated && <p className="text-white/60 text-sm">Last updated: {new Date(data.lastUpdated).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>}
          </div>

          <div className="space-y-4">
            {data?.sections?.map((s: any, i: number) => (
              <GlassCard key={s.title} padding="p-6">
                <div className="flex gap-4">
                  <span className="text-white/30 font-bold text-2xl flex-shrink-0">{String(i + 1).padStart(2, '0')}</span>
                  <div>
                    <h2 className="text-white font-semibold text-lg mb-2">{s.title}</h2>
                    <p className="text-white/75 text-sm leading-relaxed">{s.content}</p>
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>

          {data?.contact && (
            <p className="text-center text-white/50 text-sm mt-8">
              Legal questions? Email <a href={`mailto:${data.contact}`} className="text-white hover:underline">{data.contact}</a>
            </p>
          )}
        </div>
      </div>
      <Footer />
    </PageWrapper>
  );
}
