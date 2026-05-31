import React, { useState } from 'react';
import { 
  ArrowLeft, 
  ArrowUp, 
  ArrowDown, 
  MessageCircle, 
  Flag, 
  Trash2, 
  Reply, 
  Calendar, 
  CheckCircle,
  Share2,
  Send
} from 'lucide-react';
import { ForumPost, Comment, User } from '../types';

interface PostDetailsProps {
  post: ForumPost;
  comments: Comment[];
  user: User | null;
  onBack: () => void;
  onPostVote: (postId: string, type: 'UP' | 'DOWN') => void;
  onCommentVote: (commentId: string, type: 'UP' | 'DOWN') => void;
  onAddComment: (content: string, parentId: string | null) => void;
  onDeletePost: (postId: string) => void;
  onReportContent: (type: 'post' | 'comment', id: string, contentSnippet: string, reason: string) => void;
}

export default function PostDetails({
  post,
  comments,
  user,
  onBack,
  onPostVote,
  onCommentVote,
  onAddComment,
  onDeletePost,
  onReportContent
}: PostDetailsProps) {
  const [commentText, setCommentText] = useState('');
  const [activeReplyId, setActiveReplyId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  // Settle report details state
  const [reportTarget, setReportTarget] = useState<{ type: 'post' | 'comment'; id: string; snippet: string } | null>(null);
  const [reportReason, setReportReason] = useState('');

  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    onAddComment(commentText.trim(), null);
    setCommentText('');
  };

  const handlePostReply = (parentId: string) => {
    if (!replyText.trim()) return;
    onAddComment(replyText.trim(), parentId);
    setReplyText('');
    setActiveReplyId(null);
  };

  const submitReport = () => {
    if (!reportTarget || !reportReason.trim()) return;
    onReportContent(reportTarget.type, reportTarget.id, reportTarget.snippet, reportReason.trim());
    setReportReason('');
    setReportTarget(null);
    alert('Content reported. moderators will review and decide.');
  };

  // Render nested comment thread recursor
  const renderComment = (c: Comment, depth = 0) => {
    const hasUpvoted = user ? c.upvotes.includes(user.id) : false;
    const hasDownvoted = user ? c.downvotes.includes(user.id) : false;
    const isReplying = activeReplyId === c.id;

    return (
      <div 
        key={c.id} 
        className="space-y-3 relative group"
        style={{ marginLeft: depth > 0 ? `${Math.min(depth * 20, 80)}px` : '0px' }}
      >
        {/* Draw timeline connector guideline */}
        {depth > 0 && (
          <div className="absolute -left-4 top-0 bottom-4 w-px bg-white/5 group-hover:bg-purple-500/10 transition-colors" />
        )}

        <div className="p-4 rounded-xl glass hover:border-purple-500/20 transition flex gap-4">
          
          {/* Comment Votes */}
          <div className="flex flex-col items-center gap-1 bg-[#0a0b0e]/30 px-1.5 py-1 rounded-lg self-start border border-white/5">
            <button 
              onClick={() => onCommentVote(c.id, 'UP')}
              className={`p-0.5 rounded transition ${hasUpvoted ? 'text-purple-400 bg-purple-500/10' : 'text-gray-400 hover:text-purple-400'}`}
            >
              <ArrowUp size={12} />
            </button>
            <span className="text-[10px] font-mono font-bold text-white leading-none">{c.score}</span>
            <button 
              onClick={() => onCommentVote(c.id, 'DOWN')}
              className={`p-0.5 rounded transition ${hasDownvoted ? 'text-pink-500 bg-pink-500/10' : 'text-gray-400 hover:text-pink-400 font-mono'}`}
            >
              <ArrowDown size={12} />
            </button>
          </div>

          <div className="flex-1 min-w-0">
            {/* Author bar */}
            <div className="flex items-center gap-2 text-xs text-gray-500 flex-wrap">
              <img 
                src={c.author.avatar} 
                alt={c.author.username}
                className="w-4 h-4 rounded object-cover"
              />
              <span className="font-semibold text-gray-300">@{c.author.username}</span>
              {c.author.role === 'ADMIN' && (
                <span className="text-[9px] uppercase font-mono px-1 bg-red-500/10 text-red-400 border border-red-500/10 rounded">ADMIN</span>
              )}
              {c.author.role === 'MOD' && (
                <span className="text-[9px] uppercase font-mono px-1 bg-cyan-500/10 text-cyan-400 border border-cyan-500/10 rounded">MOD</span>
              )}
              <span>•</span>
              <span className="text-[10px] text-gray-500">{new Date(c.createdAt).toLocaleDateString()}</span>
            </div>

            {/* Comment Message Body */}
            <p className="text-xs text-gray-300 mt-2.5 whitespace-pre-wrap leading-relaxed">
              {c.content}
            </p>

            {/* Action Buttons */}
            <div className="flex items-center gap-4 mt-3 pt-2.5 border-t border-white/5 text-[10px] text-gray-500 font-semibold uppercase font-mono tracking-wide">
              
              <button 
                onClick={() => {
                  if (user) {
                    setActiveReplyId(isReplying ? null : c.id);
                  } else {
                    alert('Register or Sign in to respond.');
                  }
                }}
                className="flex items-center gap-1 hover:text-purple-400"
              >
                <Reply size={10} />
                <span>Reply</span>
              </button>

              <button 
                onClick={() => setReportTarget({ type: 'comment', id: c.id, snippet: c.content })}
                className="flex items-center gap-1 hover:text-pink-500"
              >
                <Flag size={10} />
                <span>Report</span>
              </button>

            </div>

            {/* Nested Reply form */}
            {isReplying && (
              <div className="mt-3 flex items-center gap-2 animate-slide-up">
                <input
                  type="text"
                  placeholder={`Write reply to @${c.author.username}...`}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  className="flex-1 h-8 bg-white/5 border border-white/10 rounded-lg px-3 text-xs text-white focus:outline-none focus:border-purple-500 focus:bg-[#07080b]"
                />
                <button
                  onClick={() => handlePostReply(c.id)}
                  className="p-1.5 h-8 bg-purple-600 hover:bg-purple-500 text-white rounded-lg transition shrink-0 cursor-pointer"
                >
                  <Send size={12} />
                </button>
              </div>
            )}

          </div>

        </div>

        {/* Recursive reply nodes */}
        {c.replies?.map(child => renderComment(child, depth + 1))}

      </div>
    );
  };

  const isPostAuthor = user && post.author.id === user.id;
  const canDeletePost = isPostAuthor || (user && (user.role === 'ADMIN' || user.role === 'MOD'));

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      
      {/* Upper Back Toolbar */}
      <div className="flex items-center justify-between border-b border-white/5 pb-4">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-gray-300 hover:text-white transition cursor-pointer"
        >
          <ArrowLeft size={14} />
          <span>Forum Directory</span>
        </button>

        <div className="flex items-center gap-2">
          {canDeletePost && (
            <button
              onClick={() => {
                if (confirm('Delete this forum discussion permanently?')) {
                  onDeletePost(post.id);
                }
              }}
              className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-white transition"
              title="Delete post"
            >
              <Trash2 size={14} />
            </button>
          )}

          <button
            onClick={() => setReportTarget({ type: 'post', id: post.id, snippet: post.title })}
            className="p-2 rounded-xl bg-[#0a0b0e]/80 border border-white/5 hover:bg-amber-500/10 text-gray-400 hover:text-amber-500 transition"
            title="Report violation content"
          >
            <Flag size={14} />
          </button>
        </div>
      </div>

      {/* Main post Thread Box */}
      <div className="p-6 rounded-2xl glass relative overflow-hidden">
        
        {/* Glow ambient circle */}
        <div className="absolute -right-32 -top-32 w-64 h-64 rounded-full bg-purple-500/5 blur-3xl pointer-events-none" />

        {/* Post category division */}
        <span className="text-[9px] uppercase font-mono tracking-widest font-bold bg-purple-500/10 border border-purple-500/20 px-2 py-0.5 rounded text-purple-400">
          {post.category}
        </span>

        {/* Title */}
        <h2 className="text-xl font-display font-semibold text-white tracking-tight mt-3">
          {post.title}
        </h2>

        {/* Author meta lines */}
        <div className="flex items-center gap-3 text-xs text-gray-500 mt-4 pb-4 border-b border-white/5 flex-wrap">
          <img 
            src={post.author.avatar} 
            alt={post.author.username}
            className="w-6 h-6 rounded object-cover border border-indigo-500/20"
          />
          <div>
            <span className="font-semibold text-gray-200">@{post.author.username}</span>
            <span className="mx-1.5 text-gray-700">•</span>
            <span className="text-[10px] font-mono text-gray-500 bg-white/5 px-1.5 border border-white/5 rounded">Rep: {post.author.reputation}</span>
          </div>
          <span className="hidden sm:inline text-gray-700">|</span>
          <span className="flex items-center gap-1 text-[11px]"><Calendar size={11} /> Published: {new Date(post.createdAt).toLocaleDateString()}</span>
        </div>

        {/* Body content */}
        <div className="text-xs text-gray-300 mt-6 leading-relaxed whitespace-pre-wrap font-sans space-y-4">
          {post.content}
        </div>

        {/* Vote buttons & controls footer */}
        <div className="flex items-center justify-between mt-8 pt-4 border-t border-white/5 bg-white/2 p-3 rounded-xl border border-white/5">
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => onPostVote(post.id, 'UP')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${
                user && post.upvotes.includes(user.id) ? 'bg-purple-600/20 text-purple-400 border border-purple-500/20' : 'bg-white/5 text-gray-400 hover:text-white border-transparent'
              }`}
            >
              <ArrowUp size={12} />
              <span>Upvote {post.upvotes.length}</span>
            </button>
            <button
              onClick={() => onPostVote(post.id, 'DOWN')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${
                user && post.downvotes.includes(user.id) ? 'bg-pink-600/10 text-pink-500 border border-pink-500/20' : 'bg-white/5 text-gray-400 hover:text-pink-500 border-transparent'
              }`}
            >
              <ArrowDown size={12} />
              <span>{post.downvotes.length}</span>
            </button>
          </div>

          <div className="flex items-center gap-3 text-xs text-gray-500 font-medium">
            <span className="flex items-center gap-1">
              <MessageCircle size={12} className="text-gray-400" />
              {post.commentsCount} Comments
            </span>
          </div>

        </div>

      </div>

      {/* Main commenting Box */}
      <div className="p-5 rounded-2xl glass">
        <h3 className="text-xs font-mono uppercase tracking-widest text-[#c084fc] mb-4">Engage in Threaded Conversation</h3>
        {user ? (
          <form onSubmit={handlePostComment} className="flex gap-2.5">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="What are your thoughts or insights? Type here..."
              className="flex-1 h-10 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl px-4 text-xs text-white focus:outline-none focus:border-purple-500 transition focus:bg-[#0c0d12]"
              required
            />
            <button
              type="submit"
              className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-xl tracking-wide transition shrink-0 cursor-pointer hover:shadow-lg shadow-purple-500/20"
            >
              Post Comment
            </button>
          </form>
        ) : (
          <div className="p-4 rounded-xl bg-purple-600/5 border border-purple-500/25 text-center text-xs text-purple-300">
            Please register or sign in on the Profile tab to engage in the conversation.
          </div>
        )}
      </div>

      {/* Thread Replies List */}
      <div className="space-y-4">
        <h4 className="text-sm font-semibold text-white border-b border-white/5 pb-2">Comments Log</h4>
        {comments.length === 0 ? (
          <div className="py-12 border border-white/5 rounded-2xl text-center text-xs text-gray-500">
            No comments yet. Be the first to spark discussion!
          </div>
        ) : (
          comments.map(c => renderComment(c, 0))
        )}
      </div>

      {/* Flag Report Popup dialog */}
      {reportTarget && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#0a0a14]/95 backdrop-blur-md border border-white/10 rounded-2xl overflow-hidden animate-scale-up">
            <div className="p-4 bg-white/5 border-b border-white/5 font-semibold text-xs text-white flex items-center justify-between">
              <span>Report Content Violation</span>
              <button onClick={() => setReportTarget(null)} className="text-gray-400 hover:text-white cursor-pointer">X</button>
            </div>
            <div className="p-4 space-y-3">
              <p className="text-[10px] text-gray-400 uppercase font-mono">Flagging target preview:</p>
              <p className="bg-[#07080b] p-2 rounded text-xs text-gray-400 italic line-clamp-2">
                "{reportTarget.snippet}"
              </p>

              <div>
                <label className="block text-[10px] uppercase font-mono text-gray-400 mb-1">State violation reason:</label>
                <textarea
                  value={reportReason}
                  placeholder="e.g. Toxicity, advertisement spam, offensive username..."
                  className="w-full h-24 bg-white/5 border border-white/10 focus:border-purple-500/50 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                  onChange={(e) => setReportReason(e.target.value)}
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-3">
                <button 
                  onClick={() => setReportTarget(null)} 
                  className="px-3 py-1.5 bg-white/5 text-xs text-gray-400 rounded-lg hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  onClick={submitReport} 
                  className="px-3 py-1.5 bg-purple-600 text-xs text-white rounded-lg hover:bg-purple-500 cursor-pointer"
                >
                  Submit Report
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
