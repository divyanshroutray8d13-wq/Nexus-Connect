import { Link } from 'react-router';

export default function Footer() {
  return (
    <footer className="py-10 px-4 sm:px-6 lg:px-8 border-t border-white/20 mt-auto">
      <div className="max-w-7xl mx-auto">
        <div className="grid md:grid-cols-3 gap-8 mb-8">
          <div>
            <div className="text-2xl font-bold text-white mb-3">Nexus</div>
            <p className="text-white/60 text-sm leading-relaxed">
              The professional networking platform built for modern careers and meaningful connections.
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-4 text-white">Platform</h4>
            <ul className="space-y-2 text-white/60 text-sm">
              <li><Link to="/jobs" className="hover:text-white transition-colors">Find Jobs</Link></li>
              <li><Link to="/groups" className="hover:text-white transition-colors">Groups</Link></li>
              <li><Link to="/network" className="hover:text-white transition-colors">Networking</Link></li>
              <li><Link to="/security" className="hover:text-white transition-colors">Security</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4 text-white">Support</h4>
            <ul className="space-y-2 text-white/60 text-sm">
              <li><Link to="/help" className="hover:text-white transition-colors">Help Centre</Link></li>
              <li><Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-white transition-colors">Terms of Service</Link></li>
            </ul>
          </div>
        </div>
        <div className="pt-6 border-t border-white/20 text-center text-white/50 text-sm">
          © 2026 Nexus. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
