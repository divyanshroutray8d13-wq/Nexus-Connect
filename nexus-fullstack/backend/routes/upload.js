import express from 'express';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

const router = express.Router();

const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

const validateBase64Image = (data) => {
  if (!data) return false;
  // Must be a valid data URI for image
  return /^data:image\/(jpeg|jpg|png|gif|webp);base64,/.test(data);
};

const getBase64Size = (base64str) => {
  const base64 = base64str.split(',')[1] || base64str;
  return Math.ceil((base64.length * 3) / 4);
};

// ─── Upload Avatar ────────────────────────────────────────────────────────────
router.post('/avatar', protect, async (req, res, next) => {
  try {
    const { image } = req.body;
    if (!image) throw new AppError('No image provided', 400);
    if (!validateBase64Image(image)) throw new AppError('Invalid image format. Use JPEG, PNG, WebP or GIF.', 400);
    if (getBase64Size(image) > MAX_SIZE_BYTES) throw new AppError('Image too large. Maximum size is 5MB.', 400);

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { avatar: image },
      { new: true }
    );

    res.json({ message: 'Avatar updated!', avatar: user.avatar });
  } catch (err) {
    next(err);
  }
});

// ─── Upload Cover Image ───────────────────────────────────────────────────────
router.post('/cover', protect, async (req, res, next) => {
  try {
    const { image } = req.body;
    if (!image) throw new AppError('No image provided', 400);
    if (!validateBase64Image(image)) throw new AppError('Invalid image format.', 400);
    if (getBase64Size(image) > MAX_SIZE_BYTES) throw new AppError('Image too large. Maximum 5MB.', 400);

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { coverImage: image },
      { new: true }
    );

    res.json({ message: 'Cover image updated!', coverImage: user.coverImage });
  } catch (err) {
    next(err);
  }
});

// ─── Remove Avatar ────────────────────────────────────────────────────────────
router.delete('/avatar', protect, async (req, res, next) => {
  try {
    await User.findByIdAndUpdate(req.user._id, { avatar: null });
    res.json({ message: 'Avatar removed' });
  } catch (err) {
    next(err);
  }
});

export default router;
