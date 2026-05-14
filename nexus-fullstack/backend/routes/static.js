import express from 'express';

const router = express.Router();

// ─── About ────────────────────────────────────────────────────────────────────
router.get('/about', (req, res) => {
  res.json({
    page: 'About Nexus',
    mission: 'To connect professionals worldwide and create opportunities for meaningful career growth.',
    founded: '2024',
    headquarters: 'San Francisco, CA',
    team: [
      { name: 'Alex Chen', role: 'CEO & Co-founder', bio: 'Former engineering lead at LinkedIn with 12 years in professional networking.' },
      { name: 'Priya Sharma', role: 'CTO & Co-founder', bio: 'PhD in ML from Stanford. Built scalable systems at Google and Meta.' },
      { name: 'Marcus Wright', role: 'Head of Product', bio: '10+ years designing enterprise SaaS products used by millions.' },
    ],
    stats: {
      members: '2.4M+',
      companies: '50,000+',
      jobsPosted: '180,000+',
      countriesServed: '120+',
    },
    values: [
      { title: 'Trust & Security', description: 'Your data is encrypted and never sold.' },
      { title: 'Inclusivity', description: 'Building tools for professionals from every background.' },
      { title: 'Growth Mindset', description: 'We build for lifelong learners.' },
    ],
  });
});

// ─── Blog ─────────────────────────────────────────────────────────────────────
router.get('/blog', (req, res) => {
  res.json({
    page: 'Nexus Blog',
    posts: [
      {
        id: 1,
        title: 'How to Build a Network That Actually Helps Your Career',
        category: 'Career Growth',
        author: 'Priya Sharma',
        date: '2026-04-20',
        excerpt: '5 proven strategies for meaningful professional connections.',
        readTime: '6 min read',
        slug: 'build-network-career',
      },
      {
        id: 2,
        title: 'The Future of Remote Work in 2026',
        category: 'Workplace Trends',
        author: 'Marcus Wright',
        date: '2026-04-10',
        excerpt: 'Remote work is here to stay — but it\'s evolving rapidly.',
        readTime: '8 min read',
        slug: 'future-remote-work-2026',
      },
      {
        id: 3,
        title: 'AI-Powered Job Search: Tips From Recruiters',
        category: 'Job Search',
        author: 'Alex Chen',
        date: '2026-03-30',
        excerpt: 'What hiring managers actually look for in AI-assisted applications.',
        readTime: '5 min read',
        slug: 'ai-job-search-recruiter-tips',
      },
      {
        id: 4,
        title: 'Perfecting Your Professional Profile in 30 Minutes',
        category: 'Networking',
        author: 'Nexus Team',
        date: '2026-03-15',
        excerpt: 'A step-by-step guide to a profile that stands out.',
        readTime: '4 min read',
        slug: 'perfect-profile-30-minutes',
      },
    ],
    categories: ['Career Growth', 'Job Search', 'Networking', 'Workplace Trends', 'Leadership'],
  });
});

router.get('/blog/:slug', (req, res) => {
  res.json({
    slug: req.params.slug,
    message: 'Full article content would be fetched from a CMS or database.',
  });
});

// ─── Careers ──────────────────────────────────────────────────────────────────
router.get('/careers', (req, res) => {
  res.json({
    page: 'Careers at Nexus',
    tagline: 'Help us connect the world\'s professionals',
    culture: 'We\'re a remote-first company that values ownership, curiosity, and kindness.',
    perks: [
      'Fully remote with quarterly team retreats',
      'Competitive salary + equity',
      'Unlimited PTO (seriously)',
      '$2,000 annual learning stipend',
      'Top-tier health, dental, and vision',
    ],
    openRoles: [
      { id: 1, title: 'Senior Full-Stack Engineer', team: 'Engineering', location: 'Remote', type: 'Full-time' },
      { id: 2, title: 'Product Designer (UX)', team: 'Design', location: 'Remote', type: 'Full-time' },
      { id: 3, title: 'Growth Marketing Manager', team: 'Marketing', location: 'Remote', type: 'Full-time' },
      { id: 4, title: 'Data Scientist', team: 'AI/ML', location: 'Remote', type: 'Full-time' },
      { id: 5, title: 'Customer Success Manager', team: 'Support', location: 'Remote', type: 'Full-time' },
    ],
    applicationEmail: 'careers@nexus.app',
  });
});

// ─── Press ────────────────────────────────────────────────────────────────────
router.get('/press', (req, res) => {
  res.json({
    page: 'Press & Media',
    contact: 'press@nexus.app',
    logoDownload: 'https://nexus.app/press/nexus-logo-kit.zip',
    mentions: [
      { publication: 'TechCrunch', headline: 'Nexus Raises $40M Series B to Reinvent Professional Networking', date: '2026-02-15', url: '#' },
      { publication: 'Forbes', headline: '30 Under 30: The Founders Disrupting LinkedIn', date: '2026-01-10', url: '#' },
      { publication: 'The Verge', headline: 'Can Nexus Unseat LinkedIn? We Went Inside the Startup Trying', date: '2025-11-20', url: '#' },
    ],
    pressKit: { description: 'Download our press kit including logos, screenshots, and founder bios.', downloadUrl: '#' },
  });
});

// ─── Help Center ──────────────────────────────────────────────────────────────
router.get('/help', (req, res) => {
  res.json({
    page: 'Help Center',
    categories: [
      {
        title: 'Getting Started',
        articles: ['How to create your account', 'Verifying your email', 'Setting up your profile', 'Connecting with others'],
      },
      {
        title: 'Account & Security',
        articles: ['Changing your password', 'Enabling two-factor authentication', 'Managing your privacy settings', 'Deactivating your account'],
      },
      {
        title: 'Jobs & Opportunities',
        articles: ['How to search for jobs', 'Applying to positions', 'Setting job alerts', 'Understanding job recommendations'],
      },
      {
        title: 'Messaging',
        articles: ['Sending your first message', 'Managing your inbox', 'Blocking a user'],
      },
    ],
    contactSupport: 'support@nexus.app',
    supportHours: 'Monday–Friday, 9am–6pm PT',
  });
});

router.get('/help/:topic', (req, res) => {
  res.json({
    topic: req.params.topic,
    message: 'Help article content for: ' + req.params.topic,
    relatedArticles: ['Setting up your profile', 'Managing notifications'],
  });
});

// ─── Privacy Policy ───────────────────────────────────────────────────────────
router.get('/privacy', (req, res) => {
  res.json({
    page: 'Privacy Policy',
    lastUpdated: '2026-01-01',
    summary: 'We collect only what we need, never sell your data, and give you full control.',
    sections: [
      { title: 'What We Collect', content: 'Name, email, profile information, and usage data to provide and improve the service.' },
      { title: 'How We Use It', content: 'To power connections, show relevant jobs, send notifications, and improve our platform.' },
      { title: 'Data Sharing', content: 'We do not sell your personal data. We share only with service providers under strict agreements.' },
      { title: 'Your Rights', content: 'You can access, export, or delete your data at any time from Settings.' },
      { title: 'Security', content: 'All data is encrypted in transit (TLS 1.3) and at rest (AES-256).' },
    ],
    contact: 'privacy@nexus.app',
  });
});

// ─── Terms of Service ─────────────────────────────────────────────────────────
router.get('/terms', (req, res) => {
  res.json({
    page: 'Terms of Service',
    lastUpdated: '2026-01-01',
    sections: [
      { title: 'Acceptance', content: 'By using Nexus, you agree to these terms.' },
      { title: 'Account Rules', content: 'You must be 16+ to use Nexus. Keep your credentials secure.' },
      { title: 'Acceptable Use', content: 'No spam, harassment, fake profiles, or illegal activity.' },
      { title: 'Content Ownership', content: 'You own your content. By posting, you grant Nexus a license to display it.' },
      { title: 'Termination', content: 'We may suspend accounts that violate these terms.' },
    ],
    contact: 'legal@nexus.app',
  });
});

// ─── Security ─────────────────────────────────────────────────────────────────
router.get('/security', (req, res) => {
  res.json({
    page: 'Security at Nexus',
    features: [
      { name: 'Email Verification', description: 'Every new account requires email OTP verification before access.' },
      { name: 'Two-Factor Authentication', description: 'Enable 2FA to require an OTP at every login.' },
      { name: 'JWT Authentication', description: 'Short-lived access tokens (15 min) with rotating refresh tokens.' },
      { name: 'OAuth 2.0', description: 'Sign in securely with Google or GitHub without sharing your password.' },
      { name: 'Encrypted Passwords', description: 'Passwords are hashed with bcrypt (cost factor 12) and never stored in plain text.' },
      { name: 'Rate Limiting', description: 'Auth endpoints are rate-limited to prevent brute-force attacks.' },
      { name: 'HTTPS Only', description: 'All data transmitted over TLS 1.3.' },
    ],
    vulnerabilityReport: 'security@nexus.app',
    bugBounty: 'We run a responsible disclosure program. Contact security@nexus.app.',
  });
});

// ─── Contact ──────────────────────────────────────────────────────────────────
router.get('/contact', (req, res) => {
  res.json({
    page: 'Contact Nexus',
    channels: [
      { type: 'Support', email: 'support@nexus.app', responseTime: '24–48 hours' },
      { type: 'Press', email: 'press@nexus.app', responseTime: '24 hours' },
      { type: 'Legal', email: 'legal@nexus.app', responseTime: '2–3 business days' },
      { type: 'Security', email: 'security@nexus.app', responseTime: '24 hours' },
    ],
    officeHours: 'Monday–Friday, 9am–6pm PT',
    location: 'San Francisco, CA',
  });
});

router.post('/contact', async (req, res) => {
  const { name, email, subject, message } = req.body;
  if (!name || !email || !message) return res.status(400).json({ error: 'name, email, and message are required' });

  // In production: store to DB / forward to support ticket system
  res.json({ message: 'Thank you! Your message has been received. We\'ll respond within 24–48 hours.' });
});

export default router;
