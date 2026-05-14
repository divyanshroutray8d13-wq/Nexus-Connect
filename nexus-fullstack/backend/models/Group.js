import mongoose from 'mongoose';

const postSchema = new mongoose.Schema(
  {
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    content: { type: String, required: true, maxlength: 3000 },
    image: String,
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    comments: [
      {
        author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        content: { type: String, maxlength: 1000 },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    isPinned: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const memberSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  role: { type: String, enum: ['member', 'moderator', 'admin'], default: 'member' },
  joinedAt: { type: Date, default: Date.now },
  status: { type: String, enum: ['active', 'banned'], default: 'active' },
});

const groupSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Group name is required'],
      trim: true,
      minlength: [3, 'Name too short'],
      maxlength: [100, 'Name too long'],
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: [2000, 'Description too long'],
    },
    about: {
      type: String,
      maxlength: [5000],
    },
    category: {
      type: String,
      enum: ['technology', 'business', 'design', 'marketing', 'education', 'healthcare', 'finance', 'engineering', 'science', 'arts', 'sports', 'other'],
      default: 'other',
    },
    tags: [{ type: String, trim: true }],
    coverImage: { type: String, default: null },
    avatar: { type: String, default: null },
    privacy: {
      type: String,
      enum: ['public', 'private', 'invite_only'],
      default: 'public',
    },
    rules: [
      {
        title: String,
        description: String,
      },
    ],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    members: [memberSchema],
    pendingRequests: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    posts: [postSchema],
    isActive: { type: Boolean, default: true },
    totalPosts: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Auto-generate slug from name
groupSchema.pre('save', function (next) {
  if (this.isModified('name') && !this.slug) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .slice(0, 80) + '-' + Date.now().toString(36);
  }
  next();
});

// Virtual: member count
groupSchema.virtual('memberCount').get(function () {
  return this.members.filter(m => m.status === 'active').length;
});

groupSchema.set('toJSON', { virtuals: true });
groupSchema.set('toObject', { virtuals: true });

groupSchema.index({ name: 'text', description: 'text', tags: 'text' });
groupSchema.index({ category: 1, privacy: 1 });

const Group = mongoose.model('Group', groupSchema);
export default Group;
