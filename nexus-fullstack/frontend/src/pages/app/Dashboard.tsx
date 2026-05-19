import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { Link } from 'react-router';
import { Briefcase, Users, MessageSquare, TrendingUp, ArrowRight, Bell, Bookmark } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import PageWrapper from '../../components/layout/PageWrapper';
import GlassCard from '../../components/shared/GlassCard';
import Footer from '../../components/layout/Footer';
import api from '../../lib/api';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Redirect recruiter to their own dashboard
  useEffect(() => {
    if (user?.role === 'recruiter') {
      navigate('/recruiter/dashboard', { replace: true });
    }
  }, [user?.role]);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loadingSugg, setLoadingSugg] = useState(true);

  useEffect(() => {
    api.users.getSuggestions().then(r => setSuggestions(r.suggestions || [])).catch(() => {}).finally(() => setLoadingSugg(false));
    api.notifications.list().then(r => setNotifications(r.notifications?.slice(0, 5) || [])).catch(() => {});
  }, []);

  const stats = [
    { label: 'Connections', value: user?.connections?.length || 0, icon: Users, link: '/network' },
    { label: 'Profile Views', value: user?.profileViews || 0, icon: TrendingUp, link: `/profile/${user?._id}` },
    { label: 'Messages', value: '—', icon: MessageSquare, link: '/messages' },
    { label: 'Saved Jobs', value: '—', icon: Bookmark, link: '/jobs' },
  ];

  return (
    <PageWrapper>
      <div className="pt-24 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">

          {/* Welcome */}
          <div className="mb-10">
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
              Welcome back, {user?.fullName?.split(' ')[0]} 👋
            </h1>
            <p className="text-white/70">Here's what's happening with your network today.</p>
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
            {/* Quick Actions */}
            <div className="lg:col-span-1 space-y-4">
              <GlassCard padding="p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Quick Actions</h3>
                <div className="space-y-3">
                  {[
                    { label: 'Search Jobs', icon: Briefcase, link: '/jobs', desc: 'Find your next role' },
                    { label: 'My Network', icon: Users, link: '/network', desc: 'Manage connections' },
                    { label: 'Messages', icon: MessageSquare, link: '/messages', desc: 'Check inbox' },
                    { label: 'Notifications', icon: Bell, link: '/notifications', desc: 'Stay up to date' },
                    { label: 'Groups', icon: Users, link: '/groups', desc: 'Join communities' },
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

              {/* Complete Profile prompt */}
              {!user?.headline && (
                <GlassCard padding="p-6" className="border-white/30">
                  <h3 className="text-base font-semibold text-white mb-2">Complete Your Profile</h3>
                  <p className="text-white/60 text-sm mb-4">Add a headline and skills to attract more connections and job opportunities.</p>
                  <Link to="/profile/edit" className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 rounded-full hover:bg-white/30 transition-all text-white text-sm font-medium border border-white/30">
                    Edit Profile <ArrowRight size={14} />
                  </Link>
                </GlassCard>
              )}
            </div>

            {/* People You May Know */}
            <div className="lg:col-span-1">
              <GlassCard padding="p-6">
                <h3 className="text-lg font-semibold text-white mb-4">People You May Know</h3>
                {loadingSugg ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map(i => (
                      <div key={i} className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-white/20 rounded-full animate-pulse" />
                        <div className="flex-1 space-y-1.5">
                          <div className="h-3 bg-white/20 rounded animate-pulse w-3/4" />
                          <div className="h-3 bg-white/10 rounded animate-pulse w-1/2" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : suggestions.length === 0 ? (
                  <p className="text-white/50 text-sm">No suggestions right now. Check back later!</p>
                ) : (
                  <div className="space-y-4">
                    {suggestions.slice(0, 5).map((s: any) => (
                      <div key={s._id} className="flex items-center gap-3">
                        <Link to={`/profile/${s._id}`} className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden hover:ring-2 hover:ring-white/40 transition-all">
                          {s.avatar ? <img src={s.avatar} alt={s.fullName} className="w-full h-full object-cover" /> : <span className="text-white text-sm font-semibold">{s.fullName?.[0]}</span>}
                        </Link>
                        <div className="flex-1 min-w-0">
                          <Link to={`/profile/${s._id}`} className="text-white text-sm font-medium hover:underline truncate block">{s.fullName}</Link>
                          <p className="text-white/50 text-xs truncate">{s.headline || s.location || 'Nexus member'}</p>
                        </div>
                        <button
                          onClick={() => api.network.connect(s._id).catch(() => {})}
                          className="px-3 py-1.5 bg-white/10 border border-white/20 rounded-full text-white text-xs hover:bg-white/20 transition-all flex-shrink-0"
                        >
                          Connect
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <Link to="/network" className="mt-4 text-white/60 hover:text-white text-sm flex items-center gap-1 transition-colors">
                  View all suggestions <ArrowRight size={14} />
                </Link>
              </GlassCard>
            </div>

            {/* Recent Notifications */}
            <div className="lg:col-span-1">
              <GlassCard padding="p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Recent Activity</h3>
                {notifications.length === 0 ? (
                  <div className="text-center py-6">
                    <Bell className="text-white/30 mx-auto mb-3" size={32} />
                    <p className="text-white/50 text-sm">No notifications yet. Start networking!</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {notifications.map((n: any) => (
                      <div key={n._id} className={`flex gap-3 p-3 rounded-xl transition-all ${n.isRead ? 'bg-white/5' : 'bg-white/15'}`}>
                        <div className="w-8 h-8 bg-white/20 rounded-full flex-shrink-0 flex items-center justify-center overflow-hidden">
                          {n.sender?.avatar ? <img src={n.sender.avatar} className="w-full h-full object-cover" /> : <span className="text-white text-xs font-semibold">{n.sender?.fullName?.[0] || '!'}</span>}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-white text-xs leading-relaxed">{n.message}</p>
                          <p className="text-white/40 text-xs mt-1">{new Date(n.createdAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                <Link to="/notifications" className="mt-4 text-white/60 hover:text-white text-sm flex items-center gap-1 transition-colors">
                  View all notifications <ArrowRight size={14} />
                </Link>
              </GlassCard>
            </div>
          </div>

          {/* CTA Banner */}
          <div className="mt-10 bg-white/10 backdrop-blur-xl rounded-3xl p-8 border border-white/20 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h3 className="text-xl font-bold text-white mb-1">Find your next opportunity</h3>
              <p className="text-white/70 text-sm">Thousands of new jobs posted this week across all categories.</p>
            </div>
            <Link to="/jobs" className="flex-shrink-0 px-6 py-3 bg-white/20 backdrop-blur-md rounded-full hover:bg-white/30 transition-all font-semibold border border-white/30 text-white flex items-center gap-2">
              Browse Jobs <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </div>
      <Footer />
    </PageWrapper>
  );
}
