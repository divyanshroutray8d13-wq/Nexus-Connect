import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router';
import { Menu, X, Bell, MessageSquare, User, LogOut, Settings, Briefcase, Users, LayoutDashboard, Plus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isLanding = location.pathname === '/';

  const handleLogout = async () => {
    setUserMenuOpen(false);
    await logout();
    navigate('/');
  };

  const recruiterLinks = [
    { to: '/recruiter/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/recruiter/post-job', label: 'Post Job', icon: Plus },
    { to: '/recruiter/jobs', label: 'My Jobs', icon: Briefcase },
  ];

  const seekerLinks = [
    { to: '/feed', label: 'Feed', icon: Users },
    { to: '/jobs', label: 'Jobs', icon: Briefcase },
    { to: '/network', label: 'Network', icon: Users },
    { to: '/groups', label: 'Groups', icon: Users },
  ];

  const navLinks = user?.role === 'recruiter' ? recruiterLinks : seekerLinks;

  return (
    <nav className="fixed top-0 w-full bg-white/10 backdrop-blur-xl border-b border-white/20 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">

          {/* Logo */}
          <Link to={isAuthenticated ? '/dashboard' : '/'} className="text-2xl font-bold text-white">
            Nexus
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-5">
            {isAuthenticated ? (
              <>
                {navLinks.map(({ to, label }) => (
                  <Link
                    key={to}
                    to={to}
                    className={`text-sm font-medium transition-colors ${location.pathname.startsWith(to) ? 'text-white' : 'text-white/70 hover:text-white'}`}
                  >
                    {label}
                  </Link>
                ))}

                <div className="flex items-center gap-3 ml-2 border-l border-white/20 pl-4">
                  <Link to="/messages" className="text-white/70 hover:text-white transition-colors relative">
                    <MessageSquare size={20} />
                  </Link>
                  <Link to="/notifications" className="text-white/70 hover:text-white transition-colors">
                    <Bell size={20} />
                  </Link>

                  {/* Avatar dropdown */}
                  <div className="relative">
                    <button
                      onClick={() => setUserMenuOpen(!userMenuOpen)}
                      className="w-9 h-9 rounded-full bg-white/20 border border-white/30 flex items-center justify-center text-white overflow-hidden hover:bg-white/30 transition-all"
                    >
                      {user?.avatar
                        ? <img src={user.avatar} alt={user.fullName} className="w-full h-full object-cover" />
                        : <span className="text-sm font-semibold">{user?.fullName?.[0]}</span>}
                    </button>

                    {userMenuOpen && (
                      <>
                        <div className="fixed inset-0 z-40" onClick={() => setUserMenuOpen(false)} />
                        <div className="absolute right-0 top-12 w-52 bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl shadow-2xl overflow-hidden z-50">
                          <div className="px-4 py-3 border-b border-white/20">
                            <p className="font-semibold text-white text-sm truncate">{user?.fullName}</p>
                            <p className="text-white/50 text-xs truncate">{user?.email}</p>
                          </div>
                          <Link to={`/profile/${user?._id}`} onClick={() => setUserMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 text-sm text-white/80 hover:bg-white/10 transition-colors">
                            <User size={15} /> View Profile
                          </Link>
                          <Link to="/settings" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 text-sm text-white/80 hover:bg-white/10 transition-colors">
                            <Settings size={15} /> Settings
                          </Link>
                          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-300 hover:bg-red-500/10 transition-colors border-t border-white/10">
                            <LogOut size={15} /> Sign Out
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </>
            ) : (
              <>
                {/* Only show Get Started on landing — no Sign In clutter */}
                {!isLanding && (
                  <Link to="/jobs" className="text-white/80 hover:text-white transition-colors text-sm font-medium">Browse Jobs</Link>
                )}
                <Link
                  to="/join"
                  className="px-5 py-2 bg-white/20 backdrop-blur-md rounded-full hover:bg-white/30 transition-all font-semibold border border-white/30 text-white text-sm"
                >
                  Get Started
                </Link>
                {!isLanding && (
                  <Link to="/login" className="text-white/70 hover:text-white transition-colors text-sm">Sign In</Link>
                )}
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button className="md:hidden text-white p-1" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden bg-white/10 backdrop-blur-xl border-t border-white/20">
          <div className="px-4 py-4 flex flex-col gap-3">
            {isAuthenticated ? (
              <>
                {navLinks.map(({ to, label }) => (
                  <Link key={to} to={to} onClick={() => setMobileOpen(false)} className="text-white/80 font-medium py-1">{label}</Link>
                ))}
                <Link to="/messages" onClick={() => setMobileOpen(false)} className="text-white/80 font-medium py-1">Messages</Link>
                <Link to="/notifications" onClick={() => setMobileOpen(false)} className="text-white/80 font-medium py-1">Notifications</Link>
                <Link to={`/profile/${user?._id}`} onClick={() => setMobileOpen(false)} className="text-white/80 font-medium py-1">Profile</Link>
                <Link to="/settings" onClick={() => setMobileOpen(false)} className="text-white/80 font-medium py-1">Settings</Link>
                <button onClick={handleLogout} className="text-left text-red-300 font-medium py-1">Sign Out</button>
              </>
            ) : (
              <>
                <Link to="/join" onClick={() => setMobileOpen(false)} className="px-5 py-2.5 bg-white/20 rounded-full font-semibold border border-white/30 text-center text-white">Get Started</Link>
                <Link to="/login" onClick={() => setMobileOpen(false)} className="text-white/70 text-center py-1">Sign In</Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
