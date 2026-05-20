import express from 'express';
import Job from '../models/Job.js';
import { protect, optionalAuth, restrictTo } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

const router = express.Router();

// ─── Get All / Search Jobs ────────────────────────────────────────────────────
router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const { q, location, category, type, experienceLevel, page = 1, limit = 20 } = req.query;
    const filter = { isActive: true };
    if (q) filter.$text = { $search: q };
    if (location) filter.location = { $regex: location, $options: 'i' };
    if (category) filter.category = category;
    if (type) filter.type = type;
    if (experienceLevel) filter.experienceLevel = experienceLevel;

    const [jobs, total] = await Promise.all([
      Job.find(filter)
        .sort(q ? { score: { $meta: 'textScore' }, createdAt: -1 } : { createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(parseInt(limit))
        .populate('postedBy', 'fullName avatar headline'),
      Job.countDocuments(filter),
    ]);

    res.json({ jobs, total, page: parseInt(page), totalPages: Math.ceil(total / limit) });
  } catch (err) { next(err); }
});

// ─── Get Jobs by Category ─────────────────────────────────────────────────────
router.get('/categories', async (req, res) => {
  const categories = [
    { id: 'engineering', label: 'Engineering', count: 0 },
    { id: 'design', label: 'Design', count: 0 },
    { id: 'marketing', label: 'Marketing', count: 0 },
    { id: 'sales', label: 'Sales', count: 0 },
    { id: 'operations', label: 'Operations', count: 0 },
    { id: 'healthcare', label: 'Healthcare', count: 0 },
    { id: 'education', label: 'Education', count: 0 },
    { id: 'finance', label: 'Finance', count: 0 },
  ];
  const counts = await Job.aggregate([
    { $match: { isActive: true } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
  ]);
  counts.forEach(({ _id, count }) => {
    const cat = categories.find((c) => c.id === _id);
    if (cat) cat.count = count;
  });
  res.json({ categories });
});

// ─── IMPORTANT: /me/* routes MUST be before /:jobId ──────────────────────────

// ─── Get Saved Jobs ───────────────────────────────────────────────────────────
router.get('/me/saved', protect, async (req, res, next) => {
  try {
    const jobs = await Job.find({ savedBy: req.user._id, isActive: true })
      .sort({ createdAt: -1 })
      .populate('postedBy', 'fullName avatar');
    res.json({ jobs });
  } catch (err) { next(err); }
});

// ─── Post a Job ───────────────────────────────────────────────────────────────
router.post('/', protect, restrictTo('recruiter', 'admin'), async (req, res, next) => {
  try {
    const job = await Job.create({ ...req.body, postedBy: req.user._id });
    res.status(201).json({ message: 'Job posted!', job });
  } catch (err) { next(err); }
});

// ─── Get Single Job — MUST BE AFTER /me/* ────────────────────────────────────
router.get('/:jobId', optionalAuth, async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.jobId).populate('postedBy', 'fullName avatar headline');
    if (!job || !job.isActive) throw new AppError('Job not found', 404);

    await Job.findByIdAndUpdate(job._id, { $inc: { views: 1 } });

    const data = job.toObject();
    if (req.user) {
      data.hasApplied = job.applicants.some((a) => a.toString() === req.user._id.toString());
      data.isSaved = job.savedBy.some((s) => s.toString() === req.user._id.toString());
    }
    res.json({ job: data });
  } catch (err) { next(err); }
});

// ─── Apply to Job ─────────────────────────────────────────────────────────────
router.post('/:jobId/apply', protect, async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job || !job.isActive) throw new AppError('Job not found', 404);
    if (job.applicants.includes(req.user._id)) throw new AppError('Already applied', 409);
    job.applicants.push(req.user._id);
    await job.save();
    res.json({ message: 'Application submitted!' });
  } catch (err) { next(err); }
});

// ─── Save / Unsave Job ────────────────────────────────────────────────────────
router.post('/:jobId/save', protect, async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) throw new AppError('Job not found', 404);
    const isSaved = job.savedBy.some((s) => s.toString() === req.user._id.toString());
    if (isSaved) {
      job.savedBy = job.savedBy.filter((s) => s.toString() !== req.user._id.toString());
    } else {
      job.savedBy.push(req.user._id);
    }
    await job.save();
    res.json({ message: isSaved ? 'Job unsaved' : 'Job saved', isSaved: !isSaved });
  } catch (err) { next(err); }
});

export default router;
