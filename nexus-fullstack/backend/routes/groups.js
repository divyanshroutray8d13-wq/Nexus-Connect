import express from 'express';
import Group from '../models/Group.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import { protect, optionalAuth } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

const router = express.Router();

// ─── Helper: Check membership ─────────────────────────────────────────────────
const getMemberRole = (group, userId) => {
  const uid = userId.toString();
  const m = group.members.find(m => {
    // handle both populated (object) and unpopulated (ObjectId) user field
    const memberId = m.user?._id ? m.user._id.toString() : m.user?.toString();
    return memberId === uid && m.status === 'active';
  });
  return m ? m.role : null;
};

// ─── List / Search Groups ─────────────────────────────────────────────────────
router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const { q, category, page = 1, limit = 20 } = req.query;
    const filter = { isActive: true, privacy: { $in: ['public'] } };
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
      isMember: req.user ? g.members.some(m => m.user.toString() === req.user._id.toString() && m.status === 'active') : false,
    }));

    res.json({ groups: enriched, total, page: parseInt(page) });
  } catch (err) { next(err); }
});

// ─── My Groups ────────────────────────────────────────────────────────────────
router.get('/my-groups', protect, async (req, res, next) => {
  try {
    const groups = await Group.find({
      'members.user': req.user._id,
      'members.status': 'active',
      isActive: true,
    }).select('name slug description category coverImage avatar members').populate('createdBy', 'fullName avatar');

    res.json({ groups: groups.map(g => ({ ...g.toObject(), memberCount: g.members.filter(m => m.status === 'active').length })) });
  } catch (err) { next(err); }
});

// ─── Create Group ─────────────────────────────────────────────────────────────
router.post('/', protect, async (req, res, next) => {
  try {
    const { name, description, about, category, privacy, tags, rules, coverImage, avatar } = req.body;
    if (!name || !description) throw new AppError('Name and description are required', 400);

    const group = await Group.create({
      name, description, about, category, privacy, tags, rules, coverImage, avatar,
      createdBy: req.user._id,
      members: [{ user: req.user._id, role: 'admin', status: 'active' }],
    });

    // Add group to user's groups
    await User.findByIdAndUpdate(req.user._id, { $addToSet: { groups: group._id } });

    res.status(201).json({ message: 'Group created!', group });
  } catch (err) { next(err); }
});

// ─── Get Single Group ─────────────────────────────────────────────────────────
router.get('/:groupId', optionalAuth, async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.groupId)
      .populate('createdBy', 'fullName avatar headline')
      .populate('members.user', 'fullName avatar headline')
      .populate('posts.author', 'fullName avatar headline')
      .populate('posts.comments.author', 'fullName avatar');

    if (!group || !group.isActive) throw new AppError('Group not found', 404);

    const memberRole = req.user ? getMemberRole(group, req.user._id) : null;
    const isMember = !!memberRole;
    const isPending = req.user ? group.pendingRequests.some(id => id.toString() === req.user._id.toString()) : false;

    // Private groups: only members can see posts
    const data = group.toObject();
    data.memberCount = group.members.filter(m => m.status === 'active').length;
    data.isMember = isMember;
    data.memberRole = memberRole;
    data.isPending = isPending;

    if (group.privacy === 'private' && !isMember) {
      data.posts = [];
      data.members = data.members.slice(0, 5); // preview only
    }

    res.json({ group: data });
  } catch (err) { next(err); }
});

// ─── Join Group ───────────────────────────────────────────────────────────────
router.post('/:groupId/join', protect, async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.groupId);
    if (!group) throw new AppError('Group not found', 404);

    const alreadyMember = group.members.some(m => {
      const memberId = m.user?._id ? m.user._id.toString() : m.user?.toString();
      return memberId === req.user._id.toString() && m.status === 'active';
    });
    if (alreadyMember) throw new AppError('Already a member', 409);

    if (group.privacy === 'invite_only') throw new AppError('This group is invite only', 403);

    if (group.privacy === 'private') {
      // Request to join
      if (group.pendingRequests.includes(req.user._id)) throw new AppError('Request already sent', 409);
      group.pendingRequests.push(req.user._id);
      await group.save();
      return res.json({ message: 'Join request sent. Waiting for approval.' });
    }

    // Public group — join immediately
    group.members.push({ user: req.user._id, role: 'member', status: 'active' });
    await group.save();
    await User.findByIdAndUpdate(req.user._id, { $addToSet: { groups: group._id } });

    res.json({ message: 'Joined group!', isMember: true });
  } catch (err) { next(err); }
});

// ─── Leave Group ──────────────────────────────────────────────────────────────
router.post('/:groupId/leave', protect, async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.groupId);
    if (!group) throw new AppError('Group not found', 404);

    const memberIndex = group.members.findIndex(m => {
      const memberId = m.user?._id ? m.user._id.toString() : m.user?.toString();
      return memberId === req.user._id.toString();
    });
    if (memberIndex === -1) throw new AppError('Not a member', 400);

    // Creator cannot leave unless transferring
    if (group.createdBy.toString() === req.user._id.toString()) {
      throw new AppError('Group creator cannot leave. Transfer ownership or delete the group.', 400);
    }

    group.members.splice(memberIndex, 1);
    await group.save();
    await User.findByIdAndUpdate(req.user._id, { $pull: { groups: group._id } });

    res.json({ message: 'Left group' });
  } catch (err) { next(err); }
});

// ─── Approve / Reject Join Request (admin/mod only) ──────────────────────────
router.post('/:groupId/requests/:userId/approve', protect, async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.groupId);
    if (!group) throw new AppError('Group not found', 404);

    const role = getMemberRole(group, req.user._id);
    if (!['admin', 'moderator'].includes(role)) throw new AppError('Not authorized', 403);

    group.pendingRequests = group.pendingRequests.filter(id => id.toString() !== req.params.userId);
    group.members.push({ user: req.params.userId, role: 'member', status: 'active' });
    await group.save();
    await User.findByIdAndUpdate(req.params.userId, { $addToSet: { groups: group._id } });

    res.json({ message: 'Member approved' });
  } catch (err) { next(err); }
});

router.post('/:groupId/requests/:userId/reject', protect, async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.groupId);
    if (!group) throw new AppError('Group not found', 404);

    const role = getMemberRole(group, req.user._id);
    if (!['admin', 'moderator'].includes(role)) throw new AppError('Not authorized', 403);

    group.pendingRequests = group.pendingRequests.filter(id => id.toString() !== req.params.userId);
    await group.save();

    res.json({ message: 'Request rejected' });
  } catch (err) { next(err); }
});

// ─── Update Group (admin only) ────────────────────────────────────────────────
router.patch('/:groupId', protect, async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.groupId);
    if (!group) throw new AppError('Group not found', 404);

    const role = getMemberRole(group, req.user._id);
    if (role !== 'admin') throw new AppError('Only admins can update the group', 403);

    const allowed = ['name', 'description', 'about', 'category', 'privacy', 'tags', 'rules', 'coverImage', 'avatar'];
    allowed.forEach(field => { if (req.body[field] !== undefined) group[field] = req.body[field]; });
    await group.save();

    res.json({ message: 'Group updated', group });
  } catch (err) { next(err); }
});

// ─── Delete Group (admin only) ────────────────────────────────────────────────
router.delete('/:groupId', protect, async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.groupId);
    if (!group) throw new AppError('Group not found', 404);
    if (group.createdBy.toString() !== req.user._id.toString()) throw new AppError('Only creator can delete', 403);

    group.isActive = false;
    await group.save();

    // Remove from all members' groups list
    await User.updateMany({ groups: group._id }, { $pull: { groups: group._id } });

    res.json({ message: 'Group deleted' });
  } catch (err) { next(err); }
});

// ─── Create Post in Group ─────────────────────────────────────────────────────
router.post('/:groupId/posts', protect, async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.groupId);
    if (!group) throw new AppError('Group not found', 404);

    // Re-fetch without populate for membership check
    const groupRaw = await Group.findById(req.params.groupId);
    const role = getMemberRole(groupRaw, req.user._id);
    if (!role) throw new AppError('You must be a member to post', 403);

    const { content, image } = req.body;
    if (!content?.trim()) throw new AppError('Post content required', 400);

    const newPostData = { author: req.user._id, content };
    if (image) newPostData.image = image;
    group.posts.unshift(newPostData);
    group.totalPosts += 1;
    await group.save();

    // Re-fetch the group to get populated author
    const updated = await Group.findById(group._id)
      .populate({ path: 'posts.author', select: 'fullName avatar headline', options: { limit: 1 } });

    const newPost = updated.posts[0];
    res.status(201).json({ post: newPost });
  } catch (err) { next(err); }
});

// ─── Like / Unlike Group Post ─────────────────────────────────────────────────
router.post('/:groupId/posts/:postId/like', protect, async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.groupId);
    if (!group) throw new AppError('Group not found', 404);

    const post = group.posts.id(req.params.postId);
    if (!post) throw new AppError('Post not found', 404);

    const isLiked = post.likes.includes(req.user._id);
    if (isLiked) {
      post.likes = post.likes.filter(id => id.toString() !== req.user._id.toString());
    } else {
      post.likes.push(req.user._id);
    }
    await group.save();

    res.json({ likes: post.likes.length, isLiked: !isLiked });
  } catch (err) { next(err); }
});

// ─── Comment on Group Post ────────────────────────────────────────────────────
router.post('/:groupId/posts/:postId/comments', protect, async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.groupId);
    if (!group) throw new AppError('Group not found', 404);

    const role = getMemberRole(group, req.user._id);
    if (!role) throw new AppError('Members only', 403);

    const post = group.posts.id(req.params.postId);
    if (!post) throw new AppError('Post not found', 404);

    const { content } = req.body;
    if (!content?.trim()) throw new AppError('Comment required', 400);

    post.comments.push({ author: req.user._id, content });
    await group.save();
    await group.populate('posts.comments.author', 'fullName avatar');

    const comment = post.comments[post.comments.length - 1];
    res.status(201).json({ comment });
  } catch (err) { next(err); }
});

// ─── Delete Group Post ────────────────────────────────────────────────────────
router.delete('/:groupId/posts/:postId', protect, async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.groupId);
    if (!group) throw new AppError('Group not found', 404);

    const post = group.posts.id(req.params.postId);
    if (!post) throw new AppError('Post not found', 404);

    const role = getMemberRole(group, req.user._id);
    const isAuthor = post.author.toString() === req.user._id.toString();
    if (!isAuthor && !['admin', 'moderator'].includes(role)) throw new AppError('Not authorized', 403);

    post.deleteOne();
    group.totalPosts = Math.max(0, group.totalPosts - 1);
    await group.save();

    res.json({ message: 'Post deleted' });
  } catch (err) { next(err); }
});

// ─── Get Group Members ────────────────────────────────────────────────────────
router.get('/:groupId/members', optionalAuth, async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.groupId)
      .populate('members.user', 'fullName avatar headline location');
    if (!group) throw new AppError('Group not found', 404);

    const activeMembers = group.members.filter(m => m.status === 'active');
    res.json({ members: activeMembers });
  } catch (err) { next(err); }
});

// ─── Promote / Demote Member (admin only) ─────────────────────────────────────
router.patch('/:groupId/members/:userId/role', protect, async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.groupId);
    if (!group) throw new AppError('Group not found', 404);

    if (getMemberRole(group, req.user._id) !== 'admin') throw new AppError('Admins only', 403);

    const member = group.members.find(m => m.user.toString() === req.params.userId);
    if (!member) throw new AppError('Member not found', 404);

    member.role = req.body.role;
    await group.save();
    res.json({ message: `Role updated to ${req.body.role}` });
  } catch (err) { next(err); }
});

// ─── Remove Member (admin/mod only) ──────────────────────────────────────────
router.delete('/:groupId/members/:userId', protect, async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.groupId);
    if (!group) throw new AppError('Group not found', 404);

    const role = getMemberRole(group, req.user._id);
    if (!['admin', 'moderator'].includes(role)) throw new AppError('Not authorized', 403);

    group.members = group.members.filter(m => m.user.toString() !== req.params.userId);
    await group.save();
    await User.findByIdAndUpdate(req.params.userId, { $pull: { groups: group._id } });

    res.json({ message: 'Member removed' });
  } catch (err) { next(err); }
});

export default router;
