import express from 'express';
import User from '../models/User.js';
import { protect, optionalAuth } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

const router = express.Router();

// ─── Search Users ─────────────────────────────────────────────────────────────
router.get('/search', optionalAuth, async (req, res, next) => {
  try {
    const { q, page = 1, limit = 20 } = req.query;
    if (!q?.trim()) return res.json({ users: [], total: 0 });

    const users = await User.find(
      { $text: { $search: q }, isActive: true },
      { score: { $meta: 'textScore' } }
    )
      .sort({ score: { $meta: 'textScore' } })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .select('fullName headline avatar location skills');

    res.json({ users, total: users.length, page: parseInt(page) });
  } catch (err) {
    next(err);
  }
});

// ─── Get User Profile ─────────────────────────────────────────────────────────
router.get('/:userId', optionalAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.params.userId)
      .populate('connections', 'fullName avatar headline')
      .select('-password -otpHash -refreshTokens -resetPasswordToken');

    if (!user || !user.isActive) throw new AppError('User not found', 404);

    // Increment profile views (not for own profile)
    if (!req.user || req.user._id.toString() !== user._id.toString()) {
      await User.findByIdAndUpdate(user._id, { $inc: { profileViews: 1 } });
    }

    const profile = user.toPublicProfile();

    // Check if connected
    if (req.user) {
      profile.isConnected = user.connections.some((c) => c._id?.toString() === req.user._id.toString());
      profile.isPending = user.pendingConnections.some((c) => c?.toString() === req.user._id.toString());
      profile.isFollowing = user.followers.some((f) => f?.toString() === req.user._id.toString());
    }

    res.json({ user: profile });
  } catch (err) {
    next(err);
  }
});

// ─── Update Profile ───────────────────────────────────────────────────────────
router.patch('/me/profile', protect, async (req, res, next) => {
  try {
    const allowed = ['fullName', 'headline', 'location', 'about', 'skills', 'experience', 'education', 'avatar'];
    const updates = {};
    allowed.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
    res.json({ message: 'Profile updated', user: user.toPublicProfile() });
  } catch (err) {
    next(err);
  }
});

// ─── Change Password ──────────────────────────────────────────────────────────
router.patch('/me/password', protect, async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) throw new AppError('Both passwords required', 400);
    if (newPassword.length < 8) throw new AppError('New password must be at least 8 characters', 400);

    const user = await User.findById(req.user._id).select('+password');
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) throw new AppError('Current password is incorrect', 401);

    user.password = newPassword;
    await user.save();

    res.json({ message: 'Password changed successfully' });
  } catch (err) {
    next(err);
  }
});

// ─── Suggested Users (People You May Know) ────────────────────────────────────
router.get('/me/suggestions', protect, async (req, res, next) => {
  try {
    const currentUser = await User.findById(req.user._id);
    const excludeIds = [req.user._id, ...currentUser.connections, ...currentUser.sentConnections];

    const suggestions = await User.find({
      _id: { $nin: excludeIds },
      isActive: true,
    })
      .limit(10)
      .select('fullName headline avatar location skills');

    res.json({ suggestions });
  } catch (err) {
    next(err);
  }
});

// ─── Deactivate Account ───────────────────────────────────────────────────────
router.delete('/me', protect, async (req, res, next) => {
  try {
    await User.findByIdAndUpdate(req.user._id, { isActive: false, refreshTokens: [] });
    res.json({ message: 'Account deactivated. Contact support to reactivate.' });
  } catch (err) {
    next(err);
  }
});

export default router;
