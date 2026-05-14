import express from 'express';
import Notification from '../models/Notification.js';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

export const notificationRouter = express.Router();
export const settingsRouter = express.Router();

// ═════════════════════ NOTIFICATIONS ═════════════════════════════════════════

notificationRouter.get('/', protect, async (req, res, next) => {
  try {
    const { page = 1, limit = 30, unread } = req.query;
    const filter = { recipient: req.user._id };
    if (unread === 'true') filter.isRead = false;

    const [notifications, total, unreadCount] = await Promise.all([
      Notification.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(parseInt(limit))
        .populate('sender', 'fullName avatar'),
      Notification.countDocuments(filter),
      Notification.countDocuments({ recipient: req.user._id, isRead: false }),
    ]);

    res.json({ notifications, total, unreadCount, page: parseInt(page) });
  } catch (err) {
    next(err);
  }
});

notificationRouter.patch('/:id/read', protect, async (req, res, next) => {
  try {
    await Notification.findOneAndUpdate({ _id: req.params.id, recipient: req.user._id }, { isRead: true });
    res.json({ message: 'Marked as read' });
  } catch (err) {
    next(err);
  }
});

notificationRouter.patch('/mark-all-read', protect, async (req, res, next) => {
  try {
    await Notification.updateMany({ recipient: req.user._id, isRead: false }, { isRead: true });
    res.json({ message: 'All notifications marked as read' });
  } catch (err) {
    next(err);
  }
});

// ═════════════════════ SETTINGS ══════════════════════════════════════════════

settingsRouter.get('/', protect, async (req, res) => {
  res.json({ settings: req.user.settings });
});

settingsRouter.patch('/', protect, async (req, res, next) => {
  try {
    const allowedSettings = [
      'emailNotifications', 'connectionRequests', 'messageNotifications',
      'jobAlerts', 'profileVisibility', 'twoFactorEnabled', 'theme',
    ];

    const updates = {};
    allowedSettings.forEach((key) => {
      if (req.body[key] !== undefined) updates[`settings.${key}`] = req.body[key];
    });

    const user = await User.findByIdAndUpdate(req.user._id, { $set: updates }, { new: true });
    res.json({ message: 'Settings updated', settings: user.settings });
  } catch (err) {
    next(err);
  }
});

// Toggle 2FA via OTP
settingsRouter.post('/2fa/toggle', protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    user.settings.twoFactorEnabled = !user.settings.twoFactorEnabled;
    await user.save({ validateBeforeSave: false });

    res.json({
      message: user.settings.twoFactorEnabled ? '2FA enabled' : '2FA disabled',
      twoFactorEnabled: user.settings.twoFactorEnabled,
    });
  } catch (err) {
    next(err);
  }
});
