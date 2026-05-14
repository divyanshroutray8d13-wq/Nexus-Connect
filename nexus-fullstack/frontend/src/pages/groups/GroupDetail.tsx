import { useEffect, useRef, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router';
import {
  Users, Lock, Globe, Heart, MessageCircle, Send, Plus,
  ArrowLeft, Shield, Settings, UserMinus, CheckCircle,
  Image, X, Trash2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import PageWrapper from '../../components/layout/PageWrapper';
import GlassCard from '../../components/shared/GlassCard';
import Footer from '../../components/layout/Footer';
import api from '../../lib/api';

// ─── Types ────────────────────────────────────────────────────────────────────
interface Post {
  _id: string;
  author: { _id: string; fullName: string; avatar?: string; headline?: string };
  content: string;
  image?: string;
  likes: any[];
  comments: Comment[];
  isLiked?: boolean;
  createdAt: string;
}

interface Comment {
  _id: string;
  author: { _id: string; fullName: string; avatar?: string };
  content: string;
  createdAt: string;
}

interface Group {
  _id: string;
  name: string;
  description: string;
  about?: string;
  category: string;
  privacy: string;
  coverImage?: string;
  avatar?: string;
  tags?: string[];
  rules?: { title: string; description?: string }[];
  members: any[];
  pendingRequests: any[];
  posts: Post[];
  memberCount: number;
  isMember: boolean;
  memberRole?: string;
  isPending?: boolean;
  createdBy: { _id: string; fullName: string; avatar?: string };
  totalPosts: number;
  createdAt: string;
}

// ─── Post Composer ────────────────────────────────────────────────────────────
function PostComposer({ user, groupId, onPost }: { user: any; groupId: string; onPost: (post: Post) => void }) {
  const [content, setContent] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { setError('Image must be under 5MB'); return; }
    const reader = new FileReader();
    reader.onload = () => setImagePreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() && !imagePreview) return;
    setPosting(true);
    setError('');
    try {
      const r = await api.groups.createPost(groupId, {
        content: content.trim(),
        image: imagePreview || undefined,
      });
      onPost(r.post);
      setContent('');
      setImagePreview(null);
    } catch (err: any) {
      setError(err.message || 'Failed to post');
    } finally {
      setPosting(false);
    }
  };

  return (
    <GlassCard padding="p-5" className="mb-5">
      <form onSubmit={handleSubmit}>
        <div className="flex gap-3">
          <Link to={`/profile/${user?._id}`} className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0 overflow-hidden">
            {user?.avatar
              ? <img src={user.avatar} className="w-full h-full object-cover" alt="" />
              : <span className="text-white font-semibold text-sm">{user?.fullName?.[0]}</span>}
          </Link>
          <div className="flex-1">
            <textarea
              value={content}
              onChange={e => setContent(e.target.value)}
              placeholder="Share something with the group..."
              rows={3}
              className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-white/40 transition-colors resize-none text-sm"
            />
            {imagePreview && (
              <div className="relative mt-2 rounded-xl overflow-hidden max-h-64">
                <img src={imagePreview} className="w-full object-cover max-h-64" alt="Preview" />
                <button
                  type="button"
                  onClick={() => setImagePreview(null)}
                  className="absolute top-2 right-2 w-7 h-7 bg-black/50 rounded-full flex items-center justify-center text-white hover:bg-black/70 transition-all"
                >
                  <X size={14} />
                </button>
              </div>
            )}
            {error && <p className="text-red-300 text-xs mt-2">{error}</p>}
            <div className="flex items-center justify-between mt-3">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="flex items-center gap-2 text-white/60 hover:text-white/90 transition-colors text-sm"
              >
                <Image size={16} /> Add Photo
              </button>
              <input ref={fileRef} type="file" accept="image/*" onChange={handleImage} className="hidden" />
              <button
                type="submit"
                disabled={posting || (!content.trim() && !imagePreview)}
                className="flex items-center gap-2 px-5 py-2 bg-white/20 border border-white/30 rounded-full hover:bg-white/30 transition-all text-white text-sm font-medium disabled:opacity-50"
              >
                {posting
                  ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  : <><Send size={14} /> Post</>}
              </button>
            </div>
          </div>
        </div>
      </form>
    </GlassCard>
  );
}

// ─── Post Card ────────────────────────────────────────────────────────────────
function PostCard({
  post, groupId, user, isMod, onDelete,
}: {
  post: Post; groupId: string; user: any; isMod: boolean; onDelete: (id: string) => void;
}) {
  const [liked, setLiked] = useState(post.isLiked || false);
  const [likeCount, setLikeCount] = useState(post.likes?.length || 0);
  const [comments, setComments] = useState<Comment[]>(post.comments || []);
  const [commentInput, setCommentInput] = useState('');
  const [showAllComments, setShowAllComments] = useState(false);
  const [sendingComment, setSendingComment] = useState(false);

  const handleLike = async () => {
    try {
      const r = await api.groups.likePost(groupId, post._id);
      setLiked(r.isLiked);
      setLikeCount(r.likes);
    } catch {}
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim() || sendingComment) return;
    setSendingComment(true);
    try {
      const r = await api.groups.commentPost(groupId, post._id, commentInput.trim());
      setComments(prev => [...prev, r.comment]);
      setCommentInput('');
    } catch {}
    setSendingComment(false);
  };

  const handleDelete = async () => {
    if (!confirm('Delete this post?')) return;
    try {
      await api.groups.deletePost(groupId, post._id);
      onDelete(post._id);
    } catch {}
  };

  const visibleComments = showAllComments ? comments : comments.slice(-2);
  const isAuthor = post.author?._id === user?._id;

  return (
    <GlassCard padding="p-5" className="mb-4">
      {/* Author */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <Link to={`/profile/${post.author?._id}`} className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center overflow-hidden flex-shrink-0">
            {post.author?.avatar
              ? <img src={post.author.avatar} className="w-full h-full object-cover" alt="" />
              : <span className="text-white font-semibold text-sm">{post.author?.fullName?.[0]}</span>}
          </Link>
          <div>
            <Link to={`/profile/${post.author?._id}`} className="text-white font-medium text-sm hover:underline">
              {post.author?.fullName}
            </Link>
            <p className="text-white/50 text-xs">{post.author?.headline} · {new Date(post.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</p>
          </div>
        </div>
        {(isAuthor || isMod) && (
          <button onClick={handleDelete} className="text-white/30 hover:text-red-300 transition-colors p-1">
            <Trash2 size={15} />
          </button>
        )}
      </div>

      {/* Content */}
      {post.content && (
        <p className="text-white/90 text-sm leading-relaxed whitespace-pre-line mb-3">{post.content}</p>
      )}
      {post.image && (
        <div className="rounded-xl overflow-hidden mb-3">
          <img src={post.image} className="w-full object-cover max-h-96" alt="Post image" />
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-5 pt-3 border-t border-white/10">
        <button
          onClick={handleLike}
          className={`flex items-center gap-1.5 text-sm transition-colors ${liked ? 'text-pink-300' : 'text-white/50 hover:text-pink-300'}`}
        >
          <Heart size={15} className={liked ? 'fill-pink-300' : ''} />
          {likeCount > 0 && <span>{likeCount}</span>}
          <span>{liked ? 'Liked' : 'Like'}</span>
        </button>
        <button
          onClick={() => setShowAllComments(true)}
          className="flex items-center gap-1.5 text-white/50 hover:text-white/80 text-sm transition-colors"
        >
          <MessageCircle size={15} />
          {comments.length > 0 ? `${comments.length} Comment${comments.length !== 1 ? 's' : ''}` : 'Comment'}
        </button>
      </div>

      {/* Comments */}
      {comments.length > 0 && (
        <div className="mt-3 space-y-2">
          {comments.length > 2 && !showAllComments && (
            <button onClick={() => setShowAllComments(true)} className="text-white/50 text-xs hover:text-white/80 transition-colors">
              View all {comments.length} comments
            </button>
          )}
          {visibleComments.map(c => (
            <div key={c._id} className="flex gap-2 items-start">
              <Link to={`/profile/${c.author?._id}`} className="w-7 h-7 rounded-full bg-white/20 flex-shrink-0 flex items-center justify-center overflow-hidden mt-0.5">
                {c.author?.avatar
                  ? <img src={c.author.avatar} className="w-full h-full object-cover" alt="" />
                  : <span className="text-white text-xs font-semibold">{c.author?.fullName?.[0]}</span>}
              </Link>
              <div className="bg-white/10 rounded-2xl px-3 py-2 flex-1">
                <span className="text-white/90 text-xs font-medium">{c.author?.fullName} </span>
                <span className="text-white/75 text-xs">{c.content}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Comment Input */}
      <form onSubmit={handleComment} className="flex gap-2 mt-3">
        <div className="w-7 h-7 rounded-full bg-white/20 flex-shrink-0 flex items-center justify-center overflow-hidden mt-1">
          {user?.avatar
            ? <img src={user.avatar} className="w-full h-full object-cover" alt="" />
            : <span className="text-white text-xs font-semibold">{user?.fullName?.[0]}</span>}
        </div>
        <div className="flex-1 flex gap-2">
          <input
            value={commentInput}
            onChange={e => setCommentInput(e.target.value)}
            placeholder="Write a comment..."
            className="flex-1 px-3 py-2 bg-white/10 border border-white/20 rounded-full text-white placeholder-white/40 focus:outline-none focus:border-white/40 text-xs transition-colors"
          />
          <button
            type="submit"
            disabled={!commentInput.trim() || sendingComment}
            className="px-3 py-2 bg-white/10 border border-white/20 rounded-full hover:bg-white/20 transition-all text-white disabled:opacity-40"
          >
            <Send size={13} />
          </button>
        </div>
      </form>
    </GlassCard>
  );
}

// ─── Main GroupDetail Component ───────────────────────────────────────────────
export default function GroupDetail() {
  const { groupId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [group, setGroup] = useState<Group | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'posts' | 'members' | 'about' | 'rules' | 'requests'>('posts');
  const [joining, setJoining] = useState(false);

  const fetchGroup = async () => {
    try {
      const r = await api.groups.get(groupId!);
      setGroup(r.group);
    } catch {
      navigate('/groups');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchGroup(); }, [groupId]);

  const handleJoin = async () => {
    setJoining(true);
    try {
      await api.groups.join(groupId!);
      await fetchGroup();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setJoining(false);
    }
  };

  const handleLeave = async () => {
    if (!confirm('Leave this group?')) return;
    try {
      await api.groups.leave(groupId!);
      await fetchGroup();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleNewPost = (post: Post) => {
    setGroup(prev => prev ? { ...prev, posts: [post, ...prev.posts] } : prev);
  };

  const handleDeletePost = (postId: string) => {
    setGroup(prev => prev ? { ...prev, posts: prev.posts.filter(p => p._id !== postId) } : prev);
  };

  const handleApprove = async (userId: string) => {
    await api.groups.approveRequest(groupId!, userId).catch(() => {});
    await fetchGroup();
  };

  const handleReject = async (userId: string) => {
    await api.groups.rejectRequest(groupId!, userId).catch(() => {});
    await fetchGroup();
  };

  const handleRemoveMember = async (userId: string) => {
    if (!confirm('Remove this member?')) return;
    await api.groups.removeMember(groupId!, userId).catch(() => {});
    await fetchGroup();
  };

  if (loading) return (
    <PageWrapper>
      <div className="pt-24 flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-4 border-white/30 border-t-white rounded-full animate-spin" />
      </div>
    </PageWrapper>
  );

  if (!group) return null;

  const isAdmin = group.memberRole === 'admin';
  const isMod = ['admin', 'moderator'].includes(group.memberRole || '');
  const activeMembers = group.members?.filter((m: any) => m.status === 'active') || [];

  const tabs = [
    { id: 'posts', label: 'Discussion' },
    { id: 'members', label: `Members (${group.memberCount})` },
    { id: 'about', label: 'About' },
    ...(group.rules && group.rules.length > 0 ? [{ id: 'rules', label: 'Rules' }] : []),
    ...(isMod && group.pendingRequests?.length > 0 ? [{ id: 'requests', label: `Requests (${group.pendingRequests.length})` }] : []),
  ];

  return (
    <PageWrapper>
      <div className="pt-16 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">

          {/* Cover */}
          <div className="h-48 bg-gradient-to-br from-indigo-500/40 via-purple-500/40 to-pink-500/40 rounded-3xl overflow-hidden mt-6 relative">
            {group.coverImage && <img src={group.coverImage} className="w-full h-full object-cover" alt="" />}
            <Link to="/groups" className="absolute top-4 left-4 w-9 h-9 bg-black/30 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-black/50 transition-all">
              <ArrowLeft size={16} />
            </Link>
            {isAdmin && (
              <Link to={`/groups/${groupId}/settings`} className="absolute top-4 right-4 w-9 h-9 bg-black/30 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-black/50 transition-all">
                <Settings size={16} />
              </Link>
            )}
          </div>

          {/* Header */}
          <GlassCard padding="p-6" className="-mt-6 relative z-10 mb-5">
            <div className="flex items-start gap-4 flex-wrap">
              <div className="w-16 h-16 bg-white/20 border-4 border-white/30 rounded-2xl flex items-center justify-center flex-shrink-0 overflow-hidden -mt-10">
                {group.avatar
                  ? <img src={group.avatar} className="w-full h-full object-cover" alt="" />
                  : <Users className="text-white" size={28} />}
              </div>
              <div className="flex-1 min-w-0">
                <h1 className="text-xl font-bold text-white">{group.name}</h1>
                <p className="text-white/70 text-sm mt-0.5 line-clamp-2">{group.description}</p>
                <div className="flex flex-wrap items-center gap-3 mt-2 text-white/50 text-xs">
                  {group.privacy === 'public' ? <Globe size={12} /> : <Lock size={12} />}
                  <span className="capitalize">{group.privacy}</span>
                  <span>·</span>
                  <Users size={12} />
                  <span>{group.memberCount} members</span>
                  <span className="capitalize px-2 py-0.5 bg-white/10 border border-white/15 rounded-full">{group.category}</span>
                </div>
                {group.tags && group.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {group.tags.map(t => (
                      <span key={t} className="text-white/50 text-xs">#{t}</span>
                    ))}
                  </div>
                )}
              </div>
              {/* Join/Leave */}
              <div className="flex-shrink-0">
                {!user ? (
                  <Link to="/login" className="px-5 py-2 bg-white/20 border border-white/30 rounded-full text-white text-sm font-medium hover:bg-white/30 transition-all">
                    Sign in to Join
                  </Link>
                ) : group.isMember ? (
                  <button onClick={handleLeave} className="px-5 py-2 bg-white/10 border border-white/20 rounded-full text-white/70 text-sm hover:bg-red-500/20 hover:border-red-400/30 hover:text-red-300 transition-all">
                    Leave
                  </button>
                ) : group.isPending ? (
                  <span className="px-5 py-2 bg-white/10 border border-white/20 rounded-full text-white/50 text-sm">
                    Pending
                  </span>
                ) : (
                  <button onClick={handleJoin} disabled={joining} className="px-5 py-2 bg-white/20 border border-white/30 rounded-full text-white text-sm font-medium hover:bg-white/30 transition-all disabled:opacity-60 flex items-center gap-2">
                    {joining ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Plus size={14} /> Join</>}
                  </button>
                )}
              </div>
            </div>
          </GlassCard>

          {/* Tabs */}
          <div className="flex gap-2 flex-wrap mb-5">
            {tabs.map(({ id, label }) => (
              <button
                key={id}
                onClick={() => setTab(id as any)}
                className={`px-4 py-2 rounded-full border text-sm font-medium transition-all ${tab === id ? 'bg-white/30 border-white/50 text-white' : 'bg-white/10 border-white/20 text-white/70 hover:bg-white/20'}`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* ── Posts Tab ─────────────────────────────────────────────────── */}
          {tab === 'posts' && (
            <>
              {group.isMember ? (
                <PostComposer user={user} groupId={groupId!} onPost={handleNewPost} />
              ) : (
                <GlassCard padding="p-5" className="mb-5 text-center">
                  {group.privacy !== 'public'
                    ? <><Lock className="text-white/40 mx-auto mb-2" size={24} /><p className="text-white/60 text-sm">Join this group to see and participate in discussions</p></>
                    : <p className="text-white/60 text-sm">Join the group to post and comment</p>}
                </GlassCard>
              )}

              {group.posts && group.posts.length > 0 ? (
                group.posts.map(post => (
                  <PostCard
                    key={post._id}
                    post={post}
                    groupId={groupId!}
                    user={user}
                    isMod={isMod}
                    onDelete={handleDeletePost}
                  />
                ))
              ) : (
                <GlassCard className="text-center py-12">
                  <MessageCircle className="text-white/30 mx-auto mb-3" size={36} />
                  <p className="text-white/60 text-sm">No posts yet. Start the discussion!</p>
                </GlassCard>
              )}
            </>
          )}

          {/* ── Members Tab ───────────────────────────────────────────────── */}
          {tab === 'members' && (
            <GlassCard padding="p-5">
              <div className="space-y-3">
                {activeMembers.map((member: any) => (
                  <div key={member.user?._id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/10 transition-all">
                    <Link to={`/profile/${member.user?._id}`} className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center overflow-hidden flex-shrink-0">
                      {member.user?.avatar
                        ? <img src={member.user.avatar} className="w-full h-full object-cover" alt="" />
                        : <span className="text-white font-semibold text-sm">{member.user?.fullName?.[0]}</span>}
                    </Link>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Link to={`/profile/${member.user?._id}`} className="text-white font-medium text-sm hover:underline truncate">
                          {member.user?.fullName}
                        </Link>
                        {member.role === 'admin' && (
                          <span className="px-2 py-0.5 bg-yellow-400/20 border border-yellow-400/30 text-yellow-300 text-xs rounded-full flex items-center gap-1">
                            <Shield size={9} /> Admin
                          </span>
                        )}
                        {member.role === 'moderator' && (
                          <span className="px-2 py-0.5 bg-blue-400/20 border border-blue-400/30 text-blue-300 text-xs rounded-full">Mod</span>
                        )}
                      </div>
                      <p className="text-white/50 text-xs truncate">{member.user?.headline}</p>
                    </div>
                    {isMod && member.user?._id !== user?._id && member.role !== 'admin' && (
                      <button onClick={() => handleRemoveMember(member.user?._id)} className="text-white/30 hover:text-red-300 transition-colors p-1">
                        <UserMinus size={15} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </GlassCard>
          )}

          {/* ── About Tab ─────────────────────────────────────────────────── */}
          {tab === 'about' && (
            <GlassCard padding="p-6">
              <h2 className="text-lg font-bold text-white mb-4">About {group.name}</h2>
              {group.about
                ? <p className="text-white/80 text-sm leading-relaxed whitespace-pre-line">{group.about}</p>
                : <p className="text-white/50 text-sm italic">No description yet.</p>}
              <div className="mt-6 pt-5 border-t border-white/10 grid sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-white/40 text-xs uppercase tracking-wider mb-1">Created by</p>
                  <Link to={`/profile/${group.createdBy?._id}`} className="text-white hover:underline font-medium">
                    {group.createdBy?.fullName}
                  </Link>
                </div>
                <div>
                  <p className="text-white/40 text-xs uppercase tracking-wider mb-1">Created</p>
                  <p className="text-white">{new Date(group.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</p>
                </div>
                <div>
                  <p className="text-white/40 text-xs uppercase tracking-wider mb-1">Privacy</p>
                  <p className="text-white capitalize">{group.privacy.replace('_', ' ')}</p>
                </div>
                <div>
                  <p className="text-white/40 text-xs uppercase tracking-wider mb-1">Posts</p>
                  <p className="text-white">{group.totalPosts}</p>
                </div>
              </div>
            </GlassCard>
          )}

          {/* ── Rules Tab ─────────────────────────────────────────────────── */}
          {tab === 'rules' && (
            <GlassCard padding="p-5">
              <h2 className="text-lg font-bold text-white mb-4">Group Rules</h2>
              <div className="space-y-3">
                {group.rules?.map((rule, i) => (
                  <div key={i} className="flex gap-4 p-4 bg-white/5 border border-white/10 rounded-xl">
                    <div className="w-7 h-7 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0 font-bold text-white text-sm">{i + 1}</div>
                    <div>
                      <h3 className="text-white font-semibold text-sm">{rule.title}</h3>
                      {rule.description && <p className="text-white/70 text-xs mt-1 leading-relaxed">{rule.description}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>
          )}

          {/* ── Requests Tab ──────────────────────────────────────────────── */}
          {tab === 'requests' && isMod && (
            <GlassCard padding="p-5">
              <h2 className="text-lg font-bold text-white mb-4">Join Requests ({group.pendingRequests?.length})</h2>
              {group.pendingRequests?.length === 0 ? (
                <p className="text-white/50 text-sm text-center py-6">No pending requests</p>
              ) : (
                <div className="space-y-3">
                  {group.pendingRequests?.map((req: any) => (
                    <div key={req._id || req} className="flex items-center gap-3 p-3 bg-white/5 rounded-xl">
                      <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0">
                        {req.fullName?.[0] || '?'}
                      </div>
                      <div className="flex-1">
                        <p className="text-white text-sm font-medium">{req.fullName || 'User'}</p>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => handleApprove(req._id || req)} className="flex items-center gap-1.5 px-3 py-1.5 bg-green-400/20 border border-green-400/30 rounded-full text-green-300 text-xs hover:bg-green-400/30 transition-all">
                          <CheckCircle size={12} /> Approve
                        </button>
                        <button onClick={() => handleReject(req._id || req)} className="px-3 py-1.5 bg-red-400/20 border border-red-400/30 rounded-full text-red-300 text-xs hover:bg-red-400/30 transition-all">
                          Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </GlassCard>
          )}
        </div>
      </div>
      <Footer />
    </PageWrapper>
  );
}
