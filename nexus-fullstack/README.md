# ✦ Nexus — Professional Networking Platform

> A full-stack LinkedIn-style professional networking web application built with the MERN stack, featuring secure authentication, job listings, real-time messaging, groups, skill endorsements, and a recruiter portal.

---

## 📌 Project Info

| Field | Details |
|-------|---------|
| **Title** | Unavailability of a Professional Networking Platform for Higher Education Students for Continuous Professional Development |
| **Type** | Individual Project — Full Stack |
| **Duration** | 120 Hours |
| **Program** | Global Professional Internship (GPI) — Cloud Counselage |
| **Stack** | MongoDB · Express.js · React · Node.js · TypeScript · Tailwind CSS |

---

## 🚀 Features

### Authentication & Security
- Email registration with **6-digit OTP verification**
- **JWT authentication** — 15-minute access tokens + 7-day rotating refresh tokens
- **Google OAuth 2.0** and **GitHub OAuth 2.0** sign-in
- **Two-factor authentication** via email OTP
- **Password reset** via secure tokenized email link (1-hour expiry)
- Bcrypt password hashing (cost factor 12)
- Rate limiting, Helmet security headers, CORS protection

### User Profiles
- Profile photo upload with live preview (JPEG, PNG, WebP, GIF — max 5MB)
- Cover image upload
- Headline, about, location, website
- Work experience and education sections
- Skills list with **endorsement system** — connections can endorse skills, see who endorsed

### Jobs
- Browse and search job listings by keyword, location, category
- Filter by job type, experience level
- Apply to jobs — applications linked to your Nexus profile
- Save jobs for later
- **Recruiter portal** — post jobs, manage listings, toggle active/closed, view applicants

### Groups
- Create groups with cover image, icon, description, rules, and tags
- Privacy levels: **Public** (open join), **Private** (approval required), **Invite Only**
- Post text + images in group discussions
- Like and comment on posts
- Role-based moderation: **Admin**, **Moderator**, **Member**
- Admins can approve/reject join requests, remove members, promote roles, delete posts

### Networking
- Send and accept connection requests
- Follow / unfollow users
- People You May Know suggestions
- Connection request email notifications

### Feed & Messaging
- Social feed — create posts, like, comment
- Direct messaging with full conversation inbox
- Message threads with real-time-style UI

### Notifications
- In-app notification centre — mark read, mark all read
- **Browser push notifications** via Service Worker — works when Nexus is closed
- Notifications for: connections, messages, endorsements, job activity

### Dual Role System
- **Job Seeker** — search jobs, build profile, network, join groups
- **Recruiter** — post jobs, manage listings, review applicant profiles, message candidates
- Role selected at signup — separate dashboards and navigation for each

### UI & Accessibility
- Glassmorphism design with animated gradient backgrounds
- **Dark / Light / System** theme switching with smooth transitions
- Fully responsive — mobile, tablet, desktop
- Consistent design language across all 30+ pages

---

## 📁 Project Structure

```
nexus-fullstack/
├── backend/                        # Node.js + Express API
│   ├── config/
│   │   ├── db.js                   # MongoDB connection
│   │   └── passport.js             # Google & GitHub OAuth strategies
│   ├── middleware/
│   │   ├── auth.js                 # JWT protect, restrictTo, optionalAuth
│   │   ├── errorHandler.js         # Global error handler + AppError class
│   │   └── validate.js             # express-validator rules
│   ├── models/
│   │   ├── User.js                 # User schema with endorsements, groups
│   │   ├── Group.js                # Group schema with posts, members, rules
│   │   ├── Job.js                  # Job listing schema
│   │   ├── Post.js                 # Feed post schema
│   │   ├── Message.js              # Direct message schema
│   │   └── Notification.js         # Notification schema
│   ├── routes/
│   │   ├── auth.js                 # Register, login, OTP, OAuth, refresh, logout
│   │   ├── users.js                # Profile CRUD, search, suggestions
│   │   ├── jobs.js                 # Job search, apply, save
│   │   ├── groups.js               # Groups CRUD, posts, members, moderation
│   │   ├── network.js              # Connections, follow/unfollow
│   │   ├── messages.js             # Conversations, threads, send
│   │   ├── posts.js                # Feed posts, likes, comments
│   │   ├── notifications.js        # List, mark read
│   │   ├── settings.js             # User settings, 2FA toggle
│   │   ├── endorsements.js         # Endorse/un-endorse skills
│   │   ├── upload.js               # Avatar & cover image upload (base64)
│   │   ├── recruiter.js            # Recruiter-only job management
│   │   └── static.js               # Help, Privacy, Terms, Security pages
│   ├── services/
│   │   ├── email.js                # Nodemailer + HTML email templates
│   │   ├── jwt.js                  # Token generation and verification
│   │   └── otp.js                  # OTP generation, hashing, expiry
│   └── server.js                   # Express app entry point
│
└── frontend/                       # React + Vite + TypeScript + Tailwind
    ├── public/
    │   └── sw.js                   # Service Worker for push notifications
    └── src/
        ├── app/
        │   └── App.tsx             # Root component with all routes
        ├── components/
        │   ├── layout/
        │   │   ├── Navbar.tsx      # Responsive navbar, role-based links
        │   │   ├── Footer.tsx      # Minimal footer
        │   │   └── PageWrapper.tsx # Background blobs, dark/light mode
        │   └── shared/
        │       ├── GlassCard.tsx         # Reusable glass card
        │       ├── AvatarUpload.tsx      # Profile photo upload with preview
        │       ├── CoverUpload.tsx       # Cover image upload
        │       └── SkillEndorsements.tsx # Skill endorsement system
        ├── context/
        │   ├── AuthContext.jsx     # Auth state, login/logout, user
        │   └── ThemeContext.tsx    # Dark/light/system theme
        ├── hooks/
        │   └── usePushNotifications.ts  # Browser push API hook
        ├── lib/
        │   └── api.js             # Typed API client — all endpoints
        └── pages/
            ├── Landing.tsx
            ├── auth/              # Login, Register, VerifyEmail, ForgotPassword,
            │                      # ResetPassword, RoleSelect, OAuthCallback
            ├── app/               # Dashboard, Feed, Profile, EditProfile,
            │                      # Jobs, JobDetail, Network, Messages,
            │                      # Notifications, Settings
            ├── groups/            # Groups, CreateGroup, GroupDetail
            ├── recruiter/         # RecruiterDashboard, PostJob, MyJobs, Applicants
            └── info/              # Help, Privacy, Terms, Security
```

---

## ⚙️ Setup & Installation

### Prerequisites
- Node.js v18+
- MongoDB (local) or MongoDB Atlas
- pnpm (`npm install -g pnpm`)
- Gmail account with App Password enabled

### 1. Clone / Extract the project
```bash
cd nexus-fullstack
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create your `.env` file (copy from `.env.example`):
```bash
copy .env.example .env
```

Fill in the required values:
```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173

MONGODB_URI=mongodb://127.0.0.1:27017/nexus

JWT_ACCESS_SECRET=your_secret_here
JWT_REFRESH_SECRET=your_refresh_secret_here

EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_16_char_app_password
EMAIL_FROM=Nexus <noreply@nexus.app>

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback

GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret
GITHUB_CALLBACK_URL=http://localhost:5000/api/auth/github/callback
```

Start the backend:
```bash
npm run dev
```

Expected output:
```
✅ MongoDB connected: 127.0.0.1
🚀 Nexus API running on http://localhost:5000
```

### 3. Frontend Setup
Open a second terminal:
```bash
cd frontend
pnpm install
pnpm dev
```

Expected output:
```
➜  Local:   http://localhost:5173
```

### 4. Open the app
Visit **http://localhost:5173**

---

## 🔐 Authentication Flows

### Email Registration
1. Choose role (Job Seeker / Recruiter) → fill signup form
2. 6-digit OTP sent to email → enter OTP to verify
3. Welcome email sent → JWT tokens issued → logged in

### Email Login
1. Enter email + password → logged in immediately
2. If 2FA enabled → OTP sent to email → enter to complete login

### Forgot Password
1. Click "Forgot password?" → enter email
2. Reset link sent to email (expires in 1 hour)
3. Click link → set new password → all sessions logged out

### Google / GitHub OAuth
1. Click provider button → redirected to OAuth screen
2. Approve → auto-redirected back → logged in
3. If email already exists → accounts linked automatically

---

## 📧 Gmail App Password Setup

1. Go to **myaccount.google.com → Security**
2. Enable **2-Step Verification**
3. Search for **"App passwords"** → create one named `Nexus`
4. Copy the 16-character password into `.env` as `EMAIL_PASS`

---

## 🌐 API Overview

All endpoints prefixed with `/api`

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Create account, send OTP |
| POST | `/auth/verify-email` | Verify OTP, get tokens |
| POST | `/auth/login` | Login with email + password |
| POST | `/auth/verify-login-otp` | Verify 2FA OTP |
| POST | `/auth/forgot-password` | Send reset email |
| POST | `/auth/reset-password` | Set new password |
| POST | `/auth/refresh` | Rotate refresh token |
| POST | `/auth/logout` | Revoke refresh token |
| GET | `/auth/google` | Google OAuth redirect |
| GET | `/auth/github` | GitHub OAuth redirect |
| GET | `/users/search` | Search users |
| GET | `/users/:id` | Get user profile |
| PATCH | `/users/me/profile` | Update profile |
| GET | `/jobs` | List/search jobs |
| POST | `/jobs` | Post a job (recruiter) |
| POST | `/jobs/:id/apply` | Apply to job |
| GET | `/groups` | List groups |
| POST | `/groups` | Create group |
| POST | `/groups/:id/join` | Join group |
| POST | `/groups/:id/posts` | Post in group |
| GET | `/network/connections` | My connections |
| POST | `/network/connect/:id` | Send connection request |
| POST | `/network/accept/:id` | Accept connection |
| GET | `/messages/conversations` | Get inbox |
| POST | `/messages/:userId` | Send message |
| GET | `/notifications` | Get notifications |
| POST | `/upload/avatar` | Upload profile photo |
| POST | `/users/:id/endorse` | Endorse a skill |

---

## 🛡️ Security Features

| Feature | Implementation |
|---------|---------------|
| Password hashing | bcrypt — cost factor 12 |
| OTP storage | bcrypt hashed — never stored plain |
| Access tokens | JWT — 15 minute expiry |
| Refresh tokens | Rotating — stored hashed, max 5 per user |
| Rate limiting | 20 req/15min on auth routes, 300 global |
| Input validation | express-validator on all routes |
| Security headers | Helmet.js |
| CORS | Restricted to frontend URL only |
| Email enumeration | Prevented on forgot-password endpoint |

---

## 📱 Pages Reference

| Route | Page |
|-------|------|
| `/` | Landing |
| `/join` | Role selection |
| `/register` | Sign up |
| `/login` | Sign in |
| `/verify-email` | OTP verification |
| `/forgot-password` | Password reset request |
| `/reset-password` | Set new password |
| `/dashboard` | Home dashboard |
| `/feed` | Social feed |
| `/profile/:id` | User profile |
| `/profile/edit` | Edit profile |
| `/jobs` | Job listings |
| `/jobs/:id` | Job detail |
| `/network` | Connections |
| `/messages` | Inbox |
| `/groups` | Groups discovery |
| `/groups/create` | Create group |
| `/groups/:id` | Group discussion |
| `/notifications` | Notifications |
| `/settings` | Account settings |
| `/recruiter/dashboard` | Recruiter home |
| `/recruiter/post-job` | Post a job |
| `/recruiter/jobs` | Manage listings |
| `/help` | Help centre |
| `/privacy` | Privacy policy |
| `/terms` | Terms of service |
| `/security` | Security info |

---

## 👨‍💻 Developer

**Divyansh Routray**
Global Professional Internship — Cloud Counselage × CC-GAC Foundation
