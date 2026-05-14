// Feed.tsx
import { useEffect, useState } from 'react';
import { Heart, MessageCircle, Send, Plus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import PageWrapper from '../../components/layout/PageWrapper';
import GlassCard from '../../components/shared/GlassCard';
import Footer from '../../components/layout/Footer';
import api from '../../lib/api';
import { Link } from 'react-router';

export default function Feed() {
  const { user } = useAuth();
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newPost, setNewPost] = useState('');
  const [posting, setPosting] = useState(false);
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});

  useEffect(() => {
    api.posts.feed().then(r => setPosts(r.posts || [])).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const handlePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPost.trim()) return;
    setPosting(true);
    try {
      const r = await api.posts.create({ content: newPost });
      setPosts(prev => [r.post, ...prev]);
      setNewPost('');
    } catch {}
    setPosting(false);
  };

  const handleLike = async (postId: string) => {
    try {
      const r = await api.posts.like(postId);
      setPosts(prev => prev.map(p => p._id === postId ? { ...p, likes: Array(r.likes).fill(null), isLiked: r.isLiked } : p));
    } catch {}
  };

  const handleComment = async (postId: string) => {
    const content = commentInputs[postId];
    if (!content?.trim()) return;
    try {
      const r = await api.posts.comment(postId, content);
      setPosts(prev => prev.map(p => p._id === postId ? { ...p, comments: [...(p.comments || []), r.comment] } : p));
      setCommentInputs(prev => ({ ...prev, [postId]: '' }));
    } catch {}
  };

  return (
    <PageWrapper>
      <div className="pt-24 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto space-y-6">
          <h1 className="text-3xl font-bold text-white">Feed</h1>

          {/* Create Post */}
          <GlassCard padding="p-5">
            <form onSubmit={handlePost}>
              <div className="flex gap-3">
                <Link to={`/profile/${user?._id}`} className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden">
                  {user?.avatar ? <img src={user.avatar} className="w-full h-full object-cover" /> : <span className="text-white font-semibold">{user?.fullName?.[0]}</span>}
                </Link>
                <textarea
                  value={newPost}
                  onChange={e => setNewPost(e.target.value)}
                  placeholder="Share something with your network..."
                  rows={3}
                  className="flex-1 px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-white/50 transition-colors resize-none"
                />
              </div>
              <div className="flex justify-end mt-3">
                <button type="submit" disabled={!newPost.trim() || posting} className="px-6 py-2.5 bg-white/20 rounded-full hover:bg-white/30 transition-all font-semibold border border-white/30 text-white flex items-center gap-2 disabled:opacity-60 text-sm">
                  {posting ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Plus size={16} /> Post</>}
                </button>
              </div>
            </form>
          </GlassCard>

          {/* Posts */}
          {loading ? (
            [1,2,3].map(i => <GlassCard key={i} padding="p-6"><div className="animate-pulse space-y-3"><div className="h-4 bg-white/20 rounded w-1/3" /><div className="h-3 bg-white/10 rounded" /><div className="h-3 bg-white/10 rounded w-4/5" /></div></GlassCard>)
          ) : posts.length === 0 ? (
            <GlassCard className="text-center py-12">
              <p className="text-white/60">Nothing in your feed yet. Connect with more people!</p>
            </GlassCard>
          ) : (
            posts.map((post: any) => (
              <GlassCard key={post._id} padding="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <Link to={`/profile/${post.author?._id}`} className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center overflow-hidden">
                    {post.author?.avatar ? <img src={post.author.avatar} className="w-full h-full object-cover" /> : <span className="text-white font-semibold">{post.author?.fullName?.[0]}</span>}
                  </Link>
                  <div>
                    <Link to={`/profile/${post.author?._id}`} className="text-white font-medium hover:underline text-sm">{post.author?.fullName}</Link>
                    <p className="text-white/50 text-xs">{post.author?.headline} · {new Date(post.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
                <p className="text-white/90 text-sm leading-relaxed mb-4 whitespace-pre-line">{post.content}</p>
                <div className="flex items-center gap-4 pt-3 border-t border-white/10">
                  <button onClick={() => handleLike(post._id)} className={`flex items-center gap-1.5 text-sm transition-colors ${post.isLiked ? 'text-pink-300' : 'text-white/50 hover:text-pink-300'}`}>
                    <Heart size={16} className={post.isLiked ? 'fill-pink-300' : ''} /> {post.likes?.length || 0}
                  </button>
                  <div className="flex items-center gap-1.5 text-white/50 text-sm">
                    <MessageCircle size={16} /> {post.comments?.length || 0}
                  </div>
                </div>
                {/* Comments */}
                {post.comments?.slice(-2).map((c: any) => (
                  <div key={c._id} className="mt-3 flex gap-2">
                    <div className="w-7 h-7 bg-white/20 rounded-full flex-shrink-0 flex items-center justify-center text-xs text-white">{c.author?.fullName?.[0]}</div>
                    <div className="bg-white/10 rounded-xl px-3 py-2 flex-1">
                      <span className="text-white/80 text-xs font-medium">{c.author?.fullName} </span>
                      <span className="text-white/70 text-xs">{c.content}</span>
                    </div>
                  </div>
                ))}
                <div className="mt-3 flex gap-2">
                  <input
                    value={commentInputs[post._id] || ''}
                    onChange={e => setCommentInputs(prev => ({ ...prev, [post._id]: e.target.value }))}
                    onKeyDown={e => e.key === 'Enter' && handleComment(post._id)}
                    placeholder="Add a comment..."
                    className="flex-1 px-3 py-2 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-white/50 text-sm transition-colors"
                  />
                  <button onClick={() => handleComment(post._id)} className="p-2 bg-white/10 border border-white/20 rounded-xl hover:bg-white/20 transition-all text-white">
                    <Send size={15} />
                  </button>
                </div>
              </GlassCard>
            ))
          )}
        </div>
      </div>
      <Footer />
    </PageWrapper>
  );
}
