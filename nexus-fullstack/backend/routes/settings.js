import express from 'express';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, async (req, res) => {
  res.json({ settings: req.user.settings });
});

router.patch('/', protect, async (req, res, next) => {
  try {
    const allowed = ['emailNotifications', 'connectionRequests', 'messageNotifications', 'jobAlerts', 'profileVisibility', 'twoFactorEnabled', 'theme'];
    const updates = {};
    allowed.forEach((k) => { if (req.body[k] !== undefined) updates[`settings.${k}`] = req.body[k]; });
    const user = await User.findByIdAndUpdate(req.user._id, { $set: updates }, { new: true });
    res.json({ message: 'Settings updated', settings: user.settings });
  } catch (err) {
    next(err);
  }
});

router.post('/2fa/toggle', protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    user.settings.twoFactorEnabled = !user.settings.twoFactorEnabled;
    await user.save({ validateBeforeSave: false });
    res.json({ twoFactorEnabled: user.settings.twoFactorEnabled });
  } catch (err) {
    next(err);
  }
});

export default router;
