import React, { useState } from 'react';
import { 
  MessageSquare, 
  ArrowUp, 
  ArrowDown, 
  Plus, 
  Tag, 
  Filter, 
  Sparkles, 
  MessageCircle,
  ThumbsUp,
  X,
  ChevronRight
} from 'lucide-react';
import { ForumPost, User } from '../types';

interface ForumFeedProps {
  posts: ForumPost[];
  user: User | null;
  onVote: (postId: string, type: 'UP' | 'DOWN') => void;
  onAddPost: (title: string, content: string, category: string, tags: string[]) => void;
  onPostSelect: (postId: string) => void;
  searchQuery: string;
}

const CATEGORIES = [
  'All',
  'Announcements',
  'Tech & SaaS',
  'Development',
  'Design & UX',
  'Random'
];

export default function ForumFeed({
  posts,
  user,
  onVote,
  onAddPost,
  onPostSelect,
  searchQuery
}: ForumFeedProps) {
  const [activeCategory, setActiveCategory] = useState('All');
  const [activeSort, setActiveSort] = useState<'NEW' | 'TOP' | 'TRENDING'>('TRENDING');
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);

  // Form states
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('Tech & SaaS');
  const [tagsInput, setTagsInput] = useState('');
  const [formError, setFormError] = useState('');

  // Handle new post creation
  const handleSubmitPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim() || !category) {
      setFormError('Please fill in title, content body and select a division.');
      return;
    }
    const tagsArr = tagsInput
      .split(',')
      .map(t => t.trim())
      .filter(t => t.length > 0);

    onAddPost(title.trim(), content.trim(), category, tagsArr);

    // Reset Form
    setTitle('');
    setContent('');
    setCategory('Tech & SaaS');
    setTagsInput('');
    setFormError('');
    setIsSubmitModalOpen(false);
  };

  // Filter and sort posts
  let filteredPosts = posts;

  if (activeCategory !== 'All') {
    filteredPosts = posts.filter(
      p => p.category.toLowerCase() === activeCategory.toLowerCase()
    );
  }

  if (searchQuery) {
    const q = searchQuery.toLowerCase().trim();
    filteredPosts = filteredPosts.filter(
      p => 
        p.title.toLowerCase().includes(q) || 
        p.content.toLowerCase().includes(q) || 
        p.tags.some(t => t.toLowerCase().includes(q))
    );
  }

  // Sorting
  const sortedPosts = [...filteredPosts].sort((a, b) => {
    if (activeSort === 'TOP') {
      return b.score - a.score;
    }
    if (activeSort === 'NEW') {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
    // Trend calculation: score weighting + comment density + freshness
    const trendA = a.score * 1.5 + a.commentsCount * 3 + new Date(a.createdAt).getTime() / 1e10;
    const trendB = b.score * 1.5 + b.commentsCount * 3 + new Date(b.createdAt).getTime() / 1e10;
    return trendB - trendA;
  });

  return (
    <div className="space-y-6">
      
      {/* Search context Banner */}
      {searchQuery && (
        <div className="flex items-center justify-between p-3.5 rounded-xl bg-purple-600/10 border border-purple-500/25">
          <p className="text-xs text-purple-200">
            Filtered discussions matching: <strong className="text-white font-mono">"{searchQuery}"</strong>
          </p>
          <span className="text-[10px] font-mono bg-purple-500/20 px-2 py-0.5 rounded text-purple-300">
            {sortedPosts.length} matches
          </span>
        </div>
      )}

      {/* Categories Horizontal Banner */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        
        {/* Selector chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`py-1.5 px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer transition border ${
                  isActive 
                    ? 'bg-purple-600/20 text-purple-300 border-purple-500/30 shadow-lg' 
                    : 'bg-white/5 text-gray-400 hover:text-white border-transparent hover:bg-white/10'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Start Discussion and Sorts button wrappers */}
        <div className="flex items-center justify-between gap-3 self-end sm:self-auto">
          
          <div className="flex items-center bg-white/5 border border-white/5 p-1 rounded-xl">
            {(['TRENDING', 'NEW', 'TOP'] as const).map((srt) => (
              <button
                key={srt}
                onClick={() => setActiveSort(srt)}
                className={`px-3 py-1 rounded-lg text-[10px] font-mono font-bold uppercase transition cursor-pointer ${
                  activeSort === srt ? 'bg-purple-600 text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                {srt}
              </button>
            ))}
          </div>

          <button
            onClick={() => {
              if (user) {
                setIsSubmitModalOpen(true);
              } else {
                alert('Please register or sign in using the profile tab to start threads.');
              }
            }}
            className="flex items-center gap-1.5 py-1.5 px-4 rounded-xl bg-purple-600 hover:bg-purple-500 cursor-pointer shadow-lg shadow-purple-500/25 font-bold text-xs text-white transition hover:-translate-y-0.5 active:translate-y-0"
          >
            <Plus size={14} />
            <span>Launch Post</span>
          </button>
        </div>

      </div>

      {/* Main Forum Feed Grid */}
      {sortedPosts.length === 0 ? (
        <div className="p-16 border border-white/5 border-dashed rounded-3xl text-center bg-[#0f1115]/40 backdrop-blur-md max-w-lg mx-auto">
          <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-gray-400 mx-auto border border-white/5 mb-4">
            <Filter size={20} />
          </div>
          <h3 className="font-display font-semibold text-white">No discussions found</h3>
          <p className="text-xs text-gray-500 max-w-sm mx-auto mt-2 leading-relaxed">
            There are no forum entries in <strong className="text-gray-300">{activeCategory}</strong> matching your keywords. Create the very first discussion now!
          </p>
          <button 
            onClick={() => setIsSubmitModalOpen(true)}
            className="mt-6 py-2 px-4 bg-purple-600/15 text-purple-400 hover:bg-purple-600 hover:text-white border border-purple-500/25 rounded-xl text-xs font-semibold transition"
          >
            Write a Thread
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {sortedPosts.map((post) => {
            const hasUpvoted = user ? post.upvotes.includes(user.id) : false;
            const hasDownvoted = user ? post.downvotes.includes(user.id) : false;
            
            return (
              <div 
                key={post.id}
                className="group relative p-5 rounded-2xl glass hover:border-purple-500/30 transition-all duration-300 flex gap-5"
              >
                
                {/* Voting Panel */}
                <div className="flex flex-col items-center gap-1 bg-[#0a0b0e]/50 p-2 rounded-xl border border-white/5 shrink-0 self-start">
                  <button
                    onClick={() => onVote(post.id, 'UP')}
                    className={`p-1 rounded-lg transition-colors cursor-pointer ${
                      hasUpvoted ? 'text-purple-400 bg-purple-500/10' : 'text-gray-400 hover:text-purple-400 hover:bg-white/5'
                    }`}
                    title="Vote up"
                  >
                    <ArrowUp size={15} />
                  </button>
                  <span className="font-mono text-xs font-bold text-white min-w-4 text-center">
                    {post.score}
                  </span>
                  <button
                    onClick={() => onVote(post.id, 'DOWN')}
                    className={`p-1 rounded-lg transition-colors cursor-pointer ${
                      hasDownvoted ? 'text-pink-500 bg-pink-500/10' : 'text-gray-400 hover:text-pink-500 hover:bg-white/5'
                    }`}
                    title="Vote down"
                  >
                    <ArrowDown size={15} />
                  </button>
                </div>

                {/* Post content and details */}
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    {/* Header line */}
                    <div className="flex flex-wrap items-center gap-2.5 text-xs text-gray-500">
                      <div className="flex items-center gap-1.5">
                        <img 
                          src={post.author.avatar} 
                          alt={post.author.username}
                          className="w-5 h-5 rounded object-cover border border-white/10"
                        />
                        <span className="font-semibold text-gray-300">@{post.author.username}</span>
                      </div>
                      <span>•</span>
                      <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                      <span>•</span>
                      <span className="text-[10px] font-semibold text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 rounded-full uppercase tracking-wider">{post.category}</span>
                    </div>

                    {/* Title */}
                    <h4 
                      onClick={() => onPostSelect(post.id)}
                      className="text-base font-display font-medium text-white tracking-tight mt-2.5 line-clamp-1 group-hover:text-purple-400 hover:underline cursor-pointer transition-colors"
                    >
                      {post.title}
                    </h4>

                    {/* Content preview snippet */}
                    <p 
                      onClick={() => onPostSelect(post.id)}
                      className="text-xs text-gray-400 mt-2 line-clamp-2 hover:text-gray-300 cursor-pointer leading-relaxed"
                    >
                      {post.content.replace(/[#*`]/g, '')}
                    </p>
                  </div>

                  {/* Footers controls */}
                  <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-3 border-t border-white/5">
                    
                    {/* Tags */}
                    <div className="flex flex-wrap items-center gap-2">
                      {post.tags.map((tag) => (
                        <span 
                          key={tag}
                          className="flex items-center gap-1 text-[10px] font-mono text-gray-400 bg-white/5 px-2 py-1 rounded-lg border border-white/5 hover:border-white/10 transition"
                        >
                          <Tag size={10} className="text-gray-500" />
                          #{tag}
                        </span>
                      ))}
                    </div>

                    {/* Stats details */}
                    <button
                      onClick={() => onPostSelect(post.id)}
                      className="flex items-center gap-1.5 text-xs font-semibold text-purple-400 group-hover:text-purple-300 hover:underline transition cursor-pointer self-end"
                    >
                      <MessageCircle size={14} className="shrink-0" />
                      <span>{post.commentsCount} comments count</span>
                      <ChevronRight size={14} className="shrink-0" />
                    </button>

                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* Launch Post Form Modal Overlay */}
      {isSubmitModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="w-full max-w-2xl bg-[#0a0a14]/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
            
            {/* Modal Header bar */}
            <div className="p-6 bg-white/5 flex items-center justify-between border-b border-white/5">
              <div className="flex items-center gap-2">
                <Sparkles size={16} className="text-purple-400" />
                <h3 className="font-display font-semibold text-white">Broadcast New Discussion Thread</h3>
              </div>
              <button 
                onClick={() => setIsSubmitModalOpen(false)}
                className="text-gray-400 hover:text-white p-1 rounded-lg hover:bg-white/5 transition cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Form content */}
            <form onSubmit={handleSubmitPost} className="p-6 space-y-4">
              {formError && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-400">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase tracking-wider font-mono">Title Heading *</label>
                <input
                  type="text"
                  placeholder="e.g. Designing double borders bezel for SaaS glass widgets"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full h-10 bg-white/5 border border-white/10 focus:border-purple-500/50 rounded-xl px-4 text-xs text-white placeholder-gray-600 focus:outline-none focus:bg-[#08090d] transition"
                  maxLength={100}
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase tracking-wider font-mono">Forum Division *</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full h-10 bg-white/5 border border-white/10 focus:border-purple-500/50 rounded-xl px-3 text-xs text-white focus:outline-none focus:bg-[#08090d]"
                  >
                    {CATEGORIES.filter(c => c !== 'All').map(c => (
                      <option key={c} value={c} className="bg-[#0e1017] text-white py-2">{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase tracking-wider font-mono">Tags (comma separated)</label>
                  <input
                    type="text"
                    placeholder="e.g., ui, microservices, database, roadmap"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    className="w-full h-10 bg-white/5 border border-white/10 focus:border-purple-500/50 rounded-xl px-4 text-xs text-white placeholder-gray-600 focus:outline-none focus:bg-[#08090d]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase tracking-wider font-mono">Discussion content (Supports Markdown) *</label>
                <textarea
                  placeholder="Explain your ideas with paragraphs, bullet points, numbered structures with markdown syntax."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full h-40 bg-white/5 border border-white/10 focus:border-purple-500/50 rounded-xl p-4 text-xs text-white placeholder-gray-600 focus:outline-none focus:bg-[#08090d] custom-scrollbar"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/5">
                <button
                  type="button"
                  onClick={() => setIsSubmitModalOpen(false)}
                  className="px-4 py-2 bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white rounded-xl text-xs font-bold transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold transition cursor-pointer hover:shadow-lg shadow-purple-500/20"
                >
                  Publish Broadside
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}
