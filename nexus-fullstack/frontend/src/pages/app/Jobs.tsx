import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Search, Briefcase, MapPin, Clock, DollarSign, Code, Palette, BarChart, Heart, Wrench, GraduationCap, Building, Filter } from 'lucide-react';
import PageWrapper from '../../components/layout/PageWrapper';
import GlassCard from '../../components/shared/GlassCard';
import Footer from '../../components/layout/Footer';
import api from '../../lib/api';

const categories = [
  { id: '', label: 'All', icon: Briefcase },
  { id: 'engineering', label: 'Engineering', icon: Code },
  { id: 'design', label: 'Design', icon: Palette },
  { id: 'marketing', label: 'Marketing', icon: BarChart },
  { id: 'sales', label: 'Sales', icon: Briefcase },
  { id: 'operations', label: 'Operations', icon: Wrench },
  { id: 'healthcare', label: 'Healthcare', icon: Heart },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'finance', label: 'Finance', icon: Building },
];

export default function Jobs() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [jobs, setJobs] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [location, setLocation] = useState(searchParams.get('location') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');

  const fetchJobs = async (params: any = {}) => {
    setLoading(true);
    try {
      const res = await api.jobs.list({ q: params.q || query, location: params.location || location, category: params.category ?? category });
      setJobs(res.jobs || []);
      setTotal(res.total || 0);
    } catch { setJobs([]); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchJobs(); }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params: any = {};
    if (query) params.q = query;
    if (location) params.location = location;
    if (category) params.category = category;
    setSearchParams(params);
    fetchJobs({ q: query, location, category });
  };

  const handleCategory = (cat: string) => {
    setCategory(cat);
    setSearchParams(cat ? { category: cat } : {});
    fetchJobs({ q: query, location, category: cat });
  };

  return (
    <PageWrapper>
      <div className="pt-24 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-10">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">Find Your Next Opportunity</h1>
            <p className="text-xl text-white/80 max-w-2xl mx-auto">Search thousands of jobs from top companies hiring right now.</p>
          </div>

          {/* Search */}
          <GlassCard className="mb-8 max-w-4xl mx-auto" padding="p-6">
            <form onSubmit={handleSearch}>
              <div className="grid md:grid-cols-3 gap-4">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/50" size={18} />
                  <input
                    type="text"
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    placeholder="Job title or keywords"
                    className="w-full pl-11 pr-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-white/50 transition-colors"
                  />
                </div>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-white/50" size={18} />
                  <input
                    type="text"
                    value={location}
                    onChange={e => setLocation(e.target.value)}
                    placeholder="City, state or remote"
                    className="w-full pl-11 pr-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-white/50 transition-colors"
                  />
                </div>
                <button type="submit" className="py-3 bg-white/20 backdrop-blur-md rounded-xl hover:bg-white/30 transition-all font-semibold border border-white/30 text-white flex items-center justify-center gap-2">
                  <Search size={18} /> Search Jobs
                </button>
              </div>
            </form>
          </GlassCard>

          {/* Category Filters */}
          <div className="flex gap-3 flex-wrap justify-center mb-10">
            {categories.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => handleCategory(id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full border transition-all text-sm font-medium ${
                  category === id
                    ? 'bg-white/30 border-white/50 text-white'
                    : 'bg-white/10 border-white/20 text-white/80 hover:bg-white/20'
                }`}
              >
                <Icon size={15} /> {label}
              </button>
            ))}
          </div>

          {/* Results */}
          <div className="mb-4 flex items-center justify-between">
            <p className="text-white/70 text-sm">{loading ? 'Searching...' : `${total} jobs found`}</p>
          </div>

          {loading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1,2,3,4,5,6].map(i => (
                <GlassCard key={i} padding="p-6">
                  <div className="animate-pulse space-y-3">
                    <div className="h-4 bg-white/20 rounded w-3/4" />
                    <div className="h-3 bg-white/15 rounded w-1/2" />
                    <div className="h-3 bg-white/10 rounded w-2/3" />
                    <div className="h-8 bg-white/10 rounded-full w-24 mt-4" />
                  </div>
                </GlassCard>
              ))}
            </div>
          ) : jobs.length === 0 ? (
            <GlassCard className="text-center py-16">
              <Briefcase className="text-white/30 mx-auto mb-4" size={48} />
              <h3 className="text-white text-xl font-semibold mb-2">No jobs found</h3>
              <p className="text-white/60 text-sm">Try different keywords or browse all categories</p>
            </GlassCard>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {jobs.map((job: any) => (
                <Link key={job._id} to={`/jobs/${job._id}`}>
                  <GlassCard padding="p-6" className="hover:bg-white/15 transition-all h-full flex flex-col">
                    <div className="flex items-start justify-between mb-3">
                      <div className="w-11 h-11 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
                        <Briefcase className="text-white" size={20} />
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium border ${
                        job.type === 'remote' ? 'bg-green-400/20 border-green-400/30 text-green-300' : 'bg-white/10 border-white/20 text-white/70'
                      }`}>{job.type}</span>
                    </div>
                    <h3 className="text-white font-semibold text-base mb-1 line-clamp-2">{job.title}</h3>
                    <p className="text-white/70 text-sm mb-1">{job.company}</p>
                    <div className="flex items-center gap-1 text-white/50 text-xs mb-3">
                      <MapPin size={12} /> {job.location}
                    </div>
                    {job.salary?.min && (
                      <div className="flex items-center gap-1 text-white/60 text-xs mb-3">
                        <DollarSign size={12} />
                        {job.salary.min.toLocaleString()} – {job.salary.max?.toLocaleString()} {job.salary.currency}/{job.salary.period}
                      </div>
                    )}
                    <div className="flex flex-wrap gap-2 mt-auto">
                      {job.skills?.slice(0, 3).map((s: string) => (
                        <span key={s} className="px-2 py-1 bg-white/10 border border-white/15 rounded-full text-white/70 text-xs">{s}</span>
                      ))}
                    </div>
                    <div className="flex items-center gap-1 text-white/40 text-xs mt-3">
                      <Clock size={11} /> {new Date(job.createdAt).toLocaleDateString()}
                    </div>
                  </GlassCard>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </PageWrapper>
  );
}
