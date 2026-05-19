import express from 'express';
import Group from '../models/Group.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import { protect, optionalAuth } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

const router = express.Router();

// ─── Helper: Get a member's role (handles populated & unpopulated user field) ─
const getMemberRole = (group, userId) => {
  const uid = userId.toString();
  const member = group.members.find(m => {
    const mid = m.user?._id ? m.user._id.toString() : m.user?.toString();
    return mid === uid && m.status === 'active';
  });
  return member?.role || null;
};

// ─── Helper: Check if userId is in an array of ObjectIds ─────────────────────
const inArray = (arr, userId) =>
  arr.some(id => id.toString() === userId.toString());

// ═════════════════════════════════════════════════════════════════════════════
// GROUP CRUD
// ═════════════════════════════════════════════════════════════════════════════

// List / Search Groups
router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const { q, category, page = 1, limit = 20 } = req.query;
    const filter = { isActive: true };

    // Non-logged-in users only see public groups
    if (!req.user) filter.privacy = 'public';

    if (q) filter.$text = { $search: q };
    if (category) filter.category = category;

    const [groups, total] = await Promise.all([
      Group.find(filter)
        .select('name slug description category privacy coverImage avatar members tags createdAt')
        .sort(q ? { score: { $meta: 'textScore' } } : { createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(parseInt(limit))
        .populate('createdBy', 'fullName avatar'),
      Group.countDocuments(filter),
    ]);

    const enriched = groups.map(g => ({
      ...g.toObject(),
      memberCount: g.members.filter(m => m.status === 'active').length,
      isMember: req.user ? inArray(g.members.filter(m => m.status === 'active').map(m => m.user), req.user._id) : false,
    }));

    res.json({ groups: enriched, total, page: parseInt(page) });
  } catch (err) { next(err); }
});

// My Groups
router.get('/my-groups', protect, async (req, res, next) => {
  try {
    const groups = await Group.find({
      'members.user': req.user._id,
      'members.status': 'active',
      isActive: true,
    })
      .select('name slug description category coverImage avatar members createdAt')
      .populate('createdBy', 'fullName avatar');

    res.json({
      groups: groups.map(g => ({
        ...g.toObject(),
        memberCount: g.members.filter(m => m.status === 'active').length,
      })),
    });
  } catch (err) { next(err); }
});

// Create Group
router.post('/', protect, async (req, res, next) => {
  try {
    const { name, description, about, category, privacy, tags, rules, coverImage, avatar } = req.body;
    if (!name?.trim() || !description?.trim()) throw new AppError('Name and description are required', 400);

    const group = await Group.create({
      name, description, about, category, privacy, tags, rules, coverImage, avatar,
      createdBy: req.user._id,
      members: [{ user: req.user._id, role: 'admin', status: 'active' }],
    });

    await User.findByIdAndUpdate(req.user._id, { $addToSet: { groups: group._id } });
    res.status(201).json({ message: 'Group created!', group });
  } catch (err) { next(err); }
});

// Get Single Group
router.get('/:groupId', optionalAuth, async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.groupId)
      .populate('createdBy', 'fullName avatar headline')
      .populate('members.user', 'fullName avatar headline')
      .populate('pendingRequests', 'fullName avatar headline')
      .populate('posts.author', 'fullName avatar headline')
      .populate('posts.comments.author', 'fullName avatar');

    if (!group || !group.isActive) throw new AppError('Group not found', 404);

    const memberRole = req.user ? getMemberRole(group, req.user._id) : null;
    const isMember = !!memberRole;
    const isPending = req.user ? inArray(group.pendingRequests.map(r => r._id || r), req.user._id) : false;

    const data = {
      ...group.toObject(),
      memberCount: group.members.filter(m => m.status === 'active').length,
      isMember,
      memberRole,
      isPending,
    };

    // Private groups: non-members can't see posts or full member list
    if (group.privacy !== 'public' && !isMember) {
      data.posts = [];
    }

    res.json({ group: data });
  } catch (err) { next(err); }
});

// Update Group (admin only)
router.patch('/:groupId', protect, async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.groupId);
    if (!group) throw new AppError('Group not found', 404);
    if (getMemberRole(group, req.user._id) !== 'admin') throw new AppError('Only admins can update the group', 403);

    const allowed = ['name', 'description', 'about', 'category', 'privacy', 'tags', 'rules', 'coverImage', 'avatar'];
    allowed.forEach(field => { if (req.body[field] !== undefined) group[field] = req.body[field]; });
    await group.save();

    res.json({ message: 'Group updated', group });
  } catch (err) { next(err); }
});

// Delete Group (creator only)
router.delete('/:groupId', protect, async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.groupId);
    if (!group) throw new AppError('Group not found', 404);
    if (group.createdBy.toString() !== req.user._id.toString()) throw new AppError('Only the creator can delete this group', 403);

    group.isActive = false;
    await group.save();
    await User.updateMany({ groups: group._id }, { $pull: { groups: group._id } });

    res.json({ message: 'Group deleted' });
  } catch (err) { next(err); }
});

// ═════════════════════════════════════════════════════════════════════════════
// MEMBERSHIP
// ═════════════════════════════════════════════════════════════════════════════

// Join Group
router.post('/:groupId/join', protect, async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.groupId);
    if (!group || !group.isActive) throw new AppError('Group not found', 404);
    if (group.privacy === 'invite_only') throw new AppError('This group is invite only', 403);

    const alreadyMember = getMemberRole(group, req.user._id);
    if (alreadyMember) throw new AppError('You are already a member', 409);

    if (group.privacy === 'private') {
      if (inArray(group.pendingRequests, req.user._id)) throw new AppError('Request already sent', 409);
      group.pendingRequests.push(req.user._id);
      await group.save();
      return res.json({ message: 'Join request sent. Waiting for approval.' });
    }

    group.members.push({ user: req.user._id, role: 'member', status: 'active' });
    await group.save();
    await User.findByIdAndUpdate(req.user._id, { $addToSet: { groups: group._id } });

    res.json({ message: 'Joined group!', isMember: true });
  } catch (err) { next(err); }
});

// Leave Group
router.post('/:groupId/leave', protect, async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.groupId);
    if (!group) throw new AppError('Group not found', 404);
    if (group.createdBy.toString() === req.user._id.toString()) {
      throw new AppError('Group creator cannot leave. Delete the group instead.', 400);
    }

    const idx = group.members.findIndex(m => {
      const mid = m.user?._id ? m.user._id.toString() : m.user?.toString();
      return mid === req.user._id.toString();
    });
    if (idx === -1) throw new AppError('You are not a member', 400);

    group.members.splice(idx, 1);
    await group.save();
    await User.findByIdAndUpdate(req.user._id, { $pull: { groups: group._id } });

    res.json({ message: 'Left group' });
  } catch (err) { next(err); }
});

// Approve Join Request
router.post('/:groupId/requests/:userId/approve', protect, async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.groupId);
    if (!group) throw new AppError('Group not found', 404);
    if (!['admin', 'moderator'].includes(getMemberRole(group, req.user._id))) throw new AppError('Not authorized', 403);

    group.pendingRequests = group.pendingRequests.filter(id => id.toString() !== req.params.userId);
    group.members.push({ user: req.params.userId, role: 'member', status: 'active' });
    await group.save();
    await User.findByIdAndUpdate(req.params.userId, { $addToSet: { groups: group._id } });

    res.json({ message: 'Member approved' });
  } catch (err) { next(err); }
});

// Reject Join Request
router.post('/:groupId/requests/:userId/reject', protect, async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.groupId);
    if (!group) throw new AppError('Group not found', 404);
    if (!['admin', 'moderator'].includes(getMemberRole(group, req.user._id))) throw new AppError('Not authorized', 403);

    group.pendingRequests = group.pendingRequests.filter(id => id.toString() !== req.params.userId);
    await group.save();

    res.json({ message: 'Request rejected' });
  } catch (err) { next(err); }
});

// Remove Member (admin/mod only)
router.delete('/:groupId/members/:userId', protect, async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.groupId);
    if (!group) throw new AppError('Group not found', 404);
    if (!['admin', 'moderator'].includes(getMemberRole(group, req.user._id))) throw new AppError('Not authorized', 403);

    group.members = group.members.filter(m => {
      const mid = m.user?._id ? m.user._id.toString() : m.user?.toString();
      return mid !== req.params.userId;
    });
    await group.save();
    await User.findByIdAndUpdate(req.params.userId, { $pull: { groups: group._id } });

    res.json({ message: 'Member removed' });
  } catch (err) { next(err); }
});

// Update Member Role (admin only)
router.patch('/:groupId/members/:userId/role', protect, async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.groupId);
    if (!group) throw new AppError('Group not found', 404);
    if (getMemberRole(group, req.user._id) !== 'admin') throw new AppError('Admins only', 403);

    const member = group.members.find(m => {
      const mid = m.user?._id ? m.user._id.toString() : m.user?.toString();
      return mid === req.params.userId;
    });
    if (!member) throw new AppError('Member not found', 404);

    member.role = req.body.role;
    await group.save();
    res.json({ message: `Role updated to ${req.body.role}` });
  } catch (err) { next(err); }
});

// ═════════════════════════════════════════════════════════════════════════════
// POSTS
// ═════════════════════════════════════════════════════════════════════════════

// Create Post
router.post('/:groupId/posts', protect, async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.groupId);
    if (!group || !group.isActive) throw new AppError('Group not found', 404);
    if (!getMemberRole(group, req.user._id)) throw new AppError('You must be a member to post', 403);

    const { content, image } = req.body;
    if (!content?.trim() && !image) throw new AppError('Post must have content or an image', 400);

    const postData = { author: req.user._id, content: content?.trim() || '' };
    if (image) postData.image = image;

    group.posts.unshift(postData);
    group.totalPosts += 1;
    await group.save();

    // Re-populate the group to get the new post with author details
    const updated = await Group.findById(group._id)
      .populate('posts.author', 'fullName avatar headline')
      .select('posts');

    res.status(201).json({ post: updated.posts[0] });
  } catch (err) { next(err); }
});

// Like / Unlike Post
router.post('/:groupId/posts/:postId/like', protect, async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.groupId);
    if (!group) throw new AppError('Group not found', 404);

    const post = group.posts.id(req.params.postId);
    if (!post) throw new AppError('Post not found', 404);

    const isLiked = post.likes.some(id => id.toString() === req.user._id.toString());
    if (isLiked) {
      post.likes = post.likes.filter(id => id.toString() !== req.user._id.toString());
    } else {
      post.likes.push(req.user._id);
    }
    await group.save();

    res.json({ likes: post.likes.length, isLiked: !isLiked });
  } catch (err) { next(err); }
});

// Comment on Post
router.post('/:groupId/posts/:postId/comments', protect, async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.groupId);
    if (!group) throw new AppError('Group not found', 404);
    if (!getMemberRole(group, req.user._id)) throw new AppError('Members only', 403);

    const post = group.posts.id(req.params.postId);
    if (!post) throw new AppError('Post not found', 404);

    const { content } = req.body;
    if (!content?.trim()) throw new AppError('Comment cannot be empty', 400);

    post.comments.push({ author: req.user._id, content: content.trim() });
    await group.save();

    // Re-fetch to get populated author
    const updated = await Group.findById(group._id)
      .populate('posts.comments.author', 'fullName avatar')
      .select('posts');

    const updatedPost = updated.posts.id(req.params.postId);
    const newComment = updatedPost.comments[updatedPost.comments.length - 1];

    res.status(201).json({ comment: newComment });
  } catch (err) { next(err); }
});

// Delete Post (author or admin/mod)
router.delete('/:groupId/posts/:postId', protect, async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.groupId);
    if (!group) throw new AppError('Group not found', 404);

    const post = group.posts.id(req.params.postId);
    if (!post) throw new AppError('Post not found', 404);

    const isAuthor = post.author.toString() === req.user._id.toString();
    const isMod = ['admin', 'moderator'].includes(getMemberRole(group, req.user._id));
    if (!isAuthor && !isMod) throw new AppError('Not authorized to delete this post', 403);

    post.deleteOne();
    group.totalPosts = Math.max(0, group.totalPosts - 1);
    await group.save();

    res.json({ message: 'Post deleted' });
  } catch (err) { next(err); }
});

// Get Group Members
router.get('/:groupId/members', optionalAuth, async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.groupId)
      .populate('members.user', 'fullName avatar headline location')
      .select('members');
    if (!group) throw new AppError('Group not found', 404);

    res.json({ members: group.members.filter(m => m.status === 'active') });
  } catch (err) { next(err); }
});

export default router;
