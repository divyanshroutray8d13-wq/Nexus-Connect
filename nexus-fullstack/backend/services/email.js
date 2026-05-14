import nodemailer from 'nodemailer';

// ─── Transporter ─────────────────────────────────────────────────────────────
const createTransporter = () => {
  if (process.env.NODE_ENV === 'development' && !process.env.EMAIL_USER) {
    // Use Ethereal (fake SMTP) for development if no real credentials
    return nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      auth: {
        user: 'ethereal_user',
        pass: 'ethereal_pass',
      },
    });
  }

  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT || '587'),
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
    tls: {
      rejectUnauthorized: false,
    },
  });
};

// ─── Base Email Template ──────────────────────────────────────────────────────
const baseTemplate = (content) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Nexus</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #f4f4f8; margin: 0; padding: 0; }
    .wrapper { max-width: 600px; margin: 40px auto; background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.08); }
    .header { background: linear-gradient(135deg, #4f46e5, #7c3aed, #ec4899); padding: 40px 32px; text-align: center; }
    .header h1 { color: white; margin: 0; font-size: 28px; font-weight: 800; letter-spacing: -0.5px; }
    .body { padding: 40px 32px; }
    .body p { color: #374151; font-size: 16px; line-height: 1.6; margin: 0 0 16px; }
    .otp-box { background: linear-gradient(135deg, #f0f0ff, #fdf2ff); border: 2px solid #7c3aed22; border-radius: 12px; text-align: center; padding: 24px; margin: 24px 0; }
    .otp-code { font-size: 48px; font-weight: 900; letter-spacing: 12px; color: #4f46e5; font-family: 'Courier New', monospace; }
    .otp-expires { font-size: 13px; color: #6b7280; margin-top: 8px; }
    .btn { display: inline-block; background: linear-gradient(135deg, #4f46e5, #7c3aed); color: white; text-decoration: none; padding: 14px 32px; border-radius: 50px; font-weight: 700; font-size: 16px; margin: 16px 0; }
    .divider { border: none; border-top: 1px solid #e5e7eb; margin: 24px 0; }
    .footer { background: #f9fafb; padding: 24px 32px; text-align: center; }
    .footer p { color: #9ca3af; font-size: 13px; margin: 0; }
    .warning { background: #fef3c7; border-left: 4px solid #f59e0b; padding: 12px 16px; border-radius: 8px; margin: 16px 0; font-size: 14px; color: #92400e; }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="header">
      <h1>✦ Nexus</h1>
    </div>
    <div class="body">
      ${content}
    </div>
    <div class="footer">
      <p>© 2026 Nexus. All rights reserved.</p>
      <p style="margin-top:4px;">If you didn't request this, you can safely ignore this email.</p>
    </div>
  </div>
</body>
</html>
`;

// ─── Email Templates ──────────────────────────────────────────────────────────
const templates = {
  verifyEmail: (name, otp) => baseTemplate(`
    <p>Hi <strong>${name}</strong>,</p>
    <p>Welcome to Nexus! Please verify your email address using the code below:</p>
    <div class="otp-box">
      <div class="otp-code">${otp}</div>
      <p class="otp-expires">This code expires in 10 minutes</p>
    </div>
    <div class="warning">
      🔒 Never share this code with anyone. Nexus will never ask for your OTP.
    </div>
    <p>If you didn't create an account, you can safely ignore this email.</p>
  `),

  loginOTP: (name, otp) => baseTemplate(`
    <p>Hi <strong>${name}</strong>,</p>
    <p>Your Nexus login verification code is:</p>
    <div class="otp-box">
      <div class="otp-code">${otp}</div>
      <p class="otp-expires">This code expires in 10 minutes</p>
    </div>
    <div class="warning">
      🔒 Never share this code. If you didn't request this login, change your password immediately.
    </div>
  `),

  resetPassword: (name, resetUrl) => baseTemplate(`
    <p>Hi <strong>${name}</strong>,</p>
    <p>We received a request to reset your Nexus password. Click the button below to set a new password:</p>
    <div style="text-align:center; margin: 32px 0;">
      <a href="${resetUrl}" class="btn">Reset My Password</a>
    </div>
    <hr class="divider">
    <p style="font-size:13px; color:#6b7280;">Or copy this link into your browser:</p>
    <p style="word-break:break-all; font-size:13px; color:#4f46e5;">${resetUrl}</p>
    <div class="warning">
      ⚠️ This link expires in 1 hour. If you didn't request this, contact our support immediately.
    </div>
  `),

  connectionRequest: (name, senderName) => baseTemplate(`
    <p>Hi <strong>${name}</strong>,</p>
    <p><strong>${senderName}</strong> wants to connect with you on Nexus!</p>
    <div style="text-align:center; margin: 32px 0;">
      <a href="${process.env.FRONTEND_URL}/network" class="btn">View Request</a>
    </div>
  `),

  welcomeEmail: (name) => baseTemplate(`
    <p>Hi <strong>${name}</strong>,</p>
    <p>🎉 Your Nexus account is verified and ready to go!</p>
    <p>Here's how to get started:</p>
    <ul style="color:#374151; line-height:2;">
      <li>Complete your profile to attract opportunities</li>
      <li>Search for jobs in your field</li>
      <li>Connect with professionals in your industry</li>
      <li>Share your expertise with posts</li>
    </ul>
    <div style="text-align:center; margin: 32px 0;">
      <a href="${process.env.FRONTEND_URL}/dashboard" class="btn">Go to Dashboard →</a>
    </div>
  `),
};

// ─── Send Email ───────────────────────────────────────────────────────────────
export const sendEmail = async ({ to, subject, html }) => {
  const transporter = createTransporter();

  const info = await transporter.sendMail({
    from: process.env.EMAIL_FROM || 'Nexus <noreply@nexus.app>',
    to,
    subject,
    html,
  });

  if (process.env.NODE_ENV === 'development') {
    console.log(`📧 Email sent to ${to} | Preview: ${nodemailer.getTestMessageUrl(info)}`);
  }

  return info;
};

// ─── Convenience senders ──────────────────────────────────────────────────────
export const sendVerificationOTP = (email, name, otp) =>
  sendEmail({ to: email, subject: '🔐 Verify your Nexus account', html: templates.verifyEmail(name, otp) });

export const sendLoginOTP = (email, name, otp) =>
  sendEmail({ to: email, subject: '🔑 Your Nexus login code', html: templates.loginOTP(name, otp) });

export const sendPasswordResetEmail = (email, name, resetUrl) =>
  sendEmail({ to: email, subject: '🔒 Reset your Nexus password', html: templates.resetPassword(name, resetUrl) });

export const sendWelcomeEmail = (email, name) =>
  sendEmail({ to: email, subject: '🎉 Welcome to Nexus!', html: templates.welcomeEmail(name) });

export const sendConnectionRequestEmail = (email, name, senderName) =>
  sendEmail({ to: email, subject: `👋 ${senderName} wants to connect on Nexus`, html: templates.connectionRequest(name, senderName) });
