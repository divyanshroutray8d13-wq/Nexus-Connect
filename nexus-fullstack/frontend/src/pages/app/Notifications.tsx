// Notifications.tsx
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Bell, Check } from 'lucide-react';
import PageWrapper from '../../components/layout/PageWrapper';
import GlassCard from '../../components/shared/GlassCard';
import Footer from '../../components/layout/Footer';
import api from '../../lib/api';

export default function Notifications() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.notifications.list().then(r => {
      setNotifications(r.notifications || []);
      setUnreadCount(r.unreadCount || 0);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const markAllRead = async () => {
    await api.notifications.markAllRead().catch(() => {});
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    setUnreadCount(0);
  };

  const markRead = async (id: string) => {
    await api.notifications.markRead(id).catch(() => {});
    setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  return (
    <PageWrapper>
      <div className="pt-24 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-3xl font-bold text-white">Notifications {unreadCount > 0 && <span className="ml-2 px-3 py-1 bg-white/20 rounded-full text-base">{unreadCount}</span>}</h1>
            {unreadCount > 0 && (
              <button onClick={markAllRead} className="flex items-center gap-2 px-4 py-2 bg-white/10 border border-white/20 rounded-full text-white/80 hover:bg-white/20 text-sm transition-all">
                <Check size={14} /> Mark all read
              </button>
            )}
          </div>

          {loading ? (
            <GlassCard><div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-white/30 border-t-white rounded-full animate-spin" /></div></GlassCard>
          ) : notifications.length === 0 ? (
            <GlassCard className="text-center py-16">
              <Bell className="text-white/30 mx-auto mb-4" size={48} />
              <p className="text-white/60 text-lg">No notifications yet</p>
              <p className="text-white/40 text-sm mt-2">Connect with others to start getting updates</p>
            </GlassCard>
          ) : (
            <GlassCard padding="p-4">
              <div className="space-y-2">
                {notifications.map((n: any) => (
                  <div
                    key={n._id}
                    onClick={() => !n.isRead && markRead(n._id)}
                    className={`flex items-start gap-4 p-4 rounded-xl transition-all cursor-pointer ${n.isRead ? 'bg-white/5' : 'bg-white/15 hover:bg-white/20'}`}
                  >
                    <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden">
                      {n.sender?.avatar ? <img src={n.sender.avatar} className="w-full h-full object-cover" /> : <span className="text-white font-semibold text-sm">{n.sender?.fullName?.[0] || '!'}</span>}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm leading-relaxed">{n.message}</p>
                      <p className="text-white/40 text-xs mt-1">{new Date(n.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                      {n.link && <Link to={n.link} className="text-white/60 hover:text-white text-xs underline mt-1 block">View →</Link>}
                    </div>
                    {!n.isRead && <div className="w-2 h-2 bg-white rounded-full flex-shrink-0 mt-2" />}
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
