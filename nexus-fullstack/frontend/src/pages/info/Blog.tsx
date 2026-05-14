import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { Clock, ArrowLeft, Tag } from 'lucide-react';
import PageWrapper from '../../components/layout/PageWrapper';
import GlassCard from '../../components/shared/GlassCard';
import Footer from '../../components/layout/Footer';
import api from '../../lib/api';

export default function Blog() {
  const { slug } = useParams();
  const [data, setData] = useState<any>(null);
  const [activeCategory, setActiveCategory] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.pages.blog().then(setData).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const filtered = data?.posts?.filter((p: any) => !activeCategory || p.category === activeCategory) || [];

  return (
    <PageWrapper>
      <div className="pt-28 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">

          <div className="text-center mb-14">
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-4">Nexus Blog</h1>
            <p className="text-xl text-white/80">Career advice, industry insights, and platform updates.</p>
          </div>

          {/* Category Filter */}
          {data?.categories && (
            <div className="flex gap-3 flex-wrap justify-center mb-10">
              <button
                onClick={() => setActiveCategory('')}
                className={`px-4 py-2 rounded-full border text-sm font-medium transition-all ${!activeCategory ? 'bg-white/30 border-white/50 text-white' : 'bg-white/10 border-white/20 text-white/70 hover:bg-white/20'}`}
              >
                All
              </button>
              {data.categories.map((cat: string) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2 rounded-full border text-sm font-medium transition-all ${activeCategory === cat ? 'bg-white/30 border-white/50 text-white' : 'bg-white/10 border-white/20 text-white/70 hover:bg-white/20'}`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          {loading ? (
            <div className="grid md:grid-cols-2 gap-6">
              {[1, 2, 3, 4].map(i => (
                <GlassCard key={i} padding="p-6">
                  <div className="animate-pulse space-y-3">
                    <div className="h-4 bg-white/20 rounded w-3/4" />
                    <div className="h-3 bg-white/15 rounded" />
                    <div className="h-3 bg-white/10 rounded w-2/3" />
                  </div>
                </GlassCard>
              ))}
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              {filtered.map((post: any) => (
                <Link key={post.id} to={`/blog/${post.slug}`}>
                  <GlassCard padding="p-6" className="hover:bg-white/15 transition-all h-full flex flex-col">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="px-3 py-1 bg-white/10 border border-white/20 rounded-full text-white/60 text-xs flex items-center gap-1">
                        <Tag size={10} /> {post.category}
                      </span>
                    </div>
                    <h2 className="text-white font-semibold text-lg mb-2 leading-snug line-clamp-2">{post.title}</h2>
                    <p className="text-white/70 text-sm leading-relaxed mb-4 flex-1 line-clamp-3">{post.excerpt}</p>
                    <div className="flex items-center justify-between text-white/50 text-xs mt-auto pt-4 border-t border-white/10">
                      <span>{post.author}</span>
                      <span className="flex items-center gap-1"><Clock size={11} /> {post.readTime}</span>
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
