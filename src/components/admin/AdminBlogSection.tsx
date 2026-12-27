import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { BlogPost } from '../../types';
import { contentApi } from '../../services/api';
import {
  Newspaper,
  Plus,
  CheckCircle,
  XCircle,
  Trash2,
  Eye,
  Clock,
  Mail,
  User,
  Tag,
  AlertCircle,
  FileEdit,
  Send,
  MessageSquare
} from 'lucide-react';

export const AdminBlogSection: React.FC = () => {
  const { blogPosts, updateBlogPostStatus, addBlogPost, showToast } = useApp();

  const [activeFilter, setActiveFilter] = useState<'all' | 'pending' | 'published' | 'other'>('all');
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);
  const [moderatorFeedback, setModeratorFeedback] = useState<string>('');

  // New Article Form Modal
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('COMMERCIAL MANAGEMENT');
  const [excerpt, setExcerpt] = useState('');
  const [body, setBody] = useState('');
  const [authorName, setAuthorName] = useState('Eng. Tariq Al-Mansoor');
  const [authorRole, setAuthorRole] = useState('Managing Director');
  const [tagsInput, setTagsInput] = useState('Cost Engineering, FIDIC, UAE');

  const pendingCount = blogPosts.filter((b) => b.status === 'pending').length;
  const publishedCount = blogPosts.filter((b) => b.status === 'published').length;

  const filteredPosts = useMemo(() => {
    return blogPosts.filter((post) => {
      if (activeFilter === 'pending') return post.status === 'pending';
      if (activeFilter === 'published') return post.status === 'published';
      if (activeFilter === 'other') return post.status === 'rejected' || post.status === 'draft';
      return true;
    });
  }, [blogPosts, activeFilter]);

  const handleOpenPreview = (post: BlogPost) => {
    setSelectedPost(post);
    setModeratorFeedback(post.moderationFeedback || '');
  };

  const handleModerationDecision = async (status: 'published' | 'rejected' | 'draft', feedbackNote?: string) => {
    if (!selectedPost) return;

    updateBlogPostStatus(selectedPost.id, status);

    try {
      await contentApi.saveBlogPost({
        ...selectedPost,
        status,
        moderationFeedback: feedbackNote || moderatorFeedback
      });
      showToast(`Article status updated to ${status.toUpperCase()}`, 'success');
    } catch {
      showToast(`Status updated in local session`, 'info');
    }

    setSelectedPost(null);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !body) {
      showToast('Please provide Title and Body content', 'warning');
      return;
    }

    const newPost: BlogPost = {
      id: 'post-' + Date.now(),
      slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      title,
      category,
      excerpt: excerpt || title,
      body,
      authorName: authorName || 'TC Consultancy Editorial Board',
      authorRole: authorRole || 'Senior Directors',
      authorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
      publishedAt: 'October 2026',
      readTime: Math.max(3, Math.ceil(body.split(' ').length / 180)),
      coverImage: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80',
      tags: tagsInput.split(',').map((t) => t.trim()).filter(Boolean),
      status: 'published',
    };

    addBlogPost(newPost);
    setIsNewModalOpen(false);
    setTitle('');
    setBody('');
    setExcerpt('');
    showToast('New article published to bulletin', 'success');
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-[#0B1F3A] uppercase font-heading flex items-center gap-2">
            <Newspaper className="w-5 h-5 text-[#F5A623]" />
            <span>EDITORIAL PIPELINE & GUEST MODERATION QUEUE</span>
          </h1>
          <p className="text-xs text-[#5A6678]">
            Review, verify, and approve technical viewpoint submissions and articles from regional contributors.
          </p>
        </div>

        <button
          onClick={() => setIsNewModalOpen(true)}
          className="bg-[#F5A623] hover:bg-[#E8911A] text-[#0B1F3A] font-extrabold text-xs uppercase px-4 py-2.5 rounded-lg shadow-xs tracking-wider flex items-center gap-1.5 transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Write In-House Article</span>
        </button>
      </div>

      {/* Tabs Filter */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-3 overflow-x-auto">
        <button
          onClick={() => setActiveFilter('all')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
            activeFilter === 'all' ? 'bg-[#0B1F3A] text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <span>All Articles</span>
          <span className="text-[10px] bg-slate-200/50 text-slate-400 px-1.5 rounded-full font-mono">{blogPosts.length}</span>
        </button>

        <button
          onClick={() => setActiveFilter('pending')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
            activeFilter === 'pending' ? 'bg-amber-500 text-[#0B1F3A] shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <span>Pending Moderation</span>
          {pendingCount > 0 && (
            <span className="px-1.5 py-0.2 rounded-full bg-red-600 text-white text-[10px] font-mono font-bold animate-pulse">
              {pendingCount}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveFilter('published')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
            activeFilter === 'published' ? 'bg-[#0B1F3A] text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <span>Published Live</span>
          <span className="text-[10px] bg-slate-200/50 text-slate-400 px-1.5 rounded-full font-mono">{publishedCount}</span>
        </button>

        <button
          onClick={() => setActiveFilter('other')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
            activeFilter === 'other' ? 'bg-[#0B1F3A] text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <span>Drafts & Rejected</span>
        </button>
      </div>

      {/* Posts Table */}
      <div className="bg-white rounded-xl border border-[#E3E6EB] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] border-b border-slate-200">
                <th className="py-3 px-4">Article Title & Abstract</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Author / Contributor</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Moderation Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPosts.map((post) => (
                <tr key={post.id} className="hover:bg-slate-50/70 transition">
                  <td className="py-3.5 px-4 max-w-sm">
                    <div className="font-bold text-[#0B1F3A] line-clamp-1">{post.title}</div>
                    <div className="text-[11px] text-slate-400 line-clamp-1">{post.excerpt}</div>
                  </td>

                  <td className="py-3.5 px-4">
                    <span className="px-2 py-0.5 rounded bg-slate-100 font-mono text-[10px] font-bold text-[#0B1F3A]">
                      {post.category}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 text-slate-700">
                    <div className="font-medium text-[#0B1F3A]">{post.authorName}</div>
                    <div className="text-[10px] text-slate-400">
                      {post.contributorEmail ? post.contributorEmail : post.authorRole}
                    </div>
                  </td>

                  <td className="py-3.5 px-4 text-center">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                        post.status === 'published'
                          ? 'bg-emerald-100 text-emerald-800'
                          : post.status === 'pending'
                          ? 'bg-amber-100 text-amber-800 font-extrabold animate-pulse'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {post.status}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleOpenPreview(post)}
                        className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-[#0B1F3A] text-[10px] font-bold uppercase transition flex items-center gap-1 cursor-pointer"
                        title="Review full article text & contributor details"
                      >
                        <Eye className="w-3 h-3 text-[#F5A623]" />
                        <span>Preview & Moderate</span>
                      </button>

                      {post.status !== 'published' && (
                        <button
                          onClick={() => updateBlogPostStatus(post.id, 'published')}
                          className="px-2.5 py-1 rounded bg-emerald-100 hover:bg-emerald-200 text-emerald-800 text-[10px] font-bold uppercase transition flex items-center gap-1 cursor-pointer"
                        >
                          <CheckCircle className="w-3 h-3" />
                          <span>Approve</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Review & Moderation Modal */}
      {selectedPost && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
            <div className="p-4 bg-[#0B1F3A] text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <Newspaper className="w-5 h-5 text-[#F5A623]" />
                <h3 className="font-extrabold text-sm uppercase">
                  Editorial Moderation Review
                </h3>
              </div>
              <button
                onClick={() => setSelectedPost(null)}
                className="text-slate-300 hover:text-white text-lg font-bold"
              >
                ×
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 text-xs">
              {/* Contributor Profile Header */}
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-[#0B1F3A] text-[#F5A623] flex items-center justify-center font-bold">
                    <User className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-sm text-[#0B1F3A]">{selectedPost.authorName}</div>
                    <div className="text-[11px] text-slate-500">{selectedPost.authorRole}</div>
                  </div>
                </div>

                {selectedPost.contributorEmail && (
                  <div className="flex items-center gap-1.5 text-slate-600 bg-white px-3 py-1 rounded border text-[11px] font-mono">
                    <Mail className="w-3 h-3 text-[#F5A623]" />
                    <span>{selectedPost.contributorEmail}</span>
                  </div>
                )}
              </div>

              <div>
                <span className="text-[10px] font-mono font-bold uppercase text-[#F5A623] bg-[#0B1F3A] px-2 py-0.5 rounded">
                  {selectedPost.category}
                </span>
                <h2 className="text-base font-extrabold text-[#0B1F3A] uppercase mt-2">
                  {selectedPost.title}
                </h2>
                <p className="text-slate-500 italic mt-1">{selectedPost.excerpt}</p>
              </div>

              {/* Full Article Body */}
              <div className="p-4 bg-slate-50 rounded-xl border text-slate-700 leading-relaxed max-h-60 overflow-y-auto whitespace-pre-wrap">
                {selectedPost.body}
              </div>

              {/* Moderator Feedback */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1 font-mono">
                  Editorial Feedback / Revision Guidance (Sent to Contributor)
                </label>
                <textarea
                  rows={2}
                  value={moderatorFeedback}
                  onChange={(e) => setModeratorFeedback(e.target.value)}
                  placeholder="e.g. Approved. Please clarify FIDIC clause 20 dispute timelines in paragraph 3."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-[#F5A623]"
                />
              </div>
            </div>

            {/* Modal Actions */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setSelectedPost(null)}
                className="px-4 py-2 rounded-lg text-slate-600 hover:bg-slate-200 text-xs font-bold"
              >
                Close Preview
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleModerationDecision('draft', moderatorFeedback)}
                  className="px-3.5 py-2 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold uppercase"
                >
                  Request Revision
                </button>
                <button
                  onClick={() => handleModerationDecision('rejected', moderatorFeedback)}
                  className="px-3.5 py-2 rounded-lg bg-red-100 hover:bg-red-200 text-red-700 text-xs font-bold uppercase"
                >
                  Reject
                </button>
                <button
                  onClick={() => handleModerationDecision('published', moderatorFeedback)}
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold uppercase shadow flex items-center gap-1.5"
                >
                  <CheckCircle className="w-4 h-4" />
                  <span>Approve & Publish</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* New Article Modal */}
      {isNewModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-4 border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-extrabold text-sm uppercase text-[#0B1F3A] flex items-center gap-2">
                <FileEdit className="w-4 h-4 text-[#F5A623]" />
                <span>Write In-House Perspective</span>
              </h3>
              <button
                onClick={() => setIsNewModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1 font-mono">
                  Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Value Engineering In High-Density Urban Infrastructure"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-bold focus:outline-none focus:border-[#F5A623]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1 font-mono">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-[#F5A623]"
                  >
                    <option value="COMMERCIAL MANAGEMENT">Commercial Management</option>
                    <option value="STRUCTURAL ENGINEERING">Structural Engineering</option>
                    <option value="DESIGN CONSULTANCY">Design Consultancy</option>
                    <option value="COMPANY NEWS">Company News</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1 font-mono">
                    Author Name
                  </label>
                  <input
                    type="text"
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-[#F5A623]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1 font-mono">
                  Executive Excerpt
                </label>
                <textarea
                  rows={2}
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  placeholder="Brief summary shown on bulletin index card..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-[#F5A623]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1 font-mono">
                  Article Body (Markdown Supported)
                </label>
                <textarea
                  rows={6}
                  required
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Enter the full technical article text here..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-[#F5A623]"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsNewModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-slate-600 hover:bg-slate-100 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#F5A623] hover:bg-[#E8911A] text-[#0B1F3A] text-xs font-extrabold uppercase shadow"
                >
                  Publish Article
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
