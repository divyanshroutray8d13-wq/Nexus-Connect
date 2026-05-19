import express from 'express';
import Post from '../models/Post.js';
import { protect, optionalAuth } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

const router = express.Router();

// ─── Get Feed ─────────────────────────────────────────────────────────────────
router.get('/feed', protect, async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const posts = await Post.find({ isActive: true, visibility: { $in: ['public', 'connections'] } })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .populate('author', 'fullName avatar headline')
      .populate('comments.author', 'fullName avatar');

    res.json({ posts, page: parseInt(page) });
  } catch (err) {
    next(err);
  }
});

// ─── Create Post ──────────────────────────────────────────────────────────────
router.post('/', protect, async (req, res, next) => {
  try {
    const { content, visibility = 'public', tags = [] } = req.body;
    if (!content?.trim()) throw new AppError('Post content is required', 400);

    const post = await Post.create({ author: req.user._id, content, visibility, tags });
    await post.populate('author', 'fullName avatar headline');

    res.status(201).json({ post });
  } catch (err) {
    next(err);
  }
});

// ─── Get Single Post ──────────────────────────────────────────────────────────
router.get('/:postId', optionalAuth, async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.postId)
      .populate('author', 'fullName avatar headline')
      .populate('comments.author', 'fullName avatar');

    if (!post || !post.isActive) throw new AppError('Post not found', 404);
    res.json({ post });
  } catch (err) {
    next(err);
  }
});

// ─── Like / Unlike Post ───────────────────────────────────────────────────────
router.post('/:postId/like', protect, async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.postId);
    if (!post) throw new AppError('Post not found', 404);

    const isLiked = post.likes.some(l => l.toString() === req.user._id.toString());
    if (isLiked) {
      post.likes = post.likes.filter((l) => l.toString() !== req.user._id.toString());
    } else {
      post.likes.push(req.user._id);
    }
    await post.save();

    res.json({ likes: post.likes.length, isLiked: !isLiked });
  } catch (err) {
    next(err);
  }
});

// ─── Comment on Post ──────────────────────────────────────────────────────────
router.post('/:postId/comments', protect, async (req, res, next) => {
  try {
    const { content } = req.body;
    if (!content?.trim()) throw new AppError('Comment content required', 400);

    const post = await Post.findByIdAndUpdate(
      req.params.postId,
      { $push: { comments: { author: req.user._id, content } } },
      { new: true }
    ).populate('comments.author', 'fullName avatar');

    if (!post) throw new AppError('Post not found', 404);
    const newComment = post.comments[post.comments.length - 1];

    res.status(201).json({ comment: newComment });
  } catch (err) {
    next(err);
  }
});

// ─── Delete Post ──────────────────────────────────────────────────────────────
router.delete('/:postId', protect, async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.postId);
    if (!post) throw new AppError('Post not found', 404);
    if (post.author.toString() !== req.user._id.toString()) throw new AppError('Not authorized', 403);

    post.isActive = false;
    await post.save();

    res.json({ message: 'Post deleted' });
  } catch (err) {
    next(err);
  }
});

export default router;
