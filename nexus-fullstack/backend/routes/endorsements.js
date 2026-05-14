import express from 'express';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import { protect } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

const router = express.Router();

// ─── Endorse a skill on someone's profile ─────────────────────────────────────
router.post('/:userId/endorse', protect, async (req, res, next) => {
  try {
    const { skill } = req.body;
    if (!skill?.trim()) throw new AppError('Skill is required', 400);
    if (req.params.userId === req.user._id.toString()) throw new AppError("You can't endorse yourself", 400);

    const target = await User.findById(req.params.userId);
    if (!target) throw new AppError('User not found', 404);

    // Skill must exist on their profile
    if (!target.skills.includes(skill)) throw new AppError('This skill is not on the user\'s profile', 400);

    // Find or create endorsement entry for this skill
    let endorsement = target.endorsements.find(e => e.skill === skill);

    if (endorsement) {
      // Check if already endorsed
      const alreadyEndorsed = endorsement.endorsedBy.some(e => e.user.toString() === req.user._id.toString());
      if (alreadyEndorsed) {
        // Remove endorsement (toggle off)
        endorsement.endorsedBy = endorsement.endorsedBy.filter(e => e.user.toString() !== req.user._id.toString());
        await target.save();
        return res.json({ message: 'Endorsement removed', endorsed: false, count: endorsement.endorsedBy.length });
      }
      endorsement.endorsedBy.push({ user: req.user._id });
    } else {
      target.endorsements.push({ skill, endorsedBy: [{ user: req.user._id }] });
    }

    await target.save();

    // Notify the user
    if (target.settings?.emailNotifications) {
      await Notification.create({
        recipient: target._id,
        sender: req.user._id,
        type: 'mention',
        message: `${req.user.fullName} endorsed your skill: ${skill}`,
        link: `/profile/${target._id}`,
      }).catch(() => {});
    }

    const updatedEndorsement = target.endorsements.find(e => e.skill === skill);
    res.json({
      message: 'Skill endorsed!',
      endorsed: true,
      count: updatedEndorsement?.endorsedBy.length || 1,
    });
  } catch (err) {
    next(err);
  }
});

// ─── Get all endorsements for a user ─────────────────────────────────────────
router.get('/:userId/endorsements', async (req, res, next) => {
  try {
    const user = await User.findById(req.params.userId)
      .populate('endorsements.endorsedBy.user', 'fullName avatar headline');

    if (!user) throw new AppError('User not found', 404);

    res.json({ endorsements: user.endorsements });
  } catch (err) {
    next(err);
  }
});

export default router;
