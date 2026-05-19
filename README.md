# Nexus

A full-stack professional networking platform built with the MERN stack. Supports job listings, user profiles, direct messaging, groups, skill endorsements, and a recruiter portal.

---

## Tech Stack

- **Frontend** — React, TypeScript, Vite, Tailwind CSS
- **Backend** — Node.js, Express.js
- **Database** — MongoDB with Mongoose
- **Auth** — JWT, bcrypt, Nodemailer, Passport.js (Google & GitHub OAuth)

---

## Prerequisites

- Node.js v18 or higher
- MongoDB running locally, or a MongoDB Atlas connection string
- pnpm (`npm install -g pnpm`)
- A Gmail account for sending emails (see Gmail setup below)

---

## Setup

### 1. Clone the repository

```bash
git clone https://github.com/yourusername/nexus.git
cd nexus
```

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Open `.env` and fill in the required values:

```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173

MONGODB_URI=mongodb://127.0.0.1:27017/nexus

JWT_ACCESS_SECRET=replace_with_a_long_random_string
JWT_REFRESH_SECRET=replace_with_a_different_long_random_string
JWT_ACCESS_EXPIRES=15m
JWT_REFRESH_EXPIRES=7d

EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_16_character_app_password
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
MongoDB connected: 127.0.0.1
Nexus API running on http://localhost:5000
```

### 3. Frontend

Open a second terminal:

```bash
cd frontend
pnpm install
pnpm dev
```

Expected output:
```
Local: http://localhost:5173
```

Open `http://localhost:5173` in your browser.

---

## Gmail App Password Setup

Standard Gmail passwords do not work with SMTP. You need an App Password.

1. Go to [myaccount.google.com](https://myaccount.google.com) and sign in
2. Navigate to **Security**
3. Enable **2-Step Verification** if not already on
4. Search for **App passwords** in the search bar at the top
5. Create a new app password — name it anything (e.g. `Nexus`)
6. Copy the 16-character password and paste it as `EMAIL_PASS` in your `.env` file, without spaces

This is required for OTP verification emails and password reset emails to work.

---

## Google OAuth Setup

1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Create a new project
3. Go to **APIs & Services** > **OAuth consent screen** > select External > fill in app name and support email > Save
4. Go to **APIs & Services** > **Credentials** > **Create Credentials** > **OAuth client ID**
5. Application type: **Web application**
6. Add an authorized redirect URI: `http://localhost:5000/api/auth/google/callback`
7. Copy the Client ID and Client Secret into your `.env`

---

## GitHub OAuth Setup

1. Go to GitHub > **Settings** > **Developer settings** > **OAuth Apps** > **New OAuth App**
2. Set Homepage URL to `http://localhost:5173`
3. Set Authorization callback URL to `http://localhost:5000/api/auth/github/callback`
4. Register the app and copy the Client ID
5. Generate a Client Secret and copy it
6. Paste both into your `.env`

---

## Common Issues

**MongoDB connection refused**

MongoDB is not running. Start it with:

```bash
# Windows
net start MongoDB

# Mac
brew services start mongodb-community

# Linux
sudo systemctl start mongod
```

If the service does not exist, download MongoDB Community from [mongodb.com/try/download/community](https://www.mongodb.com/try/download/community).

---

**Port 5000 already in use**

Another process is using port 5000. Find and kill it:

```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <pid_number> /F

# Mac / Linux
lsof -i :5000
kill -9 <pid_number>
```

Then restart the backend.

---

**OTP emails not arriving**

- Check your spam or junk folder first
- Confirm `EMAIL_USER` and `EMAIL_PASS` are correctly set in `.env`
- Make sure `EMAIL_PASS` is a Gmail App Password, not your regular Gmail password
- Ensure 2-Step Verification is enabled on your Google account before generating an App Password
- Restart the backend after updating `.env`

---

**Google OAuth — invalid_client error**

The Client ID or Client Secret in `.env` is incorrect or still contains the placeholder value. Re-copy them from Google Cloud Console under APIs & Services > Credentials.

---

**GitHub OAuth — failed to obtain access token**

The GitHub Client ID or Client Secret is wrong. Go to GitHub > Settings > Developer settings > OAuth Apps, open your app, and re-copy the credentials. If you suspect the secret was exposed, click **Reset client secret** and update your `.env`.

---

**Register returns internal server error**

Check the backend terminal for the actual error message. Common causes:

- MongoDB is not connected — check that `net start MongoDB` succeeded
- Email sending failed — verify Gmail credentials in `.env`
- Duplicate email — the email address is already registered; use sign in instead

---

**Login says invalid email or password but credentials are correct**

If you originally registered via Google or GitHub OAuth, your account does not have a password set. Use the OAuth sign-in button instead. If you registered with email, use the Forgot Password flow to reset it.

---

**Frontend shows blank page or routing errors**

Ensure the frontend is running (`pnpm dev`) and that you are accessing `http://localhost:5173`, not the backend port 5000.

---

## Environment Variables Reference

| Variable | Required | Description |
|----------|----------|-------------|
| `PORT` | No | Backend port, defaults to 5000 |
| `NODE_ENV` | No | `development` or `production` |
| `FRONTEND_URL` | Yes | URL of the frontend app |
| `MONGODB_URI` | Yes | MongoDB connection string |
| `JWT_ACCESS_SECRET` | Yes | Secret for signing access tokens |
| `JWT_REFRESH_SECRET` | Yes | Secret for signing refresh tokens |
| `EMAIL_USER` | Yes | Gmail address used to send emails |
| `EMAIL_PASS` | Yes | Gmail App Password (16 characters) |
| `GOOGLE_CLIENT_ID` | No | Enables Google OAuth sign-in |
| `GOOGLE_CLIENT_SECRET` | No | Required if Client ID is set |
| `GITHUB_CLIENT_ID` | No | Enables GitHub OAuth sign-in |
| `GITHUB_CLIENT_SECRET` | No | Required if Client ID is set |

OAuth credentials are optional. If not provided, those sign-in buttons will not work but email registration and login will function normally.

---

## API

All endpoints are prefixed with `/api`. The server must be running on port 5000.

Health check: `GET http://localhost:5000/api/health`

---

## Developer

Divyansh Routray
