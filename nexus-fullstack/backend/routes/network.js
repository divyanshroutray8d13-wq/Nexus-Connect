import express from 'express';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import { sendConnectionRequestEmail } from '../services/email.js';
import { protect } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

const router = express.Router();

// ─── Get My Connections ───────────────────────────────────────────────────────
router.get('/connections', protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate('connections', 'fullName avatar headline location');
    res.json({ connections: user.connections, total: user.connections.length });
  } catch (err) {
    next(err);
  }
});

// ─── Get Pending Requests ─────────────────────────────────────────────────────
router.get('/requests', protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate('pendingConnections', 'fullName avatar headline location');
    res.json({ requests: user.pendingConnections });
  } catch (err) {
    next(err);
  }
});

// ─── Send Connection Request ──────────────────────────────────────────────────
router.post('/connect/:userId', protect, async (req, res, next) => {
  try {
    const targetId = req.params.userId;
    if (targetId === req.user._id.toString()) throw new AppError("You can't connect with yourself", 400);

    const [me, target] = await Promise.all([
      User.findById(req.user._id),
      User.findById(targetId),
    ]);

    if (!target || !target.isActive) throw new AppError('User not found', 404);
    if (me.connections.includes(targetId)) throw new AppError('Already connected', 409);
    if (me.sentConnections.includes(targetId)) throw new AppError('Connection request already sent', 409);

    me.sentConnections.push(targetId);
    target.pendingConnections.push(req.user._id);

    await Promise.all([me.save({ validateBeforeSave: false }), target.save({ validateBeforeSave: false })]);

    // Notification + Email
    await Notification.create({
      recipient: targetId,
      sender: req.user._id,
      type: 'connection_request',
      message: `${req.user.fullName} sent you a connection request`,
      link: `/profile/${req.user._id}`,
    });

    if (target.settings?.connectionRequests && target.settings?.emailNotifications) {
      sendConnectionRequestEmail(target.email, target.fullName, req.user.fullName).catch(() => {});
    }

    res.json({ message: 'Connection request sent!' });
  } catch (err) {
    next(err);
  }
});

// ─── Accept Connection ────────────────────────────────────────────────────────
router.post('/accept/:userId', protect, async (req, res, next) => {
  try {
    const requesterId = req.params.userId;

    const [me, requester] = await Promise.all([
      User.findById(req.user._id),
      User.findById(requesterId),
    ]);

    if (!me.pendingConnections.includes(requesterId)) throw new AppError('No pending request from this user', 400);

    // Add to connections
    me.connections.push(requesterId);
    requester.connections.push(req.user._id);

    // Remove from pending/sent
    me.pendingConnections = me.pendingConnections.filter((id) => id.toString() !== requesterId);
    requester.sentConnections = requester.sentConnections.filter((id) => id.toString() !== req.user._id.toString());

    await Promise.all([me.save({ validateBeforeSave: false }), requester.save({ validateBeforeSave: false })]);

    await Notification.create({
      recipient: requesterId,
      sender: req.user._id,
      type: 'connection_accepted',
      message: `${req.user.fullName} accepted your connection request`,
      link: `/profile/${req.user._id}`,
    });

    res.json({ message: 'Connection accepted!' });
  } catch (err) {
    next(err);
  }
});

// ─── Decline / Remove Connection ──────────────────────────────────────────────
router.delete('/connect/:userId', protect, async (req, res, next) => {
  try {
    const otherId = req.params.userId;

    await Promise.all([
      User.findByIdAndUpdate(req.user._id, {
        $pull: { connections: otherId, pendingConnections: otherId, sentConnections: otherId },
      }),
      User.findByIdAndUpdate(otherId, {
        $pull: { connections: req.user._id, pendingConnections: req.user._id, sentConnections: req.user._id },
      }),
    ]);

    res.json({ message: 'Connection removed' });
  } catch (err) {
    next(err);
  }
});

// ─── Follow / Unfollow ────────────────────────────────────────────────────────
router.post('/follow/:userId', protect, async (req, res, next) => {
  try {
    const targetId = req.params.userId;
    const target = await User.findById(targetId);
    if (!target) throw new AppError('User not found', 404);

    const isFollowing = target.followers.includes(req.user._id);

    if (isFollowing) {
      await User.findByIdAndUpdate(targetId, { $pull: { followers: req.user._id } });
      await User.findByIdAndUpdate(req.user._id, { $pull: { following: targetId } });
      return res.json({ message: 'Unfollowed', isFollowing: false });
    } else {
      await User.findByIdAndUpdate(targetId, { $push: { followers: req.user._id } });
      await User.findByIdAndUpdate(req.user._id, { $push: { following: targetId } });
      return res.json({ message: 'Following', isFollowing: true });
    }
  } catch (err) {
    next(err);
  }
});

export default router;
