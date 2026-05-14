import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const experienceSchema = new mongoose.Schema({
  title: String,
  company: String,
  location: String,
  startDate: Date,
  endDate: Date,
  isCurrent: { type: Boolean, default: false },
  description: String,
});

const educationSchema = new mongoose.Schema({
  school: String,
  degree: String,
  field: String,
  startYear: Number,
  endYear: Number,
  description: String,
});

const endorsementSchema = new mongoose.Schema({
  skill: { type: String, required: true, trim: true },
  endorsedBy: [
    {
      user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      endorsedAt: { type: Date, default: Date.now },
    },
  ],
});

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
    },
    password: {
      type: String,
      minlength: [8, 'Password must be at least 8 characters'],
      select: false,
    },
    avatar: { type: String, default: null },
    coverImage: { type: String, default: null },
    headline: { type: String, maxlength: [220], default: '' },
    location: { type: String, default: '' },
    about: { type: String, maxlength: [2600], default: '' },
    website: { type: String, default: '' },
    skills: [{ type: String, trim: true }],
    endorsements: [endorsementSchema],
    experience: [experienceSchema],
    education: [educationSchema],

    isEmailVerified: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    role: { type: String, enum: ['user', 'admin', 'recruiter'], default: 'user' },

    otpHash: { type: String, select: false },
    otpExpires: { type: Date, select: false },
    otpPurpose: { type: String, enum: ['verify_email', 'login', 'reset_password'], select: false },
    refreshTokens: { type: [String], select: false, default: [] },
    oauth: { googleId: String, githubId: String },
    resetPasswordToken: { type: String, select: false },
    resetPasswordExpires: { type: Date, select: false },

    connections: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    pendingConnections: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    sentConnections: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    followers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    following: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    groups: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Group' }],

    settings: {
      emailNotifications: { type: Boolean, default: true },
      connectionRequests: { type: Boolean, default: true },
      messageNotifications: { type: Boolean, default: true },
      jobAlerts: { type: Boolean, default: true },
      profileVisibility: { type: String, enum: ['public', 'connections', 'private'], default: 'public' },
      twoFactorEnabled: { type: Boolean, default: false },
      theme: { type: String, enum: ['light', 'dark', 'system'], default: 'system' },
    },

    lastSeen: { type: Date, default: Date.now },
    profileViews: { type: Number, default: 0 },
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password') || !this.password) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  if (!this.password) return false;
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.toPublicProfile = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.otpHash;
  delete obj.otpExpires;
  delete obj.otpPurpose;
  delete obj.refreshTokens;
  delete obj.resetPasswordToken;
  delete obj.resetPasswordExpires;
  return obj;
};

userSchema.index({ fullName: 'text', headline: 'text', skills: 'text' });

const User = mongoose.model('User', userSchema);
export default User;
