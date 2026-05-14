// Privacy.tsx
import { useEffect, useState } from 'react';
import PageWrapper from '../../components/layout/PageWrapper';
import GlassCard from '../../components/shared/GlassCard';
import Footer from '../../components/layout/Footer';
import api from '../../lib/api';

export default function Privacy() {
  const [data, setData] = useState<any>(null);
  useEffect(() => { api.pages.privacy().then(setData).catch(() => {}); }, []);

  return (
    <PageWrapper>
      <div className="pt-28 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-5xl font-bold text-white mb-4">Privacy Policy</h1>
            {data?.lastUpdated && <p className="text-white/60 text-sm">Last updated: {new Date(data.lastUpdated).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>}
          </div>

          {data?.summary && (
            <GlassCard className="mb-6 border-white/30" padding="p-6">
              <p className="text-white font-medium text-base leading-relaxed">📋 {data.summary}</p>
            </GlassCard>
          )}

          <div className="space-y-4">
            {data?.sections?.map((s: any) => (
              <GlassCard key={s.title} padding="p-6">
                <h2 className="text-white font-semibold text-lg mb-3">{s.title}</h2>
                <p className="text-white/75 text-sm leading-relaxed">{s.content}</p>
              </GlassCard>
            ))}
          </div>

          {data?.contact && (
            <p className="text-center text-white/50 text-sm mt-8">
              Questions? Email us at <a href={`mailto:${data.contact}`} className="text-white hover:underline">{data.contact}</a>
            </p>
          )}
        </div>
      </div>
      <Footer />
    </PageWrapper>
  );
}
