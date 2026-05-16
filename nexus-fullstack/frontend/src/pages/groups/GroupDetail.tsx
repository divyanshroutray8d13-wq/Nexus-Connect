import { useEffect, useRef, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router';
import {
  Users, Lock, Globe, Heart, MessageCircle, Send, Plus,
  ArrowLeft, Shield, Settings, UserMinus, CheckCircle,
  Image as ImageIcon, X, Trash2, Link2, Copy, Eye,
  ChevronDown, ChevronUp, MoreHorizontal,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import PageWrapper from '../../components/layout/PageWrapper';
import GlassCard from '../../components/shared/GlassCard';
import Footer from '../../components/layout/Footer';
import api from '../../lib/api';

// ─── Helpers ─────────────────────────────────────────────────────────────────
const formatDate = (d: string) =>
  new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

const timeAgo = (d: string) => {
  const diff = Date.now() - new Date(d).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(d);
};

// ─── Avatar ───────────────────────────────────────────────────────────────────
function Avatar({ user, size = 'md' }: { user: any; size?: 'sm' | 'md' | 'lg' }) {
  const s = size === 'sm' ? 'w-7 h-7 text-xs' : size === 'lg' ? 'w-12 h-12 text-base' : 'w-10 h-10 text-sm';
  return (
    <div className={`${s} rounded-full bg-white/20 flex items-center justify-center overflow-hidden flex-shrink-0`}>
      {user?.avatar
        ? <img src={user.avatar} className="w-full h-full object-cover" alt="" />
        : <span className="text-white font-semibold">{user?.fullName?.[0] || '?'}</span>}
    </div>
  );
}

// ─── Post Composer ────────────────────────────────────────────────────────────
function PostComposer({ user, groupId, onPost }: { user: any; groupId: string; onPost: (p: any) => void }) {
  const [content, setContent] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState('');
  const [focused, setFocused] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { setError('Image must be under 5MB'); return; }
    const reader = new FileReader();
    reader.onload = () => { setImage(reader.result as string); setError(''); };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() && !image) return;
    setPosting(true);
    setError('');
    try {
      const r = await api.groups.createPost(groupId, { content: content.trim(), image: image || undefined });
      onPost(r.post);
      setContent('');
      setImage(null);
      setFocused(false);
    } catch (err: any) {
      setError(err.message || 'Failed to post. Try again.');
    } finally {
      setPosting(false);
    }
  };

  return (
    <GlassCard padding="p-5" className="mb-5">
      <form onSubmit={handleSubmit}>
        <div className="flex gap-3">
          <Link to={`/profile/${user?._id}`}>
            <Avatar user={user} />
          </Link>
          <div className="flex-1 min-w-0">
            <textarea
              value={content}
              onChange={e => setContent(e.target.value)}
              onFocus={() => setFocused(true)}
              placeholder="Share something with the group..."
              rows={focused ? 4 : 2}
              className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-2xl text-white placeholder-white/40 focus:outline-none focus:border-white/40 transition-all resize-none text-sm leading-relaxed"
            />

            {/* Image Preview */}
            {image && (
              <div className="relative mt-3 rounded-xl overflow-hidden">
                <img src={image} className="w-full max-h-72 object-cover rounded-xl" alt="Preview" />
                <button
                  type="button"
                  onClick={() => setImage(null)}
                  className="absolute top-2 right-2 w-8 h-8 bg-black/60 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-black/80 transition-all"
                >
                  <X size={15} />
                </button>
              </div>
            )}

            {error && <p className="text-red-300 text-xs mt-2 pl-1">{error}</p>}

            {/* Actions */}
            {(focused || content || image) && (
              <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/10">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="flex items-center gap-2 px-3 py-2 text-white/60 hover:text-white hover:bg-white/10 rounded-xl transition-all text-sm"
                  >
                    <ImageIcon size={16} /> Photo
                  </button>
                  <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={handleImage} className="hidden" />
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => { setContent(''); setImage(null); setFocused(false); }}
                    className="px-4 py-2 text-white/60 hover:text-white text-sm transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={posting || (!content.trim() && !image)}
                    className="flex items-center gap-2 px-5 py-2 bg-white/25 border border-white/30 rounded-full hover:bg-white/35 transition-all text-white text-sm font-semibold disabled:opacity-40"
                  >
                    {posting
                      ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      : <><Send size={13} /> Post</>}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </form>
    </GlassCard>
  );
}

// ─── Comment Item ──────────────────────────────────────────────────────────────
function CommentItem({ comment, currentUserId }: { comment: any; currentUserId?: string }) {
  return (
    <div className="flex gap-2 items-start group">
      <Link to={`/profile/${comment.author?._id}`}>
        <Avatar user={comment.author} size="sm" />
      </Link>
      <div className="flex-1 min-w-0">
        <div className="bg-white/10 rounded-2xl rounded-tl-sm px-4 py-2.5 inline-block max-w-full">
          <Link to={`/profile/${comment.author?._id}`} className="text-white text-xs font-semibold hover:underline block mb-0.5">
            {comment.author?.fullName}
          </Link>
          <p className="text-white/85 text-sm leading-relaxed break-words">{comment.content}</p>
        </div>
        <p className="text-white/35 text-xs mt-1 pl-1">{timeAgo(comment.createdAt)}</p>
      </div>
    </div>
  );
}

// ─── Post Card ────────────────────────────────────────────────────────────────
function PostCard({
  post, groupId, currentUser, isMod,
  onDelete, onLike,
}: {
  post: any; groupId: string; currentUser: any; isMod: boolean;
  onDelete: (id: string) => void; onLike: (id: string, liked: boolean, count: number) => void;
}) {
  const [liked, setLiked] = useState(
    post.likes?.some((l: any) => (l._id || l) === currentUser?._id) || false
  );
  const [likeCount, setLikeCount] = useState(post.likes?.length || 0);
  const [comments, setComments] = useState<any[]>(post.comments || []);
  const [commentInput, setCommentInput] = useState('');
  const [sendingComment, setSendingComment] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [showAllComments, setShowAllComments] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [imageExpanded, setImageExpanded] = useState(false);
  const isAuthor = post.author?._id === currentUser?._id;

  const handleLike = async () => {
    const newLiked = !liked;
    const newCount = newLiked ? likeCount + 1 : likeCount - 1;
    setLiked(newLiked);
    setLikeCount(newCount);
    try {
      const r = await api.groups.likePost(groupId, post._id);
      setLiked(r.isLiked);
      setLikeCount(r.likes);
      onLike(post._id, r.isLiked, r.likes);
    } catch {
      setLiked(!newLiked);
      setLikeCount(likeCount);
    }
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim() || sendingComment) return;
    setSendingComment(true);
    try {
      const r = await api.groups.commentPost(groupId, post._id, commentInput.trim());
      setComments(prev => [...prev, r.comment]);
      setCommentInput('');
      setShowComments(true);
      setShowAllComments(true);
    } catch {}
    setSendingComment(false);
  };

  const handleDelete = async () => {
    setShowMenu(false);
    if (!confirm('Delete this post?')) return;
    try {
      await api.groups.deletePost(groupId, post._id);
      onDelete(post._id);
    } catch {}
  };

  const visibleComments = showAllComments ? comments : comments.slice(-3);

  return (
    <GlassCard padding="p-0" className="mb-4 overflow-hidden">
      {/* Post Header */}
      <div className="flex items-start justify-between px-5 pt-5 pb-3">
        <div className="flex items-center gap-3">
          <Link to={`/profile/${post.author?._id}`}>
            <Avatar user={post.author} />
          </Link>
          <div>
            <Link to={`/profile/${post.author?._id}`} className="text-white font-semibold text-sm hover:underline">
              {post.author?.fullName}
            </Link>
            {post.author?.headline && (
              <p className="text-white/50 text-xs truncate max-w-xs">{post.author.headline}</p>
            )}
            <p className="text-white/40 text-xs">{timeAgo(post.createdAt)}</p>
          </div>
        </div>

        {(isAuthor || isMod) && (
          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-2 text-white/40 hover:text-white hover:bg-white/10 rounded-xl transition-all"
            >
              <MoreHorizontal size={18} />
            </button>
            {showMenu && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
                <div className="absolute right-0 top-10 z-50 bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl overflow-hidden shadow-xl min-w-[140px]">
                  <button
                    onClick={handleDelete}
                    className="w-full flex items-center gap-3 px-4 py-3 text-red-300 text-sm hover:bg-red-500/10 transition-all"
                  >
                    <Trash2 size={14} /> Delete Post
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Post Content */}
      {post.content && (
        <div className="px-5 pb-3">
          <p className="text-white/90 text-sm leading-relaxed whitespace-pre-line">{post.content}</p>
        </div>
      )}

      {/* Post Image */}
      {post.image && (
        <div
          className="cursor-zoom-in"
          onClick={() => setImageExpanded(true)}
        >
          <img
            src={post.image}
            className="w-full max-h-[480px] object-cover"
            alt="Post"
          />
        </div>
      )}

      {/* Expanded Image Modal */}
      {imageExpanded && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setImageExpanded(false)}
        >
          <img src={post.image} className="max-w-full max-h-full rounded-2xl object-contain" alt="Full size" />
          <button className="absolute top-4 right-4 w-10 h-10 bg-white/10 rounded-full flex items-center justify-center text-white">
            <X size={20} />
          </button>
        </div>
      )}

      {/* Stats row */}
      {(likeCount > 0 || comments.length > 0) && (
        <div className="flex items-center justify-between px-5 py-2 border-t border-white/10 text-white/50 text-xs">
          {likeCount > 0 && (
            <span className="flex items-center gap-1.5">
              <span className="w-4 h-4 bg-pink-500/80 rounded-full flex items-center justify-center">
                <Heart size={9} className="fill-white text-white" />
              </span>
              {likeCount}
            </span>
          )}
          {comments.length > 0 && (
            <button
              onClick={() => { setShowComments(true); setShowAllComments(true); }}
              className="ml-auto hover:text-white transition-colors"
            >
              {comments.length} comment{comments.length !== 1 ? 's' : ''}
            </button>
          )}
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex items-center border-t border-white/10 mx-2">
        <button
          onClick={handleLike}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl transition-all text-sm font-medium ${
            liked ? 'text-pink-300' : 'text-white/60 hover:text-white hover:bg-white/5'
          }`}
        >
          <Heart size={16} className={liked ? 'fill-pink-300' : ''} />
          {liked ? 'Liked' : 'Like'}
        </button>
        <div className="w-px h-5 bg-white/10" />
        <button
          onClick={() => { setShowComments(!showComments); if (!showComments) setShowAllComments(true); }}
          className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-white/60 hover:text-white hover:bg-white/5 transition-all text-sm font-medium"
        >
          <MessageCircle size={16} />
          Comment
        </button>
      </div>

      {/* Comments Section */}
      {showComments && (
        <div className="px-5 pb-4 pt-3 border-t border-white/10 space-y-3">
          {/* View more */}
          {!showAllComments && comments.length > 3 && (
            <button
              onClick={() => setShowAllComments(true)}
              className="text-white/50 hover:text-white text-xs transition-colors flex items-center gap-1"
            >
              <ChevronDown size={13} /> View all {comments.length} comments
            </button>
          )}

          {visibleComments.map((c: any) => (
            <CommentItem key={c._id} comment={c} currentUserId={currentUser?._id} />
          ))}

          {showAllComments && comments.length > 3 && (
            <button
              onClick={() => setShowAllComments(false)}
              className="text-white/50 hover:text-white text-xs transition-colors flex items-center gap-1"
            >
              <ChevronUp size={13} /> Show less
            </button>
          )}

          {/* Comment Input */}
          {currentUser && (
            <form onSubmit={handleComment} className="flex gap-2 items-center mt-2">
              <Avatar user={currentUser} size="sm" />
              <div className="flex-1 flex gap-2">
                <input
                  value={commentInput}
                  onChange={e => setCommentInput(e.target.value)}
                  placeholder="Write a comment..."
                  className="flex-1 px-4 py-2.5 bg-white/10 border border-white/20 rounded-full text-white placeholder-white/40 focus:outline-none focus:border-white/40 text-sm transition-colors"
                />
                <button
                  type="submit"
                  disabled={!commentInput.trim() || sendingComment}
                  className="w-9 h-9 bg-white/15 border border-white/20 rounded-full flex items-center justify-center hover:bg-white/25 transition-all text-white disabled:opacity-40"
                >
                  {sendingComment
                    ? <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    : <Send size={13} />}
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </GlassCard>
  );
}

// ─── Invite Link Card ─────────────────────────────────────────────────────────
function InviteLinkCard({ groupId, isAdmin }: { groupId: string; isAdmin: boolean }) {
  const [copied, setCopied] = useState(false);
  const inviteUrl = `${window.location.origin}/groups/${groupId}`;

  const copy = () => {
    navigator.clipboard.writeText(inviteUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  if (!isAdmin) return null;

  return (
    <GlassCard padding="p-5" className="mb-5">
      <h3 className="text-white font-semibold text-sm mb-2 flex items-center gap-2">
        <Link2 size={15} /> Invite Link
      </h3>
      <p className="text-white/50 text-xs mb-3">Share this link to invite people to join the group</p>
      <div className="flex gap-2">
        <div className="flex-1 px-3 py-2.5 bg-white/10 border border-white/20 rounded-xl text-white/70 text-xs truncate font-mono">
          {inviteUrl}
        </div>
        <button
          onClick={copy}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-medium transition-all ${
            copied
              ? 'bg-green-400/20 border-green-400/30 text-green-300'
              : 'bg-white/10 border-white/20 text-white hover:bg-white/20'
          }`}
        >
          {copied ? <><CheckCircle size={13} /> Copied!</> : <><Copy size={13} /> Copy</>}
        </button>
      </div>
    </GlassCard>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function GroupDetail() {
  const { groupId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [group, setGroup] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [tab, setTab] = useState<'posts' | 'members' | 'about' | 'rules' | 'requests'>('posts');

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
      const r = await api.groups.join(groupId!);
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

  const handleNewPost = (post: any) => {
    setGroup((prev: any) => prev ? { ...prev, posts: [post, ...prev.posts] } : prev);
  };

  const handleDeletePost = (postId: string) => {
    setGroup((prev: any) => prev ? { ...prev, posts: prev.posts.filter((p: any) => p._id !== postId) } : prev);
  };

  const handleLikePost = (postId: string, liked: boolean, count: number) => {
    setGroup((prev: any) => prev ? {
      ...prev,
      posts: prev.posts.map((p: any) => p._id === postId ? { ...p, likeCount: count } : p),
    } : prev);
  };

  const handleApprove = async (userId: string) => {
    await api.groups.approveRequest(groupId!, userId).catch(() => {});
    await fetchGroup();
  };

  const handleReject = async (userId: string) => {
    await api.groups.rejectRequest(groupId!, userId).catch(() => {});
    await fetchGroup();
  };

  const handleRemoveMember = async (memberId: string) => {
    if (!confirm('Remove this member from the group?')) return;
    await api.groups.removeMember(groupId!, memberId).catch(() => {});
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
  const isMember = group.isMember;
  const isPublic = group.privacy === 'public';
  const activeMembers = group.members?.filter((m: any) => m.status === 'active') || [];

  const tabs = [
    { id: 'posts', label: 'Discussion' },
    { id: 'members', label: `Members (${group.memberCount || 0})` },
    { id: 'about', label: 'About' },
    ...(group.rules?.length > 0 ? [{ id: 'rules', label: 'Rules' }] : []),
    ...(isMod && group.pendingRequests?.length > 0
      ? [{ id: 'requests', label: `Requests (${group.pendingRequests.length})` }]
      : []),
  ];

  return (
    <PageWrapper>
      <div className="pt-16 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">

          {/* Cover */}
          <div className="h-48 md:h-56 bg-gradient-to-br from-indigo-500/40 via-purple-600/40 to-pink-500/40 rounded-3xl overflow-hidden mt-6 relative">
            {group.coverImage && <img src={group.coverImage} className="w-full h-full object-cover" alt="" />}
            <Link to="/groups" className="absolute top-4 left-4 w-9 h-9 bg-black/30 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-black/50 transition-all">
              <ArrowLeft size={16} />
            </Link>
            {isAdmin && (
              <button className="absolute top-4 right-4 w-9 h-9 bg-black/30 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-black/50 transition-all">
                <Settings size={16} />
              </button>
            )}
          </div>

          {/* Group Header */}
          <GlassCard padding="p-5" className="-mt-6 relative z-10 mb-5">
            <div className="flex items-start gap-4 flex-wrap">
              <div className="w-16 h-16 bg-white/20 border-4 border-white/30 rounded-2xl flex items-center justify-center flex-shrink-0 overflow-hidden -mt-10">
                {group.avatar
                  ? <img src={group.avatar} className="w-full h-full object-cover" alt="" />
                  : <Users className="text-white" size={26} />}
              </div>

              <div className="flex-1 min-w-0">
                <h1 className="text-xl font-bold text-white">{group.name}</h1>
                <p className="text-white/70 text-sm mt-0.5 line-clamp-2">{group.description}</p>
                <div className="flex flex-wrap items-center gap-3 mt-2 text-white/50 text-xs">
                  <span className="flex items-center gap-1">
                    {isPublic ? <Globe size={11} /> : <Lock size={11} />}
                    <span className="capitalize">{group.privacy.replace('_', ' ')}</span>
                  </span>
                  <span>·</span>
                  <span className="flex items-center gap-1"><Users size={11} /> {group.memberCount} members</span>
                  <span className="capitalize px-2 py-0.5 bg-white/10 border border-white/15 rounded-full">{group.category}</span>
                </div>
                {group.tags?.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {group.tags.map((t: string) => (
                      <span key={t} className="text-white/40 text-xs">#{t}</span>
                    ))}
                  </div>
                )}
              </div>

              {/* Join / Leave Button */}
              <div className="flex-shrink-0 self-start">
                {!user ? (
                  <Link to="/login" className="px-5 py-2 bg-white/20 border border-white/30 rounded-full text-white text-sm font-medium hover:bg-white/30 transition-all">
                    Sign in to Join
                  </Link>
                ) : isMember ? (
                  <button
                    onClick={handleLeave}
                    className="px-5 py-2 bg-green-400/20 border border-green-400/30 rounded-full text-green-300 text-sm font-medium hover:bg-red-500/20 hover:border-red-400/30 hover:text-red-300 transition-all flex items-center gap-2"
                  >
                    <CheckCircle size={14} /> Joined
                  </button>
                ) : group.isPending ? (
                  <span className="px-5 py-2 bg-white/10 border border-white/20 rounded-full text-white/50 text-sm">
                    Request Pending
                  </span>
                ) : (
                  <button
                    onClick={handleJoin}
                    disabled={joining}
                    className="px-5 py-2 bg-white/20 border border-white/30 rounded-full text-white text-sm font-medium hover:bg-white/30 transition-all disabled:opacity-60 flex items-center gap-2"
                  >
                    {joining
                      ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      : <><Plus size={14} /> Join Group</>}
                  </button>
                )}
              </div>
            </div>
          </GlassCard>

          {/* Tabs */}
          <div className="flex gap-2 flex-wrap mb-5 overflow-x-auto pb-1">
            {tabs.map(({ id, label }) => (
              <button
                key={id}
                onClick={() => setTab(id as any)}
                className={`px-4 py-2 rounded-full border text-sm font-medium transition-all whitespace-nowrap ${
                  tab === id
                    ? 'bg-white/30 border-white/50 text-white'
                    : 'bg-white/10 border-white/20 text-white/70 hover:bg-white/20'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* ═══════════════ DISCUSSION TAB ══════════════════════════════════ */}
          {tab === 'posts' && (
            <>
              {/* Invite link for admins */}
              {isAdmin && <InviteLinkCard groupId={groupId!} isAdmin={isAdmin} />}

              {/* Composer — members only */}
              {isMember ? (
                <PostComposer user={user} groupId={groupId!} onPost={handleNewPost} />
              ) : (
                <GlassCard padding="p-5" className="mb-5">
                  {!isPublic ? (
                    <div className="text-center py-4">
                      <Lock className="text-white/40 mx-auto mb-2" size={28} />
                      <p className="text-white font-medium text-sm mb-1">This is a private group</p>
                      <p className="text-white/60 text-xs mb-4">Join to see and participate in discussions</p>
                      {user && !group.isPending && (
                        <button
                          onClick={handleJoin}
                          disabled={joining}
                          className="px-5 py-2.5 bg-white/20 border border-white/30 rounded-full text-white text-sm font-medium hover:bg-white/30 transition-all"
                        >
                          Request to Join
                        </button>
                      )}
                      {group.isPending && (
                        <p className="text-white/50 text-xs">Your join request is pending approval</p>
                      )}
                    </div>
                  ) : (
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-white/10 border border-white/20 flex items-center justify-center">
                        {user?.avatar
                          ? <img src={user.avatar} className="w-full h-full object-cover rounded-full" alt="" />
                          : <Eye size={16} className="text-white/50" />}
                      </div>
                      <div className="flex-1 px-4 py-3 bg-white/10 border border-white/20 rounded-2xl text-white/40 text-sm cursor-pointer" onClick={handleJoin}>
                        Join the group to start posting...
                      </div>
                    </div>
                  )}
                </GlassCard>
              )}

              {/* Posts Feed */}
              {group.posts?.length === 0 ? (
                <GlassCard className="text-center py-14">
                  <MessageCircle className="text-white/25 mx-auto mb-3" size={40} />
                  <p className="text-white/60 font-medium">No posts yet</p>
                  <p className="text-white/40 text-sm mt-1">
                    {isMember ? 'Be the first to start a discussion!' : 'Join to start participating'}
                  </p>
                </GlassCard>
              ) : (
                <>
                  {/* Non-members see posts for public groups but can't interact */}
                  {!isMember && !isPublic ? (
                    <GlassCard className="text-center py-10">
                      <Lock className="text-white/30 mx-auto mb-3" size={32} />
                      <p className="text-white/60 text-sm">Join this group to see discussions</p>
                    </GlassCard>
                  ) : (
                    group.posts.map((post: any) => (
                      <PostCard
                        key={post._id}
                        post={post}
                        groupId={groupId!}
                        currentUser={isMember ? user : null}
                        isMod={isMod}
                        onDelete={handleDeletePost}
                        onLike={handleLikePost}
                      />
                    ))
                  )}
                </>
              )}
            </>
          )}

          {/* ═══════════════ MEMBERS TAB ══════════════════════════════════════ */}
          {tab === 'members' && (
            <GlassCard padding="p-5">
              {/* Search */}
              <h2 className="text-base font-bold text-white mb-4">
                {activeMembers.length} Member{activeMembers.length !== 1 ? 's' : ''}
              </h2>
              <div className="space-y-2">
                {activeMembers.map((member: any) => {
                  const u = member.user;
                  return (
                    <div key={u?._id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/10 transition-all">
                      <Link to={`/profile/${u?._id}`}>
                        <Avatar user={u} />
                      </Link>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Link to={`/profile/${u?._id}`} className="text-white font-medium text-sm hover:underline truncate">
                            {u?.fullName}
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
                        <p className="text-white/50 text-xs truncate">{u?.headline || 'Nexus member'}</p>
                      </div>
                      {isMod && u?._id !== user?._id && member.role !== 'admin' && (
                        <button
                          onClick={() => handleRemoveMember(u?._id)}
                          className="p-2 text-white/30 hover:text-red-300 transition-colors rounded-lg hover:bg-red-500/10"
                          title="Remove member"
                        >
                          <UserMinus size={15} />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </GlassCard>
          )}

          {/* ═══════════════ ABOUT TAB ════════════════════════════════════════ */}
          {tab === 'about' && (
            <GlassCard padding="p-6">
              <h2 className="text-lg font-bold text-white mb-4">About {group.name}</h2>
              {group.about
                ? <p className="text-white/80 text-sm leading-relaxed whitespace-pre-line">{group.about}</p>
                : <p className="text-white/40 text-sm italic">No detailed description provided.</p>}
              <div className="mt-6 pt-5 border-t border-white/10 grid sm:grid-cols-2 gap-5">
                {[
                  { label: 'Created by', value: group.createdBy?.fullName, link: `/profile/${group.createdBy?._id}` },
                  { label: 'Created', value: formatDate(group.createdAt) },
                  { label: 'Privacy', value: group.privacy.replace('_', ' '), capitalize: true },
                  { label: 'Total Posts', value: String(group.totalPosts || 0) },
                ].map(({ label, value, link, capitalize }) => (
                  <div key={label}>
                    <p className="text-white/40 text-xs uppercase tracking-wider mb-1">{label}</p>
                    {link
                      ? <Link to={link} className="text-white font-medium hover:underline text-sm">{value}</Link>
                      : <p className={`text-white text-sm font-medium ${capitalize ? 'capitalize' : ''}`}>{value}</p>}
                  </div>
                ))}
              </div>
            </GlassCard>
          )}

          {/* ═══════════════ RULES TAB ════════════════════════════════════════ */}
          {tab === 'rules' && (
            <GlassCard padding="p-5">
              <h2 className="text-lg font-bold text-white mb-4">Community Rules</h2>
              <div className="space-y-3">
                {group.rules?.map((rule: any, i: number) => (
                  <div key={i} className="flex gap-4 p-4 bg-white/5 border border-white/10 rounded-xl">
                    <div className="w-8 h-8 bg-white/15 rounded-lg flex items-center justify-center flex-shrink-0 font-bold text-white text-sm">
                      {i + 1}
                    </div>
                    <div>
                      <h3 className="text-white font-semibold text-sm">{rule.title}</h3>
                      {rule.description && (
                        <p className="text-white/65 text-xs mt-1 leading-relaxed">{rule.description}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>
          )}

          {/* ═══════════════ REQUESTS TAB (admin/mod only) ════════════════════ */}
          {tab === 'requests' && isMod && (
            <GlassCard padding="p-5">
              <h2 className="text-lg font-bold text-white mb-4">
                Pending Requests ({group.pendingRequests?.length || 0})
              </h2>
              {group.pendingRequests?.length === 0 ? (
                <p className="text-white/50 text-sm text-center py-8">No pending requests</p>
              ) : (
                <div className="space-y-3">
                  {group.pendingRequests?.map((req: any) => (
                    <div key={req._id || req} className="flex items-center gap-3 p-4 bg-white/5 border border-white/10 rounded-xl">
                      <Avatar user={req} />
                      <div className="flex-1 min-w-0">
                        <p className="text-white text-sm font-medium">{req.fullName || 'User'}</p>
                        <p className="text-white/50 text-xs">{req.headline || 'Nexus member'}</p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleApprove(req._id || req)}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-green-400/20 border border-green-400/30 rounded-full text-green-300 text-xs hover:bg-green-400/30 transition-all font-medium"
                        >
                          <CheckCircle size={12} /> Approve
                        </button>
                        <button
                          onClick={() => handleReject(req._id || req)}
                          className="px-3 py-1.5 bg-red-400/20 border border-red-400/30 rounded-full text-red-300 text-xs hover:bg-red-400/30 transition-all font-medium"
                        >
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
