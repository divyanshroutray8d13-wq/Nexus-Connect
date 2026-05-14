import crypto from 'crypto';
import bcrypt from 'bcryptjs';

const OTP_EXPIRES_MINUTES = parseInt(process.env.OTP_EXPIRES_MINUTES || '10');

/**
 * Generate a 6-digit numeric OTP
 */
export const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

/**
 * Hash the OTP for secure storage (never store plain OTP)
 */
export const hashOTP = async (otp) => {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(otp, salt);
};

/**
 * Compare a plain OTP with a stored hash
 */
export const verifyOTP = async (otp, hash) => {
  return bcrypt.compare(otp, hash);
};

/**
 * Get OTP expiry timestamp
 */
export const getOTPExpiry = () => {
  return new Date(Date.now() + OTP_EXPIRES_MINUTES * 60 * 1000);
};

/**
 * Check if OTP has expired
 */
export const isOTPExpired = (expiresAt) => {
  return new Date() > new Date(expiresAt);
};

/**
 * Generate a secure random token for password reset (URL-safe)
 */
export const generateSecureToken = () => {
  return crypto.randomBytes(32).toString('hex');
};
