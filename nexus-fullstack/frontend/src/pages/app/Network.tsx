import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Users, UserCheck, UserPlus, MapPin, Check, X } from 'lucide-react';
import PageWrapper from '../../components/layout/PageWrapper';
import GlassCard from '../../components/shared/GlassCard';
import Footer from '../../components/layout/Footer';
import api from '../../lib/api';

export default function Network() {
  const [tab, setTab] = useState<'connections' | 'requests' | 'suggestions'>('connections');
  const [connections, setConnections] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [sentConnects, setSentConnects] = useState<Set<string>>(new Set());

  useEffect(() => {
    Promise.all([
      api.network.connections(),
      api.network.requests(),
      api.users.getSuggestions(),
    ]).then(([c, r, s]) => {
      setConnections(c.connections || []);
      setRequests(r.requests || []);
      setSuggestions(s.suggestions || []);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const handleAccept = async (userId: string) => {
    await api.network.accept(userId).catch(() => {});
    setRequests(r => r.filter(u => u._id !== userId));
  };

  const handleDecline = async (userId: string) => {
    await api.network.remove(userId).catch(() => {});
    setRequests(r => r.filter(u => u._id !== userId));
  };

  const handleConnect = async (userId: string) => {
    await api.network.connect(userId).catch(() => {});
    setSentConnects(prev => new Set(prev).add(userId));
  };

  const tabs = [
    { id: 'connections', label: 'My Connections', count: connections.length, icon: UserCheck },
    { id: 'requests', label: 'Pending Requests', count: requests.length, icon: Users },
    { id: 'suggestions', label: 'People You May Know', count: suggestions.length, icon: UserPlus },
  ];

  const renderUser = (user: any, actions?: React.ReactNode) => (
    <div key={user._id} className="flex items-center gap-4 p-4 rounded-xl bg-white/10 hover:bg-white/15 transition-all">
      <Link to={`/profile/${user._id}`} className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden hover:ring-2 hover:ring-white/40">
        {user.avatar ? <img src={user.avatar} className="w-full h-full object-cover" /> : <span className="text-white font-semibold">{user.fullName?.[0]}</span>}
      </Link>
      <div className="flex-1 min-w-0">
        <Link to={`/profile/${user._id}`} className="text-white font-medium hover:underline block truncate">{user.fullName}</Link>
        <p className="text-white/60 text-sm truncate">{user.headline || 'Nexus member'}</p>
        {user.location && <div className="flex items-center gap-1 text-white/40 text-xs mt-0.5"><MapPin size={10} />{user.location}</div>}
      </div>
      {actions}
    </div>
  );

  return (
    <PageWrapper>
      <div className="pt-24 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold text-white mb-8">My Network</h1>

          {/* Tabs */}
          <div className="flex gap-2 flex-wrap mb-8">
            {tabs.map(({ id, label, count, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setTab(id as any)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-full border text-sm font-medium transition-all ${
                  tab === id ? 'bg-white/30 border-white/50 text-white' : 'bg-white/10 border-white/20 text-white/70 hover:bg-white/20'
                }`}
              >
                <Icon size={15} /> {label}
                {count > 0 && <span className={`px-2 py-0.5 rounded-full text-xs ${tab === id ? 'bg-white/30' : 'bg-white/10'}`}>{count}</span>}
              </button>
            ))}
          </div>

          {loading ? (
            <GlassCard><div className="flex items-center justify-center py-16"><div className="w-8 h-8 border-4 border-white/30 border-t-white rounded-full animate-spin" /></div></GlassCard>
          ) : (
            <GlassCard padding="p-6">
              {tab === 'connections' && (
                connections.length === 0 ? (
                  <div className="text-center py-12">
                    <Users className="text-white/30 mx-auto mb-3" size={40} />
                    <p className="text-white/60">You haven't connected with anyone yet.</p>
                    <button onClick={() => setTab('suggestions')} className="mt-4 px-4 py-2 bg-white/20 rounded-full text-white text-sm border border-white/30 hover:bg-white/30 transition-all">Find People to Connect</button>
                  </div>
                ) : (
                  <div className="grid sm:grid-cols-2 gap-3">
                    {connections.map(u => renderUser(u, (
                      <button onClick={() => api.network.remove(u._id)} className="px-3 py-1.5 bg-white/10 border border-white/20 rounded-full text-white/60 text-xs hover:bg-red-500/20 hover:border-red-400/30 hover:text-red-300 transition-all">Remove</button>
                    )))}
                  </div>
                )
              )}

              {tab === 'requests' && (
                requests.length === 0 ? (
                  <div className="text-center py-12">
                    <UserCheck className="text-white/30 mx-auto mb-3" size={40} />
                    <p className="text-white/60">No pending connection requests.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {requests.map(u => renderUser(u, (
                      <div className="flex gap-2 flex-shrink-0">
                        <button onClick={() => handleAccept(u._id)} className="p-2 bg-green-400/20 border border-green-400/30 rounded-xl text-green-300 hover:bg-green-400/30 transition-all">
                          <Check size={16} />
                        </button>
                        <button onClick={() => handleDecline(u._id)} className="p-2 bg-red-400/20 border border-red-400/30 rounded-xl text-red-300 hover:bg-red-400/30 transition-all">
                          <X size={16} />
                        </button>
                      </div>
                    )))}
                  </div>
                )
              )}

              {tab === 'suggestions' && (
                suggestions.length === 0 ? (
                  <div className="text-center py-12">
                    <UserPlus className="text-white/30 mx-auto mb-3" size={40} />
                    <p className="text-white/60">No suggestions right now. Check back later!</p>
                  </div>
                ) : (
                  <div className="grid sm:grid-cols-2 gap-3">
                    {suggestions.map(u => renderUser(u, (
                      <button
                        onClick={() => handleConnect(u._id)}
                        disabled={sentConnects.has(u._id)}
                        className={`px-3 py-1.5 rounded-full text-xs border transition-all flex-shrink-0 ${
                          sentConnects.has(u._id)
                            ? 'bg-green-400/20 border-green-400/30 text-green-300'
                            : 'bg-white/10 border-white/20 text-white hover:bg-white/20'
                        }`}
                      >
                        {sentConnects.has(u._id) ? 'Sent' : 'Connect'}
                      </button>
                    )))}
                  </div>
                )
              )}
            </GlassCard>
          )}
        </div>
      </div>
      <Footer />
    </PageWrapper>
  );
}
