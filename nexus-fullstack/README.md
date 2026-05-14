# ✦ Nexus — Full-Stack Professional Networking Platform

A complete full-stack application with React frontend + Node.js/Express backend, featuring:
- **JWT Authentication** (access + refresh token rotation)
- **Email OTP Verification** (signup & 2FA login)
- **OAuth 2.0** (Google + GitHub)
- **Password reset via email link**
- **All pages wired** — every nav link goes to a real page
- **Same UI design** throughout (glassmorphism gradient theme)

---

## 📁 Project Structure

```
nexus-fullstack/
├── frontend/          # React + Vite + TypeScript + Tailwind
│   └── src/
│       ├── pages/
│       │   ├── Landing.tsx
│       │   ├── auth/          # Login, Register, VerifyEmail, ForgotPassword, ResetPassword, OAuthCallback
│       │   ├── app/           # Dashboard, Feed, Profile, EditProfile, Jobs, JobDetail, Network, Messages, Notifications, Settings
│       │   └── info/          # About, Blog, Careers, Press, Help, Privacy, Terms, Security, Contact
│       ├── components/
│       │   ├── layout/        # Navbar, Footer, PageWrapper
│       │   └── shared/        # GlassCard
│       ├── context/           # AuthContext
│       └── lib/               # api.js (API client)
└── backend/           # Node.js + Express + MongoDB
    ├── server.js
    ├── models/        # User, Job, Post, Message, Notification
    ├── routes/        # auth, users, jobs, network, messages, posts, notifications, settings, static
    ├── services/      # jwt, otp, email
    ├── middleware/    # auth, errorHandler, validate
    └── config/        # db, passport
```

---

## 🚀 Setup & Run

### 1. Backend

```bash
cd backend
cp .env.example .env      # Fill in your values
npm install
npm run dev               # Starts on http://localhost:5000
```

**Required .env values:**
```
MONGODB_URI=mongodb://localhost:27017/nexus
JWT_ACCESS_SECRET=your_secret_here
JWT_REFRESH_SECRET=your_refresh_secret_here
EMAIL_HOST=smtp.gmail.com
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_gmail_app_password    # Use App Password, not real password
FRONTEND_URL=http://localhost:5173
```

**Optional (for OAuth):**
```
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
GITHUB_CLIENT_ID=...
GITHUB_CLIENT_SECRET=...
```

### 2. Frontend

```bash
cd frontend
cp .env.example .env
npm install               # or pnpm install
npm run dev               # Starts on http://localhost:5173
```

---

## 🔐 Auth Flow

| Flow | Steps |
|------|-------|
| **Register** | Fill form → OTP sent to email → Enter 6-digit code → Verified + logged in |
| **Login** | Email + password → If 2FA on: OTP sent → Enter code → Logged in |
| **OAuth** | Click Google/GitHub → Redirect → Auto logged in |
| **Forgot Password** | Enter email → Reset link sent → Click link → Set new password |
| **Token Refresh** | Auto-refreshes silently when access token expires (15 min) |

---

## 📄 All Pages & Routes

### Public
| Route | Page |
|-------|------|
| `/` | Landing |
| `/login` | Sign In |
| `/register` | Sign Up |
| `/verify-email` | OTP Verification |
| `/forgot-password` | Password Reset Request |
| `/reset-password` | Set New Password |
| `/oauth/callback` | OAuth Handler |
| `/jobs` | Job Listings |
| `/jobs/:id` | Job Detail |
| `/about` | About Us |
| `/blog` | Blog |
| `/careers` | Careers |
| `/press` | Press |
| `/help` | Help Center |
| `/privacy` | Privacy Policy |
| `/terms` | Terms of Service |
| `/security` | Security Info |
| `/contact` | Contact Us |

### Protected (requires login)
| Route | Page |
|-------|------|
| `/dashboard` | Dashboard |
| `/feed` | Social Feed |
| `/profile/:id` | User Profile |
| `/profile/edit` | Edit Profile |
| `/network` | Connections |
| `/messages` | Inbox |
| `/messages/:userId` | Thread |
| `/notifications` | Notifications |
| `/settings` | Account Settings |

---

## 🌐 API Endpoints

All prefixed with `/api`

- `POST /auth/register` → Create account, send email OTP
- `POST /auth/verify-email` → Verify OTP, get tokens
- `POST /auth/login` → Login with password
- `POST /auth/verify-login-otp` → Verify 2FA OTP
- `POST /auth/refresh` → Rotate refresh token
- `POST /auth/logout` → Invalidate refresh token
- `POST /auth/forgot-password` → Send reset email
- `POST /auth/reset-password` → Set new password
- `GET /auth/google` → OAuth with Google
- `GET /auth/github` → OAuth with GitHub
- `GET /users/search?q=` → Search users
- `GET /users/:id` → Get profile
- `PATCH /users/me/profile` → Update profile
- `GET /jobs` → List/search jobs
- `POST /jobs/:id/apply` → Apply to job
- `POST /network/connect/:id` → Send connection request
- `POST /network/accept/:id` → Accept request
- `GET /messages/conversations` → Get inbox
- `POST /messages/:userId` → Send message
- `GET /posts/feed` → Get feed
- `POST /posts` → Create post
- `GET /notifications` → Get notifications
- `PATCH /settings` → Update settings
- `GET /about`, `/blog`, `/careers`, etc. → Static content

---

## 📧 Email Setup (Gmail)

1. Go to Google Account → Security → 2-Step Verification → App passwords
2. Create an app password for "Mail"
3. Use that 16-character password as `EMAIL_PASS` in `.env`

---

## 🛡️ Security Features

- Passwords hashed with **bcrypt** (cost factor 12)
- OTPs hashed with **bcrypt** before storage
- Access tokens expire in **15 minutes**
- Refresh tokens rotate on every use
- Max **5 active sessions** per user
- Auth endpoints **rate-limited** (20 req/15 min)
- **Helmet** security headers
- **CORS** restricted to frontend URL
- Email enumeration prevention on forgot-password
