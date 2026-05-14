import express from 'express';
import passport from 'passport';
import User from '../models/User.js';
import { generateTokenPair, verifyRefreshToken } from '../services/jwt.js';
import { generateOTP, hashOTP, verifyOTP, getOTPExpiry, isOTPExpired, generateSecureToken } from '../services/otp.js';
import { sendVerificationOTP, sendLoginOTP, sendPasswordResetEmail, sendWelcomeEmail } from '../services/email.js';
import { protect } from '../middleware/auth.js';
import { registerValidation, loginValidation, otpValidation, resetPasswordValidation, validate } from '../middleware/validate.js';
import { AppError } from '../middleware/errorHandler.js';

const router = express.Router();

// ─── Register ─────────────────────────────────────────────────────────────────
router.post('/register', registerValidation, validate, async (req, res, next) => {
  try {
    const { fullName, email, password, role, companyName, jobTitle, companySize } = req.body;

    const existing = await User.findOne({ email });
    if (existing) throw new AppError('Email already registered', 409);

    // Build user data
    const userData = { fullName, email, password };
    if (role === 'recruiter') userData.role = 'recruiter';
    if (companyName) userData.headline = jobTitle ? jobTitle + ' at ' + companyName : companyName;
    if (companyName) userData.about = companySize ? 'Company size: ' + companySize : '';

    const user = await User.create(userData);

    // Send email OTP for verification
    const otp = generateOTP();
    user.otpHash = await hashOTP(otp);
    user.otpExpires = getOTPExpiry();
    user.otpPurpose = 'verify_email';
    await user.save({ validateBeforeSave: false });

    await sendVerificationOTP(email, fullName, otp);

    res.status(201).json({
      message: 'Account created! Please verify your email with the OTP sent.',
      email,
      requiresVerification: true,
    });
  } catch (err) {
    next(err);
  }
});

// ─── Verify Email OTP ─────────────────────────────────────────────────────────
router.post('/verify-email', otpValidation, validate, async (req, res, next) => {
  try {
    const { email, otp } = req.body;

    const user = await User.findOne({ email })
      .select('+otpHash +otpExpires +otpPurpose +refreshTokens');

    if (!user) throw new AppError('User not found', 404);
    if (user.isEmailVerified) throw new AppError('Email already verified', 400);
    if (!user.otpHash || user.otpPurpose !== 'verify_email') throw new AppError('No verification OTP found. Request a new one.', 400);
    if (isOTPExpired(user.otpExpires)) throw new AppError('OTP has expired. Request a new one.', 410);

    const isValid = await verifyOTP(otp, user.otpHash);
    if (!isValid) throw new AppError('Invalid OTP', 401);

    // Clear OTP, mark verified
    user.isEmailVerified = true;
    user.otpHash = undefined;
    user.otpExpires = undefined;
    user.otpPurpose = undefined;

    const { accessToken, refreshToken } = generateTokenPair(user._id, user.role);
    user.refreshTokens = [...(user.refreshTokens || []), refreshToken];
    await user.save({ validateBeforeSave: false });

    await sendWelcomeEmail(email, user.fullName).catch(() => {}); // non-blocking

    res.json({
      message: 'Email verified successfully!',
      accessToken,
      refreshToken,
      user: user.toPublicProfile(),
    });
  } catch (err) {
    next(err);
  }
});

// ─── Resend Email OTP ─────────────────────────────────────────────────────────
router.post('/resend-otp', async (req, res, next) => {
  try {
    const { email, purpose = 'verify_email' } = req.body;
    if (!email) throw new AppError('Email is required', 400);

    const user = await User.findOne({ email }).select('+otpHash +otpExpires +otpPurpose');
    if (!user) throw new AppError('User not found', 404);
    if (purpose === 'verify_email' && user.isEmailVerified) throw new AppError('Email already verified', 400);

    // Rate limit: don't allow resend too fast
    if (user.otpExpires && new Date(user.otpExpires) > new Date(Date.now() - 60 * 1000)) {
      throw new AppError('Please wait 60 seconds before requesting a new OTP', 429);
    }

    const otp = generateOTP();
    user.otpHash = await hashOTP(otp);
    user.otpExpires = getOTPExpiry();
    user.otpPurpose = purpose;
    await user.save({ validateBeforeSave: false });

    if (purpose === 'login') {
      await sendLoginOTP(email, user.fullName, otp);
    } else {
      await sendVerificationOTP(email, user.fullName, otp);
    }

    res.json({ message: 'OTP sent to your email' });
  } catch (err) {
    next(err);
  }
});

// ─── Login (password) ─────────────────────────────────────────────────────────
router.post('/login', loginValidation, validate, async (req, res, next) => {
  try {
    const { email, password, otpRequired } = req.body;

    const user = await User.findOne({ email })
      .select('+password +otpHash +otpExpires +otpPurpose +refreshTokens');

    if (!user || !user.password) throw new AppError('Invalid email or password', 401);
    if (!user.isActive) throw new AppError('Account has been deactivated', 403);

    const isMatch = await user.comparePassword(password);
    if (!isMatch) throw new AppError('Invalid email or password', 401);

    if (!user.isEmailVerified) {
      // Auto-send OTP for unverified
      const otp = generateOTP();
      user.otpHash = await hashOTP(otp);
      user.otpExpires = getOTPExpiry();
      user.otpPurpose = 'verify_email';
      await user.save({ validateBeforeSave: false });
      await sendVerificationOTP(email, user.fullName, otp);

      return res.status(403).json({
        error: 'Email not verified',
        message: 'A verification code has been sent to your email.',
        requiresVerification: true,
        email,
      });
    }

    // Optional: 2FA via email OTP
    if (user.settings?.twoFactorEnabled) {
      const otp = generateOTP();
      user.otpHash = await hashOTP(otp);
      user.otpExpires = getOTPExpiry();
      user.otpPurpose = 'login';
      await user.save({ validateBeforeSave: false });
      await sendLoginOTP(email, user.fullName, otp);

      return res.json({
        message: 'Login OTP sent to your email. Please verify.',
        requires2FA: true,
        email,
      });
    }

    user.lastSeen = new Date();
    const { accessToken, refreshToken } = generateTokenPair(user._id, user.role);
    user.refreshTokens = [...(user.refreshTokens || []).slice(-4), refreshToken]; // max 5 devices
    await user.save({ validateBeforeSave: false });

    res.json({
      message: 'Login successful',
      accessToken,
      refreshToken,
      user: user.toPublicProfile(),
    });
  } catch (err) {
    next(err);
  }
});

// ─── Verify Login OTP (2FA) ───────────────────────────────────────────────────
router.post('/verify-login-otp', otpValidation, validate, async (req, res, next) => {
  try {
    const { email, otp } = req.body;

    const user = await User.findOne({ email })
      .select('+otpHash +otpExpires +otpPurpose +refreshTokens');

    if (!user) throw new AppError('User not found', 404);
    if (!user.otpHash || user.otpPurpose !== 'login') throw new AppError('No login OTP found', 400);
    if (isOTPExpired(user.otpExpires)) throw new AppError('OTP has expired', 410);

    const isValid = await verifyOTP(otp, user.otpHash);
    if (!isValid) throw new AppError('Invalid OTP', 401);

    user.otpHash = undefined;
    user.otpExpires = undefined;
    user.otpPurpose = undefined;
    user.lastSeen = new Date();

    const { accessToken, refreshToken } = generateTokenPair(user._id, user.role);
    user.refreshTokens = [...(user.refreshTokens || []).slice(-4), refreshToken];
    await user.save({ validateBeforeSave: false });

    res.json({
      message: '2FA verified. Login successful.',
      accessToken,
      refreshToken,
      user: user.toPublicProfile(),
    });
  } catch (err) {
    next(err);
  }
});

// ─── Refresh Access Token ─────────────────────────────────────────────────────
router.post('/refresh', async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) throw new AppError('Refresh token required', 400);

    let payload;
    try {
      payload = verifyRefreshToken(refreshToken);
    } catch {
      throw new AppError('Invalid or expired refresh token', 401);
    }

    const user = await User.findById(payload.sub).select('+refreshTokens');
    if (!user) throw new AppError('User not found', 404);
    if (!user.refreshTokens.includes(refreshToken)) throw new AppError('Refresh token revoked', 401);

    // Rotate refresh token
    user.refreshTokens = user.refreshTokens.filter((t) => t !== refreshToken);
    const { accessToken, refreshToken: newRefreshToken } = generateTokenPair(user._id, user.role);
    user.refreshTokens.push(newRefreshToken);
    await user.save({ validateBeforeSave: false });

    res.json({ accessToken, refreshToken: newRefreshToken });
  } catch (err) {
    next(err);
  }
});

// ─── Logout ───────────────────────────────────────────────────────────────────
router.post('/logout', protect, async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    const user = await User.findById(req.user._id).select('+refreshTokens');
    if (user && refreshToken) {
      user.refreshTokens = user.refreshTokens.filter((t) => t !== refreshToken);
      await user.save({ validateBeforeSave: false });
    }
    res.json({ message: 'Logged out successfully' });
  } catch (err) {
    next(err);
  }
});

// ─── Logout All Devices ───────────────────────────────────────────────────────
router.post('/logout-all', protect, async (req, res, next) => {
  try {
    await User.findByIdAndUpdate(req.user._id, { refreshTokens: [] });
    res.json({ message: 'Logged out from all devices' });
  } catch (err) {
    next(err);
  }
});

// ─── Forgot Password ──────────────────────────────────────────────────────────
router.post('/forgot-password', async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) throw new AppError('Email is required', 400);

    const user = await User.findOne({ email }).select('+resetPasswordToken +resetPasswordExpires');
    // Always respond success to prevent email enumeration
    if (!user) {
      return res.json({ message: 'If that email exists, a reset link has been sent.' });
    }

    const token = generateSecureToken();
    user.resetPasswordToken = token;
    user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    await user.save({ validateBeforeSave: false });

    const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;
    await sendPasswordResetEmail(email, user.fullName, resetUrl);

    res.json({ message: 'If that email exists, a reset link has been sent.' });
  } catch (err) {
    next(err);
  }
});

// ─── Reset Password ───────────────────────────────────────────────────────────
router.post('/reset-password', resetPasswordValidation, validate, async (req, res, next) => {
  try {
    const { token, password } = req.body;

    const user = await User.findOne({ resetPasswordToken: token })
      .select('+resetPasswordToken +resetPasswordExpires +refreshTokens');

    if (!user) throw new AppError('Invalid or expired reset token', 400);
    if (new Date() > user.resetPasswordExpires) throw new AppError('Reset link has expired. Please request a new one.', 410);

    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    user.refreshTokens = []; // invalidate all sessions
    await user.save();

    res.json({ message: 'Password reset successfully. Please log in with your new password.' });
  } catch (err) {
    next(err);
  }
});

// ─── Get Current User ─────────────────────────────────────────────────────────
router.get('/me', protect, async (req, res) => {
  res.json({ user: req.user.toPublicProfile() });
});

// ─── OAuth: Google ────────────────────────────────────────────────────────────
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'], session: false }));

router.get('/google/callback', passport.authenticate('google', { session: false, failureRedirect: `${process.env.FRONTEND_URL}/login?error=oauth_failed` }), async (req, res) => {
  const { accessToken, refreshToken } = generateTokenPair(req.user._id, req.user.role);
  await User.findByIdAndUpdate(req.user._id, { $push: { refreshTokens: refreshToken } });
  // Redirect to frontend with tokens in query (frontend should store immediately)
  res.redirect(`${process.env.FRONTEND_URL}/oauth/callback?accessToken=${accessToken}&refreshToken=${refreshToken}`);
});

// ─── OAuth: GitHub ────────────────────────────────────────────────────────────
router.get('/github', passport.authenticate('github', { scope: ['user:email'], session: false }));

router.get('/github/callback', passport.authenticate('github', { session: false, failureRedirect: `${process.env.FRONTEND_URL}/login?error=oauth_failed` }), async (req, res) => {
  const { accessToken, refreshToken } = generateTokenPair(req.user._id, req.user.role);
  await User.findByIdAndUpdate(req.user._id, { $push: { refreshTokens: refreshToken } });
  res.redirect(`${process.env.FRONTEND_URL}/oauth/callback?accessToken=${accessToken}&refreshToken=${refreshToken}`);
});

export default router;
