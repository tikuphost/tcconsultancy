import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { ArrowLeft, ArrowUpRight, Clock, Calendar, Search, BookOpen } from 'lucide-react';
import { resolveArchitecturalImage } from '../../utils/mediaAssets';

export const BlogPage: React.FC = () => {
  const { blogPosts, selectedPostSlug, setSelectedPostSlug } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');

  const publishedPosts = useMemo(
    () => (Array.isArray(blogPosts) ? blogPosts : []).filter((p) => p.status === 'published'),
    [blogPosts]
  );

  const categories = useMemo(() => {
    const set = new Set<string>(['ALL']);
    publishedPosts.forEach((p) => {
      if (p.category) set.add(String(p.category));
    });
    return Array.from(set);
  }, [publishedPosts]);

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return publishedPosts.filter((p) => {
      const matchesCat = selectedCategory === 'ALL' || p.category === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      const tags = Array.isArray(p.tags) ? p.tags : [];
      return (
        (p.title || '').toLowerCase().includes(q) ||
        (p.excerpt || '').toLowerCase().includes(q) ||
        tags.some((t) => String(t).toLowerCase().includes(q))
      );
    });
  }, [publishedPosts, searchQuery, selectedCategory]);

  const activePost = selectedPostSlug
    ? publishedPosts.find((p) => p.slug === selectedPostSlug)
    : null;

  if (activePost) {
    const safeTags = Array.isArray(activePost.tags) ? activePost.tags : [];
    const coverSrc = resolveArchitecturalImage(
      activePost.coverImage,
      `${activePost.title} ${activePost.category}`,
      0
    );

    return (
      <div className="bg-white min-h-screen py-12 lg:py-16">
        <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setSelectedPostSlug(null)}
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-[#0B1F3A] mb-8 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Engineering Insights</span>
          </button>

          <div className="space-y-4 mb-8">
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B87308]">
              {activePost.category}
            </div>
            <h1 className="font-heading text-3xl sm:text-4xl font-bold text-[#0B1F3A] leading-tight">
              {activePost.title}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-2 border-t border-slate-100">
              <span className="font-semibold text-[#0B1F3A]">{activePost.authorName}</span>
              <span>·</span>
              <span>{activePost.authorRole}</span>
              <span>·</span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                {activePost.publishedAt}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {activePost.readTime || 5} min read
              </span>
            </div>
          </div>

          <div className="rounded-2xl overflow-hidden aspect-[16/9] bg-[#0B1F3A] mb-10 border border-slate-200">
            <img
              src={coverSrc}
              alt={activePost.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="space-y-5 text-slate-700 text-[15px] sm:text-base leading-relaxed">
            {String(activePost.body || activePost.excerpt || '')
              .split(/\n\n+/)
              .filter(Boolean)
              .map((block, idx) => {
                const trimmed = block.trim();
                if (trimmed.startsWith('### ')) {
                  return (
                    <h2
                      key={idx}
                      className="font-heading text-2xl font-bold text-[#0B1F3A] pt-4"
                    >
                      {trimmed.replace(/^###\s+/, '')}
                    </h2>
                  );
                }
                if (trimmed.startsWith('#### ')) {
                  return (
                    <h3
                      key={idx}
                      className="font-heading text-lg font-bold text-[#0B1F3A] pt-3"
                    >
                      {trimmed.replace(/^####\s+/, '')}
                    </h3>
                  );
                }
                if (trimmed.startsWith('> ')) {
                  return (
                    <blockquote
                      key={idx}
                      className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-5 font-heading font-semibold text-[#0B1F3A]"
                    >
                      {trimmed.replace(/^>\s+/, '').replace(/\*\*/g, '')}
                    </blockquote>
                  );
                }
                return <p key={idx}>{trimmed.replace(/\*\*/g, '')}</p>;
              })}
          </div>

          {safeTags.length > 0 && (
            <div className="mt-10 pt-6 border-t border-slate-200 flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-semibold text-[#0B1F3A]">Topics:</span>
              {safeTags.map((tag, idx) => (
                <span key={`${tag}-${idx}`}>
                  {tag}
                  {idx < safeTags.length - 1 ? ' · ' : ''}
                </span>
              ))}
            </div>
          )}
        </article>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen">
      {/* Page Header */}
      <section className="bg-[#0B1F3A] text-white py-16 lg:py-20 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#F5A623] mb-3">
            <span className="w-6 h-[2px] bg-[#F5A623]" />
            <span>Technical Journal</span>
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight max-w-3xl">
            Engineering &amp; Cost Consultancy Insights
          </h1>
          <p className="text-slate-300 text-sm sm:text-base mt-3 max-w-2xl leading-relaxed">
            Perspectives from our chartered surveyors, architects, and project directors on value engineering, FIDIC contracts, and GCC infrastructure delivery.
          </p>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="bg-white border-b border-slate-200 sticky top-[76px] z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#0B1F3A] text-white'
                    : 'bg-slate-100 text-slate-600 hover:text-[#0B1F3A]'
                }`}
              >
                {cat === 'ALL' ? 'All Articles' : cat}
              </button>
            ))}
          </div>

          <div className="relative md:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search articles..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-[#0B1F3A] focus:outline-none focus:border-[#0B1F3A] focus:bg-white"
            />
          </div>
        </div>
      </section>

      {/* Articles Grid */}
      <section className="py-14 lg:py-20 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {filteredPosts.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
              <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <h3 className="font-heading text-lg font-bold text-[#0B1F3A]">No articles found</h3>
              <p className="text-sm text-slate-500 mt-1">
                Try another search term or view all engineering topics.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {filteredPosts.map((post, idx) => (
                <article
                  key={post.id}
                  onClick={() => setSelectedPostSlug(post.slug)}
                  className="group bg-white border border-slate-200/90 hover:border-[#0B1F3A]/35 rounded-xl overflow-hidden hover:shadow-lg transition-all duration-300 flex flex-col cursor-pointer"
                >
                  <div className="aspect-[16/10] bg-[#0B1F3A] overflow-hidden">
                    <img
                      src={resolveArchitecturalImage(
                        post.coverImage,
                        `${post.title} ${post.category}`,
                        idx
                      )}
                      alt={post.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-[#B87308] mb-2">
                        {post.category} · {post.readTime || 5} min read
                      </div>
                      <h2 className="font-heading text-lg font-bold text-[#0B1F3A] group-hover:text-[#16345C] leading-snug mb-2">
                        {post.title}
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-600 line-clamp-3 leading-relaxed">
                        {post.excerpt}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-700 truncate pr-2">
                        {post.authorName}
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-[#0B1F3A] group-hover:text-[#B87308] shrink-0">
                        Read
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
