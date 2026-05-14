import { useState } from 'react';
import { Search, ChevronDown, ChevronUp, Mail, MessageCircle } from 'lucide-react';
import { Link } from 'react-router';
import PageWrapper from '../../components/layout/PageWrapper';
import GlassCard from '../../components/shared/GlassCard';
import Footer from '../../components/layout/Footer';

const helpData = [
  {
    category: 'Getting Started',
    emoji: '🚀',
    articles: [
      {
        q: 'How do I create an account?',
        a: `Click "Get Started" on the homepage. You'll be asked to choose between a Job Seeker or Recruiter account. Fill in your name, email, and a strong password (at least 8 characters, one uppercase, one number). After submitting, you'll receive a 6-digit OTP to your email — enter it to verify your account and you're in!`,
      },
      {
        q: 'I didn\'t receive my verification OTP. What do I do?',
        a: `First, check your spam or junk folder. If it's not there, wait 60 seconds and click "Resend OTP" on the verification page. Make sure you entered the correct email address. If the issue persists, try registering again with the same email — a fresh OTP will be sent.`,
      },
      {
        q: 'Can I sign in with Google?',
        a: `Yes! On the login page, click "Sign in with Google". You'll be redirected to Google's login screen. Once you approve, you'll be automatically signed into Nexus. If your Google email is already registered with a password, the accounts will be linked automatically.`,
      },
      {
        q: 'How do I set up my profile?',
        a: `After logging in, click your avatar in the top-right corner and select "View Profile", then "Edit Profile". From there you can upload a profile photo, add a cover image, write your headline and about section, add your work experience, education, and skills. A complete profile gets significantly more visibility.`,
      },
    ],
  },
  {
    category: 'Account & Security',
    emoji: '🔐',
    articles: [
      {
        q: 'How do I change my password?',
        a: `Go to Settings (click your avatar → Settings). Scroll to the "Change Password" section at the bottom. Enter your current password, then your new password twice. Your new password must be at least 8 characters, contain one uppercase letter and one number. Click "Update Password" — the change takes effect immediately.`,
      },
      {
        q: 'I forgot my password. How do I reset it?',
        a: `On the login page, click "Forgot password?" below the password field. Enter your registered email address and click "Send Reset Link". You'll receive an email with a reset link — it expires in 1 hour. Click the link, enter your new password, and you're set. All existing sessions will be logged out for security.`,
      },
      {
        q: 'What is Two-Factor Authentication (2FA) and how do I enable it?',
        a: `2FA adds an extra layer of security by requiring an email OTP every time you log in, even if someone has your password. To enable it, go to Settings → Security → toggle on "Two-Factor Authentication". The next time you log in, after entering your password, a 6-digit code will be sent to your email which you must enter to complete login.`,
      },
      {
        q: 'How do I control who can see my profile?',
        a: `Go to Settings → Privacy → Profile Visibility. You can choose: Public (anyone including non-members can see your profile), Connections Only (only people you're connected with), or Private (only you). You can change this any time.`,
      },
      {
        q: 'How do I delete or deactivate my account?',
        a: `Go to Settings → scroll to the bottom → "Deactivate Account". This hides your profile and logs you out from all devices. Your data is retained for 30 days in case you change your mind. To permanently delete all data, email support@nexus.app from your registered email address.`,
      },
    ],
  },
  {
    category: 'Profile & Endorsements',
    emoji: '👤',
    articles: [
      {
        q: 'How do I upload a profile photo?',
        a: `On your profile page, click the camera icon (📷) on your avatar. A menu will appear — click "Upload Photo". Select any image from your device (JPEG, PNG, WebP, or GIF, max 5MB). The photo uploads and saves automatically. You can also click "Remove Photo" to go back to your initials.`,
      },
      {
        q: 'How do I add or change my cover image?',
        a: `On your profile page, click "Change Cover" button in the top-right of the cover area. Select an image from your device. Recommended size is 1500×500px for best results. The cover saves automatically.`,
      },
      {
        q: 'How do skill endorsements work?',
        a: `Endorsements let your connections vouch for your skills. First, add your skills in Edit Profile. When someone views your profile and clicks the "Skills & Endorsements" tab, they can click "Endorse" next to any of your skills. You must be connected with someone to endorse their skills. Each endorsement is counted and the endorsers' names are shown — click the count to see who endorsed you.`,
      },
      {
        q: 'Can I endorse my own skills?',
        a: `No — you cannot endorse yourself. Endorsements are meant to be given by your connections as a genuine validation of your skills. Only people you are connected with on Nexus can endorse your skills.`,
      },
    ],
  },
  {
    category: 'Groups',
    emoji: '👥',
    articles: [
      {
        q: 'How do I create a group?',
        a: `Click "Groups" in the navbar, then "Create Group". Fill in the group name, short description, category, and choose the privacy setting: Public (anyone can join instantly), Private (requires admin approval), or Invite Only. You can also add a cover image, group icon, tags, and community rules. You automatically become the group admin.`,
      },
      {
        q: 'What\'s the difference between Public, Private, and Invite Only groups?',
        a: `Public groups are open to anyone — clicking "Join Group" adds you instantly and all posts are visible to non-members too. Private groups require a join request which the admin must approve, and posts are hidden until you're approved. Invite Only groups cannot be joined by request — only existing members can add you.`,
      },
      {
        q: 'How do I manage my group as an admin?',
        a: `As the group admin you can: edit the group details (name, description, rules, images), approve or reject join requests (Requests tab), remove members from the Members tab, promote members to Moderator (they can then remove members and delete posts), pin posts, delete any post, and delete the entire group. These options appear automatically when you view your group.`,
      },
      {
        q: 'Can I get removed from a group?',
        a: `Yes — group admins and moderators can remove members. If you're removed, you'll lose access to the group's posts and won't appear in the members list. You can request to join again if the group is Public or Private.`,
      },
      {
        q: 'How do I post in a group?',
        a: `Open the group and go to the Posts tab. You must be a member to post. Type your message in the text box at the top and click "Post". Other members can like and comment on your post. Admins and moderators can delete posts that violate group rules.`,
      },
    ],
  },
  {
    category: 'Jobs',
    emoji: '💼',
    articles: [
      {
        q: 'How do I apply for a job?',
        a: `Click on any job listing to open the full details page. Review the description, requirements, and salary. Click "Apply Now" — your Nexus profile is submitted as your application. The recruiter can then view your full profile and message you. You can track applied jobs from your profile.`,
      },
      {
        q: 'How do I save a job to look at later?',
        a: `On any job listing page, click the bookmark icon (🔖) in the top-right of the job card. The job is saved to your account. Access saved jobs from your Dashboard → Saved Jobs.`,
      },
      {
        q: 'I\'m a recruiter. How do I post a job?',
        a: `Make sure you registered as a Recruiter account. Go to your Recruiter Dashboard → "Post a Job". Fill in the job title, company, location, type, salary range, description, requirements, benefits, and required skills. Published jobs appear in the public jobs board immediately.`,
      },
      {
        q: 'How do I see who applied to my job listing?',
        a: `In your Recruiter Dashboard, click "My Job Listings". Each job shows an applicant count. Click "Applicants (N)" on any listing to see the full list of people who applied, with their profiles and skills. You can click "View Profile" or "Message" to reach out directly.`,
      },
    ],
  },
  {
    category: 'Networking & Messages',
    emoji: '🤝',
    articles: [
      {
        q: 'How do I connect with someone?',
        a: `Visit their profile page and click "Connect". A connection request is sent to them — they'll receive a notification. If they accept, you both become connections and can see each other's full profile, endorse skills, and message freely. You can also connect directly from the Network page's "People You May Know" section.`,
      },
      {
        q: 'How do I send a message?',
        a: `Go to the Messages page from the navbar. Click "Find people to message" to start a new conversation, or click on an existing conversation in your inbox. Type your message and press Enter or click Send. Messages are real-time within a session. You can message anyone you're connected with.`,
      },
      {
        q: 'How do I accept or decline a connection request?',
        a: `Go to Network → Pending Requests tab. You'll see all incoming connection requests with the person's name, headline, and location. Click the green checkmark ✓ to accept or the red X to decline. Accepting a request adds both of you as connections automatically.`,
      },
    ],
  },
  {
    category: 'Notifications',
    emoji: '🔔',
    articles: [
      {
        q: 'How do I enable push notifications?',
        a: `Go to Settings → Push Notifications section → click "Enable Push Notifications". Your browser will ask for permission — click Allow. Once enabled, you'll receive notifications for new messages, connection requests, and endorsements even when Nexus is not open in your browser.`,
      },
      {
        q: 'Push notifications are blocked. How do I unblock them?',
        a: `Click the 🔒 padlock or ℹ️ icon in your browser's address bar next to the URL. Find "Notifications" in the site settings list and change it from "Block" to "Allow". Refresh the page, then go to Settings to enable them again.`,
      },
      {
        q: 'How do I mark all notifications as read?',
        a: `Go to the Notifications page (bell icon in navbar). Click "Mark all read" in the top-right. All notification dots will be cleared. Individual notifications are also marked as read when you click on them.`,
      },
    ],
  },
];

export default function Help() {
  const [search, setSearch] = useState('');
  const [openItems, setOpenItems] = useState<Set<string>>(new Set());

  const toggle = (id: string) => {
    setOpenItems(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const filtered = helpData.map(cat => ({
    ...cat,
    articles: cat.articles.filter(a =>
      !search ||
      a.q.toLowerCase().includes(search.toLowerCase()) ||
      a.a.toLowerCase().includes(search.toLowerCase())
    ),
  })).filter(cat => cat.articles.length > 0);

  return (
    <PageWrapper>
      <div className="pt-28 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">

          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-5xl font-bold text-white mb-3">Help Centre</h1>
            <p className="text-white/70 text-lg">Find answers to common questions</p>
          </div>

          {/* Search */}
          <div className="relative mb-12">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-white/50" size={22} />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search for help — e.g. 'reset password', 'groups', 'notifications'"
              className="w-full pl-14 pr-5 py-4 bg-white/15 border border-white/25 rounded-2xl text-white placeholder-white/40 focus:outline-none focus:border-white/50 transition-colors text-base backdrop-blur-xl"
            />
          </div>

          {/* Results */}
          {filtered.length === 0 ? (
            <GlassCard className="text-center py-16">
              <p className="text-white/60 text-lg">No results for "{search}"</p>
              <p className="text-white/40 text-sm mt-2">Try different keywords or email support@nexus.app</p>
            </GlassCard>
          ) : (
            <div className="space-y-6">
              {filtered.map(cat => (
                <div key={cat.category}>
                  <h2 className="text-white font-semibold text-lg mb-3 flex items-center gap-2">
                    <span>{cat.emoji}</span> {cat.category}
                  </h2>
                  <GlassCard padding="p-0" className="overflow-hidden">
                    {cat.articles.map((article, i) => {
                      const id = `${cat.category}-${i}`;
                      const isOpen = openItems.has(id);
                      return (
                        <div key={id} className={`border-b border-white/10 last:border-0`}>
                          <button
                            onClick={() => toggle(id)}
                            className="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-white/10 transition-all gap-4"
                          >
                            <span className="text-white font-medium text-sm leading-snug">{article.q}</span>
                            <div className="flex-shrink-0">
                              {isOpen
                                ? <ChevronUp className="text-white/60" size={18} />
                                : <ChevronDown className="text-white/60" size={18} />}
                            </div>
                          </button>
                          {isOpen && (
                            <div className="px-6 pb-5 border-t border-white/10 bg-white/5">
                              <p className="text-white/80 text-sm leading-relaxed pt-4">{article.a}</p>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </GlassCard>
                </div>
              ))}
            </div>
          )}

          {/* Contact Support */}
          <GlassCard padding="p-8" className="text-center mt-10">
            <h2 className="text-xl font-bold text-white mb-2">Still need help?</h2>
            <p className="text-white/60 text-sm mb-5">Can't find what you're looking for? Our support team is available Monday–Friday, 9am–6pm.</p>
            <a
              href="mailto:support@nexus.app"
              className="inline-flex items-center gap-2 px-6 py-3 bg-white/20 border border-white/30 rounded-full hover:bg-white/30 transition-all text-white font-medium"
            >
              <Mail size={18} /> Email support@nexus.app
            </a>
          </GlassCard>
        </div>
      </div>
      <Footer />
    </PageWrapper>
  );
}
