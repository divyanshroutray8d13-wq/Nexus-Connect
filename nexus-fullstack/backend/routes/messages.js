import express from 'express';
import Message from '../models/Message.js';
import Notification from '../models/Notification.js';
import { protect } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

const router = express.Router();

// ─── Get Conversations (inbox) ────────────────────────────────────────────────
router.get('/conversations', protect, async (req, res, next) => {
  try {
    // Get latest message per conversation
    const conversations = await Message.aggregate([
      {
        $match: {
          $or: [{ sender: req.user._id }, { recipient: req.user._id }],
          isDeleted: false,
        },
      },
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: {
            $cond: [
              { $lt: ['$sender', '$recipient'] },
              { a: '$sender', b: '$recipient' },
              { a: '$recipient', b: '$sender' },
            ],
          },
          lastMessage: { $first: '$$ROOT' },
          unreadCount: {
            $sum: {
              $cond: [{ $and: [{ $eq: ['$recipient', req.user._id] }, { $eq: ['$isRead', false] }] }, 1, 0],
            },
          },
        },
      },
      { $sort: { 'lastMessage.createdAt': -1 } },
      { $limit: 50 },
    ]);

    await Message.populate(conversations, [
      { path: 'lastMessage.sender', select: 'fullName avatar headline' },
      { path: 'lastMessage.recipient', select: 'fullName avatar headline' },
    ]);

    res.json({ conversations });
  } catch (err) {
    next(err);
  }
});

// ─── Get Messages with a User ─────────────────────────────────────────────────
router.get('/:userId', protect, async (req, res, next) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    const otherUserId = req.params.userId;

    const messages = await Message.find({
      $or: [
        { sender: req.user._id, recipient: otherUserId },
        { sender: otherUserId, recipient: req.user._id },
      ],
      isDeleted: false,
    })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .populate('sender', 'fullName avatar')
      .populate('recipient', 'fullName avatar');

    // Mark as read
    await Message.updateMany(
      { sender: otherUserId, recipient: req.user._id, isRead: false },
      { isRead: true, readAt: new Date() }
    );

    res.json({ messages: messages.reverse() });
  } catch (err) {
    next(err);
  }
});

// ─── Send Message ─────────────────────────────────────────────────────────────
router.post('/:userId', protect, async (req, res, next) => {
  try {
    const { content } = req.body;
    if (!content?.trim()) throw new AppError('Message content is required', 400);

    const message = await Message.create({
      sender: req.user._id,
      recipient: req.params.userId,
      content: content.trim(),
    });

    await message.populate([
      { path: 'sender', select: 'fullName avatar' },
      { path: 'recipient', select: 'fullName avatar' },
    ]);

    // Create notification
    await Notification.create({
      recipient: req.params.userId,
      sender: req.user._id,
      type: 'message',
      message: `${req.user.fullName} sent you a message`,
      link: `/messages/${req.user._id}`,
    });

    res.status(201).json({ message: message });
  } catch (err) {
    next(err);
  }
});

// ─── Delete Message ───────────────────────────────────────────────────────────
router.delete('/:messageId', protect, async (req, res, next) => {
  try {
    const msg = await Message.findById(req.params.messageId);
    if (!msg) throw new AppError('Message not found', 404);
    if (msg.sender.toString() !== req.user._id.toString()) throw new AppError('Not authorized', 403);

    msg.isDeleted = true;
    await msg.save();

    res.json({ message: 'Message deleted' });
  } catch (err) {
    next(err);
  }
});

export default router;
