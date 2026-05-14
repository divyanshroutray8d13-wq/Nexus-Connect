import { useEffect, useState } from 'react';
import { Shield, Lock, Key, RefreshCw, Mail, AlertTriangle } from 'lucide-react';
import PageWrapper from '../../components/layout/PageWrapper';
import GlassCard from '../../components/shared/GlassCard';
import Footer from '../../components/layout/Footer';
import api from '../../lib/api';

const iconMap: Record<string, any> = {
  'Email Verification': Mail,
  'Two-Factor Authentication': Key,
  'JWT Authentication': RefreshCw,
  'OAuth 2.0': Shield,
  'Encrypted Passwords': Lock,
  'Rate Limiting': AlertTriangle,
  'HTTPS Only': Lock,
};

export default function Security() {
  const [data, setData] = useState<any>(null);
  useEffect(() => { api.pages.security().then(setData).catch(() => {}); }, []);

  return (
    <PageWrapper>
      <div className="pt-28 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-14">
            <div className="w-20 h-20 bg-white/20 rounded-3xl flex items-center justify-center mx-auto mb-6">
              <Shield className="text-white" size={40} />
            </div>
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-4">Security at Nexus</h1>
            <p className="text-xl text-white/80">Your data and privacy are our top priorities.</p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 mb-10">
            {data?.features?.map((f: any) => {
              const Icon = iconMap[f.name] || Shield;
              return (
                <GlassCard key={f.name} padding="p-6" className="hover:bg-white/15 transition-all">
                  <div className="flex gap-4">
                    <div className="w-11 h-11 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
                      <Icon className="text-white" size={20} />
                    </div>
                    <div>
                      <h3 className="text-white font-semibold mb-1">{f.name}</h3>
                      <p className="text-white/70 text-sm leading-relaxed">{f.description}</p>
                    </div>
                  </div>
                </GlassCard>
              );
            })}
          </div>

          <GlassCard padding="p-8" className="text-center">
            <h2 className="text-2xl font-bold text-white mb-3">Found a vulnerability?</h2>
            <p className="text-white/70 mb-2">{data?.bugBounty}</p>
            <a href={`mailto:${data?.vulnerabilityReport}`} className="inline-flex items-center gap-2 mt-4 px-6 py-3 bg-white/20 border border-white/30 rounded-full hover:bg-white/30 transition-all text-white font-medium">
              <Shield size={18} /> Report Vulnerability
            </a>
          </GlassCard>
        </div>
      </div>
      <Footer />
    </PageWrapper>
  );
}
