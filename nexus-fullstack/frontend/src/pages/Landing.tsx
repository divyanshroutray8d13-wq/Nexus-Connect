import { ArrowRight, Users, Briefcase, TrendingUp, MessageSquare, Search, Code, Palette, BarChart, Heart, Wrench, GraduationCap, Building } from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import { useState } from 'react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';

export default function Landing() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchLocation, setSearchLocation] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery) params.set('q', searchQuery);
    if (searchLocation) params.set('location', searchLocation);
    navigate(`/jobs?${params.toString()}`);
  };

  const handleCategory = (cat: string) => navigate(`/jobs?category=${cat}`);

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 relative overflow-hidden">
      {/* Animated Background Blobs */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-1/2 -left-1/4 w-96 h-96 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob" />
        <div className="absolute -top-1/4 -right-1/4 w-96 h-96 bg-purple-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000" />
        <div className="absolute -bottom-1/4 left-1/3 w-96 h-96 bg-pink-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000" />
      </div>

      <div className="relative z-10">
        <Navbar />

        {/* Hero */}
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
              <Link
                to="/join"
                className="px-8 py-4 bg-white/20 backdrop-blur-md rounded-full hover:bg-white/30 transition-all flex items-center justify-center gap-2 text-lg font-semibold border border-white/30 shadow-2xl text-white"
              >
                Join Nexus Free <ArrowRight size={20} />
              </Link>
            </div>

            {/* Why Choose Nexus */}
            <div className="mt-16 max-w-4xl mx-auto">
              <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 md:p-12 border border-white/20 shadow-2xl">
                <h3 className="text-2xl md:text-3xl font-bold text-white mb-6 text-center">Why Choose Nexus?</h3>
                <div className="grid md:grid-cols-2 gap-6">
                  {[
                    { icon: Users, title: 'Build Your Network', desc: 'Connect with professionals across industries and expand your career opportunities through meaningful relationships.' },
                    { icon: Briefcase, title: 'Discover Opportunities', desc: 'Access exclusive job listings from top companies and get personalized recommendations based on your skills.' },
                    { icon: TrendingUp, title: 'Grow Your Career', desc: 'Stay updated with industry trends, learn from experts, and access resources to advance your professional development.' },
                    { icon: MessageSquare, title: 'Stay Connected', desc: 'Engage with your network through seamless messaging, share updates, and collaborate on projects in real-time.' },
                  ].map(({ icon: Icon, title, desc }) => (
                    <div key={title} className="flex gap-4">
                      <div className="flex-shrink-0 w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                        <Icon className="text-white" size={24} />
                      </div>
                      <div>
                        <h4 className="text-lg font-semibold text-white mb-2">{title}</h4>
                        <p className="text-white/70 text-sm">{desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-4xl md:text-5xl font-bold text-center mb-4 text-white">Everything You Need to Network</h2>
            <p className="text-xl text-white/80 text-center mb-16 max-w-2xl mx-auto">
              Powerful tools designed to help you grow your professional network and advance your career.
            </p>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                { icon: Users, title: 'Smart Connections', desc: 'AI-powered recommendations to connect with professionals who matter most to your career.' },
                { icon: Briefcase, title: 'Career Opportunities', desc: 'Access exclusive job listings and get noticed by top recruiters in your industry.' },
                { icon: TrendingUp, title: 'Industry Insights', desc: 'Stay ahead with trending topics, market insights, and professional development content.' },
                { icon: MessageSquare, title: 'Seamless Messaging', desc: 'Engage in meaningful conversations with integrated messaging and video calls.' },
              ].map(({ icon: Icon, title, desc }) => (
                <div key={title} className="bg-white/10 backdrop-blur-xl p-6 rounded-2xl border border-white/20 hover:bg-white/15 transition-all shadow-xl">
                  <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center mb-4">
                    <Icon className="text-white" size={24} />
                  </div>
                  <h3 className="text-xl font-semibold mb-2 text-white">{title}</h3>
                  <p className="text-white/80 text-sm">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Jobs Search */}
        <section id="jobs" className="py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-4xl md:text-5xl font-bold text-center mb-4 text-white">Find Your Next Opportunity</h2>
            <p className="text-xl text-white/80 text-center mb-12 max-w-2xl mx-auto">
              Search thousands of jobs from top companies hiring now
            </p>

            <div className="max-w-4xl mx-auto mb-16">
              <form onSubmit={handleSearch} className="bg-white/10 backdrop-blur-xl p-6 rounded-2xl border border-white/20 shadow-2xl">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/70" size={20} />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Job title, keywords, or company"
                      className="w-full pl-12 pr-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/60 focus:outline-none focus:border-white/40 transition-colors"
                    />
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={searchLocation}
                      onChange={(e) => setSearchLocation(e.target.value)}
                      placeholder="Location"
                      className="flex-1 px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/60 focus:outline-none focus:border-white/40 transition-colors"
                    />
                    <button type="submit" className="px-6 py-3 bg-white/20 backdrop-blur-md rounded-xl hover:bg-white/30 transition-all font-semibold border border-white/30 text-white">
                      Search
                    </button>
                  </div>
                </div>
              </form>
            </div>

            <h3 className="text-2xl font-bold text-center mb-8 text-white">Explore by Category</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4 mb-12">
              {[
                { icon: Code, label: 'Engineering', cat: 'engineering' },
                { icon: Palette, label: 'Design', cat: 'design' },
                { icon: BarChart, label: 'Marketing', cat: 'marketing' },
                { icon: Briefcase, label: 'Sales', cat: 'sales' },
                { icon: Wrench, label: 'Operations', cat: 'operations' },
                { icon: Heart, label: 'Healthcare', cat: 'healthcare' },
                { icon: GraduationCap, label: 'Education', cat: 'education' },
                { icon: Building, label: 'Finance', cat: 'finance' },
              ].map(({ icon: Icon, label, cat }) => (
                <button
                  key={cat}
                  onClick={() => handleCategory(cat)}
                  className="bg-white/10 backdrop-blur-xl p-6 rounded-2xl border border-white/20 hover:bg-white/15 transition-all flex flex-col items-center gap-3 shadow-lg"
                >
                  <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                    <Icon className="text-white" size={24} />
                  </div>
                  <span className="text-sm text-white/90">{label}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center bg-white/10 backdrop-blur-xl rounded-3xl p-12 border border-white/20 shadow-2xl">
            <h2 className="text-4xl md:text-5xl font-bold mb-6 text-white">Ready to Elevate Your Career?</h2>
            <p className="text-xl text-white/80 mb-10">
              Join millions of professionals who are already networking smarter with Nexus.
            </p>
            <Link
              to="/join"
              className="px-8 py-4 bg-white/20 backdrop-blur-md rounded-full hover:bg-white/30 transition-all inline-flex items-center gap-2 text-lg font-semibold border border-white/30 shadow-xl text-white"
            >
              Create Your Free Account <ArrowRight size={20} />
            </Link>
          </div>
        </section>

        <Footer />
      </div>
    </div>
  );
}
