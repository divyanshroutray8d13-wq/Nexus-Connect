import { Menu, X, ArrowRight, Users, Briefcase, TrendingUp, MessageSquare, Search, Code, Palette, BarChart, Heart, Wrench, GraduationCap, Building } from 'lucide-react';
import { useState } from 'react';

export default function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 relative overflow-hidden">
      {/* Animated Background Blobs */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-1/2 -left-1/4 w-96 h-96 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute -top-1/4 -right-1/4 w-96 h-96 bg-purple-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-1/4 left-1/3 w-96 h-96 bg-pink-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      <div className="relative z-10">
      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-white/10 backdrop-blur-xl border-b border-white/20 z-50 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <span className="text-3xl font-bold text-white drop-shadow-lg">
                Nexus
              </span>
            </div>

            <div className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-white/90 hover:text-white transition-colors font-medium">Features</a>
              <a href="#jobs" className="text-white/90 hover:text-white transition-colors font-medium">Find Jobs</a>
              <a href="#" className="text-white/90 hover:text-white transition-colors font-medium">Networking</a>
              <button className="px-4 py-2 text-white/90 hover:text-white transition-colors font-medium">Sign In</button>
              <button className="px-6 py-2 bg-white/20 backdrop-blur-md rounded-full hover:bg-white/30 transition-all font-semibold border border-white/30">
                Get Started
              </button>
            </div>

            <button
              className="md:hidden text-white"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden bg-white/10 backdrop-blur-xl border-t border-white/20">
            <div className="px-4 py-4 flex flex-col gap-4">
              <a href="#features" className="text-white/90 hover:text-white transition-colors font-medium">Features</a>
              <a href="#jobs" className="text-white/90 hover:text-white transition-colors font-medium">Find Jobs</a>
              <a href="#" className="text-white/90 hover:text-white transition-colors font-medium">Networking</a>
              <button className="px-4 py-2 text-white/90 hover:text-white transition-colors text-left font-medium">Sign In</button>
              <button className="px-6 py-2 bg-white/20 backdrop-blur-md rounded-full hover:bg-white/30 transition-all font-semibold border border-white/30">
                Get Started
              </button>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-5xl md:text-7xl font-bold mb-6 text-white drop-shadow-2xl">
            Connect. Collaborate. Succeed.
          </h1>
          <p className="text-xl md:text-2xl text-white/80 mb-10 max-w-3xl mx-auto">
            Join the premier professional networking platform where opportunities meet talent.
            Build meaningful connections that drive your career forward.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="px-8 py-4 bg-white/20 backdrop-blur-md rounded-full hover:bg-white/30 transition-all flex items-center justify-center gap-2 text-lg font-semibold border border-white/30 shadow-2xl">
              Join Nexus Free
              <ArrowRight size={20} />
            </button>
          </div>

          <div className="mt-16 max-w-4xl mx-auto">
            <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 md:p-12 border border-white/20 shadow-2xl">
              <h3 className="text-2xl md:text-3xl font-bold text-white mb-6 text-center">
                Why Choose Nexus?
              </h3>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="flex gap-4">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                      <Users className="text-white" size={24} />
                    </div>
                  </div>
                  <div>
                    <h4 className="text-lg font-semibold text-white mb-2">Build Your Network</h4>
                    <p className="text-white/70 text-sm">
                      Connect with professionals across industries and expand your career opportunities through meaningful relationships.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                      <Briefcase className="text-white" size={24} />
                    </div>
                  </div>
                  <div>
                    <h4 className="text-lg font-semibold text-white mb-2">Discover Opportunities</h4>
                    <p className="text-white/70 text-sm">
                      Access exclusive job listings from top companies and get personalized recommendations based on your skills and experience.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                      <TrendingUp className="text-white" size={24} />
                    </div>
                  </div>
                  <div>
                    <h4 className="text-lg font-semibold text-white mb-2">Grow Your Career</h4>
                    <p className="text-white/70 text-sm">
                      Stay updated with industry trends, learn from experts, and access resources to advance your professional development.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                      <MessageSquare className="text-white" size={24} />
                    </div>
                  </div>
                  <div>
                    <h4 className="text-lg font-semibold text-white mb-2">Stay Connected</h4>
                    <p className="text-white/70 text-sm">
                      Engage with your network through seamless messaging, share updates, and collaborate on projects in real-time.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-bold text-center mb-4 text-white">
            Everything You Need to Network
          </h2>
          <p className="text-xl text-white/80 text-center mb-16 max-w-2xl mx-auto">
            Powerful tools designed to help you grow your professional network and advance your career.
          </p>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="bg-white/10 backdrop-blur-xl p-6 rounded-2xl border border-white/20 hover:bg-white/15 transition-all shadow-xl">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center mb-4">
                <Users className="text-white" size={24} />
              </div>
              <h3 className="text-xl font-semibold mb-2 text-white">Smart Connections</h3>
              <p className="text-white/80">
                AI-powered recommendations to connect with professionals who matter most to your career.
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-xl p-6 rounded-2xl border border-white/20 hover:bg-white/15 transition-all shadow-xl">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center mb-4">
                <Briefcase className="text-white" size={24} />
              </div>
              <h3 className="text-xl font-semibold mb-2 text-white">Career Opportunities</h3>
              <p className="text-white/80">
                Access exclusive job listings and get noticed by top recruiters in your industry.
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-xl p-6 rounded-2xl border border-white/20 hover:bg-white/15 transition-all shadow-xl">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center mb-4">
                <TrendingUp className="text-white" size={24} />
              </div>
              <h3 className="text-xl font-semibold mb-2 text-white">Industry Insights</h3>
              <p className="text-white/80">
                Stay ahead with trending topics, market insights, and professional development content.
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-xl p-6 rounded-2xl border border-white/20 hover:bg-white/15 transition-all shadow-xl">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center mb-4">
                <MessageSquare className="text-white" size={24} />
              </div>
              <h3 className="text-xl font-semibold mb-2 text-white">Seamless Messaging</h3>
              <p className="text-white/80">
                Engage in meaningful conversations with integrated messaging and video calls.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Job Search Section */}
      <section id="jobs" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-bold text-center mb-4 text-white">
            Find Your Next Opportunity
          </h2>
          <p className="text-xl text-white/80 text-center mb-12 max-w-2xl mx-auto">
            Search thousands of jobs from top companies hiring now
          </p>

          {/* Search Bar */}
          <div className="max-w-4xl mx-auto mb-16">
            <div className="bg-white/10 backdrop-blur-xl p-6 rounded-2xl border border-white/20 shadow-2xl">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/70" size={20} />
                  <input
                    type="text"
                    placeholder="Job title, keywords, or company"
                    className="w-full pl-12 pr-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/60 focus:outline-none focus:border-white/40 transition-colors backdrop-blur-sm"
                  />
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Location"
                    className="flex-1 px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/60 focus:outline-none focus:border-white/40 transition-colors backdrop-blur-sm"
                  />
                  <button className="px-6 py-3 bg-white/20 backdrop-blur-md rounded-xl hover:bg-white/30 transition-all font-semibold border border-white/30">
                    Search
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Job Categories */}
          <h3 className="text-2xl font-bold text-center mb-8 text-white">Explore by Category</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4 mb-12">
            <button className="bg-white/10 backdrop-blur-xl p-6 rounded-2xl border border-white/20 hover:bg-white/15 transition-all flex flex-col items-center gap-3 shadow-lg">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                <Code className="text-white" size={24} />
              </div>
              <span className="text-sm text-white/90">Engineering</span>
            </button>

            <button className="bg-white/10 backdrop-blur-xl p-6 rounded-2xl border border-white/20 hover:bg-white/15 transition-all flex flex-col items-center gap-3 shadow-lg">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                <Palette className="text-white" size={24} />
              </div>
              <span className="text-sm text-white/90">Design</span>
            </button>

            <button className="bg-white/10 backdrop-blur-xl p-6 rounded-2xl border border-white/20 hover:bg-white/15 transition-all flex flex-col items-center gap-3 shadow-lg">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                <BarChart className="text-white" size={24} />
              </div>
              <span className="text-sm text-white/90">Marketing</span>
            </button>

            <button className="bg-white/10 backdrop-blur-xl p-6 rounded-2xl border border-white/20 hover:bg-white/15 transition-all flex flex-col items-center gap-3 shadow-lg">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                <Briefcase className="text-white" size={24} />
              </div>
              <span className="text-sm text-white/90">Sales</span>
            </button>

            <button className="bg-white/10 backdrop-blur-xl p-6 rounded-2xl border border-white/20 hover:bg-white/15 transition-all flex flex-col items-center gap-3 shadow-lg">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                <Wrench className="text-white" size={24} />
              </div>
              <span className="text-sm text-white/90">Operations</span>
            </button>

            <button className="bg-white/10 backdrop-blur-xl p-6 rounded-2xl border border-white/20 hover:bg-white/15 transition-all flex flex-col items-center gap-3 shadow-lg">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                <Heart className="text-white" size={24} />
              </div>
              <span className="text-sm text-white/90">Healthcare</span>
            </button>

            <button className="bg-white/10 backdrop-blur-xl p-6 rounded-2xl border border-white/20 hover:bg-white/15 transition-all flex flex-col items-center gap-3 shadow-lg">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                <GraduationCap className="text-white" size={24} />
              </div>
              <span className="text-sm text-white/90">Education</span>
            </button>

            <button className="bg-white/10 backdrop-blur-xl p-6 rounded-2xl border border-white/20 hover:bg-white/15 transition-all flex flex-col items-center gap-3 shadow-lg">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                <Building className="text-white" size={24} />
              </div>
              <span className="text-sm text-white/90">Finance</span>
            </button>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center bg-white/10 backdrop-blur-xl rounded-3xl p-12 border border-white/20 shadow-2xl">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 text-white">
            Ready to Elevate Your Career?
          </h2>
          <p className="text-xl text-white/80 mb-10">
            Join millions of professionals who are already networking smarter with Nexus.
          </p>
          <button className="px-8 py-4 bg-white/20 backdrop-blur-md rounded-full hover:bg-white/30 transition-all flex items-center justify-center gap-2 text-lg font-semibold mx-auto border border-white/30 shadow-xl">
            Create Your Free Account
            <ArrowRight size={20} />
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 sm:px-6 lg:px-8 border-t border-white/20">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="text-2xl font-bold text-white mb-4">
                Nexus
              </div>
              <p className="text-white/70">
                The professional networking platform built for modern careers.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-white">Product</h4>
              <ul className="space-y-2 text-white/70">
                <li><a href="#features" className="hover:text-white transition-colors">Features</a></li>
                <li><a href="#jobs" className="hover:text-white transition-colors">Find Jobs</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Networking</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Security</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-white">Company</h4>
              <ul className="space-y-2 text-white/70">
                <li><a href="#" className="hover:text-white transition-colors">About</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Careers</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Blog</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Press</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-white">Support</h4>
              <ul className="space-y-2 text-white/70">
                <li><a href="#" className="hover:text-white transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Privacy</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Terms</a></li>
              </ul>
            </div>
          </div>
          <div className="pt-8 border-t border-white/20 text-center text-white/70">
            © 2026 Nexus. All rights reserved.
          </div>
        </div>
      </footer>
      </div>
    </div>
  );
}