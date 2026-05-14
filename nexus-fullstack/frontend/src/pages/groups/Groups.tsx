import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Users, Search, Plus, Lock, Globe, BookOpen, Code, Briefcase, Palette, Heart, GraduationCap, TrendingUp } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import PageWrapper from '../../components/layout/PageWrapper';
import GlassCard from '../../components/shared/GlassCard';
import Footer from '../../components/layout/Footer';
import api from '../../lib/api';

const categories = [
  { id: '', label: 'All', icon: Globe },
  { id: 'technology', label: 'Technology', icon: Code },
  { id: 'business', label: 'Business', icon: Briefcase },
  { id: 'design', label: 'Design', icon: Palette },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'healthcare', label: 'Healthcare', icon: Heart },
  { id: 'science', label: 'Science', icon: BookOpen },
  { id: 'marketing', label: 'Marketing', icon: TrendingUp },
];

export default function Groups() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [groups, setGroups] = useState<any[]>([]);
  const [myGroups, setMyGroups] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [tab, setTab] = useState<'discover' | 'my-groups'>('discover');

  const fetchGroups = async (q = query, cat = category) => {
    setLoading(true);
    try {
      const params: any = {};
      if (q) params.q = q;
      if (cat) params.category = cat;
      const r = await api.groups.list(params);
      setGroups(r.groups || []);
    } catch { setGroups([]); }
    finally { setLoading(false); }
  };

  const fetchMyGroups = async () => {
    if (!isAuthenticated) return;
    try {
      const r = await api.groups.myGroups();
      setMyGroups(r.groups || []);
    } catch {}
  };

  useEffect(() => { fetchGroups(); fetchMyGroups(); }, []);

  const handleSearch = (e: React.FormEvent) => { e.preventDefault(); fetchGroups(); };
  const handleCategory = (cat: string) => { setCategory(cat); fetchGroups(query, cat); };

  const GroupCard = ({ group }: { group: any }) => (
    <Link to={`/groups/${group._id}`}>
      <GlassCard padding="p-0" className="hover:bg-white/15 transition-all overflow-hidden h-full flex flex-col">
        {/* Cover */}
        <div className="h-24 bg-gradient-to-br from-indigo-500/40 to-purple-500/40 relative flex-shrink-0">
          {group.coverImage && <img src={group.coverImage} className="w-full h-full object-cover" />}
          <div className="absolute bottom-0 left-4 translate-y-1/2 w-14 h-14 bg-white/20 backdrop-blur-xl border-2 border-white/30 rounded-2xl flex items-center justify-center overflow-hidden">
            {group.avatar ? <img src={group.avatar} className="w-full h-full object-cover" /> : <Users className="text-white" size={24} />}
          </div>
        </div>

        <div className="pt-10 p-5 flex flex-col flex-1">
          <div className="flex items-start justify-between gap-2 mb-2">
            <h3 className="text-white font-semibold text-base leading-snug line-clamp-1">{group.name}</h3>
            {group.privacy !== 'public' && (
              <Lock className="text-white/40 flex-shrink-0 mt-0.5" size={14} />
            )}
          </div>
          <p className="text-white/60 text-xs leading-relaxed line-clamp-2 mb-3 flex-1">{group.description}</p>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1 text-white/50 text-xs">
              <Users size={12} /> {group.memberCount || 0} members
            </div>
            <span className="px-2 py-0.5 bg-white/10 border border-white/20 rounded-full text-white/60 text-xs capitalize">{group.category}</span>
          </div>
          {group.isMember && (
            <div className="mt-3 pt-3 border-t border-white/10">
              <span className="text-green-300 text-xs font-medium">✓ Member</span>
            </div>
          )}
        </div>
      </GlassCard>
    </Link>
  );

  return (
    <PageWrapper>
      <div className="pt-24 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">

          {/* Header */}
          <div className="flex items-center justify-between flex-wrap gap-4 mb-8">
            <div>
              <h1 className="text-4xl font-bold text-white">Groups</h1>
              <p className="text-white/70 mt-1">Connect with professionals who share your interests</p>
            </div>
            {isAuthenticated && (
              <Link to="/groups/create" className="flex items-center gap-2 px-5 py-2.5 bg-white/20 border border-white/30 rounded-full hover:bg-white/30 transition-all text-white font-medium text-sm">
                <Plus size={16} /> Create Group
              </Link>
            )}
          </div>

          {/* Tabs */}
          {isAuthenticated && (
            <div className="flex gap-2 mb-8">
              {(['discover', 'my-groups'] as const).map(t => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`px-5 py-2.5 rounded-full border text-sm font-medium transition-all capitalize ${tab === t ? 'bg-white/30 border-white/50 text-white' : 'bg-white/10 border-white/20 text-white/70 hover:bg-white/20'}`}
                >
                  {t === 'my-groups' ? 'My Groups' : 'Discover'}
                </button>
              ))}
            </div>
          )}

          {tab === 'my-groups' ? (
            myGroups.length === 0 ? (
              <GlassCard className="text-center py-16">
                <Users className="text-white/30 mx-auto mb-4" size={48} />
                <p className="text-white/60 mb-4">You haven't joined any groups yet</p>
                <button onClick={() => setTab('discover')} className="px-6 py-3 bg-white/20 border border-white/30 rounded-full text-white hover:bg-white/30 transition-all">
                  Discover Groups
                </button>
              </GlassCard>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {myGroups.map(g => <GroupCard key={g._id} group={g} />)}
              </div>
            )
          ) : (
            <>
              {/* Search */}
              <GlassCard className="mb-6" padding="p-5">
                <form onSubmit={handleSearch} className="flex gap-3">
                  <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/50" size={18} />
                    <input
                      type="text"
                      value={query}
                      onChange={e => setQuery(e.target.value)}
                      placeholder="Search groups by name, topic, or keyword..."
                      className="w-full pl-11 pr-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-white/50 transition-colors"
                    />
                  </div>
                  <button type="submit" className="px-5 py-3 bg-white/20 border border-white/30 rounded-xl hover:bg-white/30 transition-all text-white font-medium text-sm">
                    Search
                  </button>
                </form>
              </GlassCard>

              {/* Category Pills */}
              <div className="flex gap-2 flex-wrap mb-8">
                {categories.map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    onClick={() => handleCategory(id)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-medium transition-all ${category === id ? 'bg-white/30 border-white/50 text-white' : 'bg-white/10 border-white/20 text-white/70 hover:bg-white/20'}`}
                  >
                    <Icon size={14} /> {label}
                  </button>
                ))}
              </div>

              {/* Groups Grid */}
              {loading ? (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                  {[1,2,3,4,5,6,7,8].map(i => (
                    <GlassCard key={i} padding="p-0" className="overflow-hidden">
                      <div className="h-24 bg-white/10 animate-pulse" />
                      <div className="p-5 space-y-3 pt-10">
                        <div className="h-4 bg-white/20 rounded animate-pulse w-3/4" />
                        <div className="h-3 bg-white/10 rounded animate-pulse" />
                        <div className="h-3 bg-white/10 rounded animate-pulse w-2/3" />
                      </div>
                    </GlassCard>
                  ))}
                </div>
              ) : groups.length === 0 ? (
                <GlassCard className="text-center py-16">
                  <Users className="text-white/30 mx-auto mb-4" size={48} />
                  <h3 className="text-white text-xl font-semibold mb-2">No groups found</h3>
                  <p className="text-white/60 text-sm mb-6">Try different keywords or create the group yourself!</p>
                  {isAuthenticated && (
                    <Link to="/groups/create" className="inline-flex items-center gap-2 px-6 py-3 bg-white/20 border border-white/30 rounded-full hover:bg-white/30 transition-all text-white font-medium">
                      <Plus size={16} /> Create Group
                    </Link>
                  )}
                </GlassCard>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                  {groups.map(g => <GroupCard key={g._id} group={g} />)}
                </div>
              )}
            </>
          )}
        </div>
      </div>
      <Footer />
    </PageWrapper>
  );
}
