import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    companyLogo: String,
    location: { type: String, required: true },
    type: { type: String, enum: ['full-time', 'part-time', 'contract', 'internship', 'remote'], default: 'full-time' },
    category: {
      type: String,
      enum: ['engineering', 'design', 'marketing', 'sales', 'operations', 'healthcare', 'education', 'finance', 'other'],
      default: 'other',
    },
    salary: {
      min: Number,
      max: Number,
      currency: { type: String, default: 'USD' },
      period: { type: String, enum: ['hour', 'month', 'year'], default: 'year' },
    },
    description: { type: String, required: true },
    requirements: [String],
    benefits: [String],
    skills: [String],
    experienceLevel: { type: String, enum: ['entry', 'mid', 'senior', 'lead', 'executive'], default: 'mid' },
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    applicants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    savedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    isActive: { type: Boolean, default: true },
    deadline: Date,
    views: { type: Number, default: 0 },
  },
  { timestamps: true }
);

jobSchema.index({ title: 'text', company: 'text', description: 'text', skills: 'text' });
jobSchema.index({ category: 1, location: 1, type: 1 });

const Job = mongoose.model('Job', jobSchema);
export default Job;
