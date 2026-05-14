import express from 'express';
import Job from '../models/Job.js';
import User from '../models/User.js';
import { protect, restrictTo } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

const router = express.Router();

// All recruiter routes require login + recruiter role
router.use(protect);
router.use(restrictTo('recruiter', 'admin'));

// ─── Get My Posted Jobs ───────────────────────────────────────────────────────
router.get('/jobs', async (req, res, next) => {
  try {
    const jobs = await Job.find({ postedBy: req.user._id })
      .sort({ createdAt: -1 });
    res.json({ jobs });
  } catch (err) {
    next(err);
  }
});

// ─── Get Applicants for a Job ─────────────────────────────────────────────────
router.get('/jobs/:jobId/applicants', async (req, res, next) => {
  try {
    const job = await Job.findOne({ _id: req.params.jobId, postedBy: req.user._id })
      .populate('applicants', 'fullName avatar headline location skills email');

    if (!job) throw new AppError('Job not found or not authorized', 404);

    res.json({ applicants: job.applicants, job: { title: job.title, company: job.company } });
  } catch (err) {
    next(err);
  }
});

// ─── Toggle Job Active/Closed ─────────────────────────────────────────────────
router.patch('/jobs/:jobId', async (req, res, next) => {
  try {
    const job = await Job.findOne({ _id: req.params.jobId, postedBy: req.user._id });
    if (!job) throw new AppError('Job not found', 404);

    if (req.body.isActive !== undefined) job.isActive = req.body.isActive;
    await job.save();

    res.json({ message: 'Job updated', job });
  } catch (err) {
    next(err);
  }
});

// ─── Delete Job ───────────────────────────────────────────────────────────────
router.delete('/jobs/:jobId', async (req, res, next) => {
  try {
    const job = await Job.findOneAndDelete({ _id: req.params.jobId, postedBy: req.user._id });
    if (!job) throw new AppError('Job not found', 404);
    res.json({ message: 'Job deleted' });
  } catch (err) {
    next(err);
  }
});

export default router;
