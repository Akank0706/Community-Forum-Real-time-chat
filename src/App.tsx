import React, { useState, useEffect } from 'react';
import { io, Socket } from 'socket.io-client';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  MessageCircle, 
  User as UserIcon,
  LayoutDashboard,
  ShieldAlert,
  Compass,
  ArrowRight,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';

// Type definitions
import { User, ForumPost, Comment, Channel, ChatMessage, Notification, ModReport } from './types';

// Modular UI Components
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import DashboardStats from './components/DashboardStats';
import ForumFeed from './components/ForumFeed';
import PostDetails from './components/PostDetails';
import Chatroom from './components/Chatroom';
import MemberDirectory from './components/MemberDirectory';
import ModerationHub from './components/ModerationHub';
import { ForumSkeleton, DashboardSkeleton } from './components/Skeletons';

export default function App() {
  // Navigation & Sockets
  const [currentTab, setTab] = useState('dashboard');
  const [socket, setSocket] = useState<any>(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // Search filter
  const [searchQuery, setSearchQuery] = useState('');

  // Sockets Presence lists
  const [onlineUsers, setOnlineUsers] = useState<string[]>(['u-1', 'u-2', 'u-3', 'u-5']); // seeded active + live

  // User auth state
  const [user, setUser] = useState<User | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  
  // Auth Form details
  const [isRegister, setIsRegister] = useState(false);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authUsername, setAuthUsername] = useState('');
  const [authError, setAuthError] = useState('');

  // Cached business data
  const [metrics, setMetrics] = useState<any>(null);
  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [channels, setChannels] = useState<Channel[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [reports, setReports] = useState<ModReport[]>([]);
  const [directory, setDirectory] = useState<User[]>([]);

  // Detailed post router state
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [selectedPostDetails, setSelectedPostDetails] = useState<{ post: ForumPost; comments: Comment[] } | null>(null);
  const [postDetailsLoading, setPostDetailsLoading] = useState(false);

  // Loading indicator bars
  const [loadingFeeds, setLoadingFeeds] = useState(true);

  // Synchronise profile session on boot
  useEffect(() => {
    const token = localStorage.getItem('nexus_token');
    if (token) {
      fetch('/api/auth/me', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      .then(res => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then((me: User) => {
        setUser(me);
        // Connect Socket.IO with this token credentials
        const newSocket = io(window.location.origin, {
          auth: { token }
        });
        setSocket(newSocket);
      })
      .catch(() => {
        localStorage.removeItem('nexus_token');
      })
      .finally(() => {
        setIsAuthLoading(false);
      });
    } else {
      setIsAuthLoading(false);
    }
  }, []);

  // Socket triggers and presence listener synchronizations
  useEffect(() => {
    if (!socket) return;

    // Receive notification pushes
    socket.on('notification:new', (notif: Notification) => {
      setNotifications(prev => [notif, ...prev]);
      
      // Update unread badges count beautifully
      const textAudio = new Audio('https://assets.mixkit.co/active_storage/sfx/2857/2857-120.wav');
      textAudio.volume = 0.25;
      textAudio.play().catch(() => {}); // bypass browser auto-play audio gate safely
    });

    // Capture users connecting or disconnecting status
    socket.on('presence:online', (data: { userId: string }) => {
      setOnlineUsers(prev => Array.from(new Set([...prev, data.userId])));
    });

    socket.on('presence:offline', (data: { userId: string }) => {
      // Keep seeded users online as active bots, but remove others
      if (['u-1', 'u-2', 'u-3'].includes(data.userId)) return;
      setOnlineUsers(prev => prev.filter(id => id !== data.userId));
    });

    return () => {
      socket.off('notification:new');
      socket.off('presence:online');
      socket.off('presence:offline');
    };
  }, [socket]);

  // Periodic business directories caching loading
  const loadGlobalFeeds = () => {
    const token = localStorage.getItem('nexus_token');
    const headers: any = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    setLoadingFeeds(true);

    Promise.all([
      fetch('/api/posts').then(r => r.json()),
      fetch('/api/channels').then(r => r.json()),
      fetch('/api/users').then(r => r.json()),
      fetch('/api/metrics').then(r => r.json()),
      token ? fetch('/api/notifications', { headers }).then(r => r.json()) : Promise.resolve([]),
      token ? fetch('/api/mod/reports', { headers }).then(r => r.ok ? r.json() : []) : Promise.resolve([])
    ])
    .then(([postsData, channelsData, usersData, metricsData, notifsData, reportsData]) => {
      setPosts(postsData);
      setChannels(channelsData);
      setDirectory(usersData);
      setMetrics(metricsData);
      setNotifications(notifsData);
      setReports(reportsData);
    })
    .catch(err => {
      console.error('Failed to resolve global telemetry collections', err);
    })
    .finally(() => {
      setLoadingFeeds(false);
    });
  };

  // Trigger cache fetch on mount or user change
  useEffect(() => {
    loadGlobalFeeds();
  }, [user]);

  // Load singular post details recursive comments
  useEffect(() => {
    if (!selectedPostId) {
      setSelectedPostDetails(null);
      return;
    }

    setPostDetailsLoading(true);
    fetch(`/api/posts/${selectedPostId}`)
    .then(r => {
      if (!r.ok) throw new Error();
      return r.json();
    })
    .then(data => {
      setSelectedPostDetails(data);
    })
    .catch(() => {
      setSelectedPostId(null);
    })
    .finally(() => {
      setPostDetailsLoading(false);
    });
  }, [selectedPostId]);

  // Handle upvoting/downvoting
  const handleVoteDiscussion = (postId: string, type: 'UP' | 'DOWN') => {
    if (!user) {
      alert('Sign in to upvote threads.');
      return;
    }
    fetch(`/api/posts/${postId}/vote`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('nexus_token')}`
      },
      body: JSON.stringify({ type })
    })
    .then(r => r.json())
    .then((updatedPost: ForumPost) => {
      // update cached list
      setPosts(prev => prev.map(p => p.id === postId ? updatedPost : p));
      
      // If currently displaying this post, update active details
      if (selectedPostDetails && selectedPostDetails.post.id === postId) {
        setSelectedPostDetails(prev => prev ? { ...prev, post: updatedPost } : null);
      }
    });
  };

  // Trigger post deletor
  const handleDeleteDiscussion = (postId: string) => {
    fetch(`/api/posts/${postId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('nexus_token')}`
      }
    })
    .then(() => {
      setSelectedPostId(null);
      loadGlobalFeeds();
    });
  };

  // Comment Upvotes toggle
  const handleVoteComment = (commentId: string, type: 'UP' | 'DOWN') => {
    if (!user) {
      alert('Sign in to interact.');
      return;
    }
    fetch(`/api/comments/${commentId}/vote`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('nexus_token')}`
      },
      body: JSON.stringify({ type })
    })
    .then(r => r.ok ? r.json() : null)
    .then(() => {
      // Reload active comments details
      if (selectedPostId) {
        fetch(`/api/posts/${selectedPostId}`)
          .then(r => r.json())
          .then(data => setSelectedPostDetails(data));
      }
    });
  };

  // Submit Comments / Thread answers
  const handleAddComment = (content: string, parentId: string | null) => {
    if (!selectedPostId) return;
    fetch(`/api/posts/${selectedPostId}/comments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('nexus_token')}`
      },
      body: JSON.stringify({ content, parentId })
    })
    .then(r => {
      if (!r.ok) throw new Error();
      return r.json();
    })
    .then(() => {
      // Reload comments tree
      fetch(`/api/posts/${selectedPostId}`)
        .then(r => r.json())
        .then(data => {
          setSelectedPostDetails(data);
          // Auto sync post comment count inside the lists
          setPosts(prev => prev.map(p => p.id === selectedPostId ? { ...p, commentsCount: p.commentsCount + 1 } : p));
        });
    });
  };

  // Start a new discussion post
  const handleAddPost = (title: string, content: string, category: string, tags: string[]) => {
    fetch('/api/posts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('nexus_token')}`
      },
      body: JSON.stringify({ title, content, category, tags })
    })
    .then(r => r.json())
    .then((fresh: ForumPost) => {
      setPosts(prev => [fresh, ...prev]);
      setSelectedPostId(fresh.id); // jump directly to details of fresh thread
    });
  };

  // Submit Content moderation reports
  const handleReportContent = (type: 'post' | 'comment', targetId: string, contentSnippet: string, reason: string) => {
    fetch('/api/mod/reports', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('nexus_token')}`
      },
      body: JSON.stringify({ type, targetId, contentSnippet, reason })
    })
    .then(r => r.json())
    .then((freshReport: ModReport) => {
      setReports(prev => [freshReport, ...prev]);
    });
  };

  // Resolve moderation tickets
  const handleResolveReport = (reportId: string, action: 'APPROVED' | 'DISMISSED') => {
    fetch(`/api/mod/reports/${reportId}/resolve`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('nexus_token')}`
      },
      body: JSON.stringify({ action })
    })
    .then(r => r.json())
    .then(() => {
      // update report local logs
      setReports(prev => prev.map(r => r.id === reportId ? { ...r, status: action } : r));
      loadGlobalFeeds(); // reload references in case content deleted
    });
  };

  // Create Channel lobby
  const handleCreateChannel = (name: string, description: string, isPrivate: boolean) => {
    fetch('/api/channels', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('nexus_token')}`
      },
      body: JSON.stringify({ name, description, isPrivate })
    })
    .then(r => r.json())
    .then((fresh: Channel) => {
      setChannels(prev => [...prev, fresh]);
    });
  };

  // Profile setups configurations
  const handleUpdateProfile = (username: string, bio: string, avatar: string) => {
    fetch('/api/users/profile', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('nexus_token')}`
      },
      body: JSON.stringify({ username, bio, avatar })
    })
    .then(r => r.json())
    .then((updated: User) => {
      setUser(updated);
    });
  };

  // Clear notify lists
  const handleMarkNotificationsAllSeen = () => {
    fetch('/api/notifications/seen', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('nexus_token')}`
      }
    })
    .then(() => {
      setNotifications(prev => prev.map(n => ({ ...n, seen: true })));
    });
  };

  // Authentication: Registration / Login controllers
  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');

    if (isRegister && (!authUsername.trim() || !authEmail.trim() || !authPassword.trim())) {
      setAuthError('All registration inputs are mandatory.');
      return;
    }
    if (!isRegister && (!authEmail.trim() || !authPassword.trim())) {
      setAuthError('Email and passcodes are required.');
      return;
    }

    const endpoint = isRegister ? '/api/auth/register' : '/api/auth/login';
    const body = isRegister 
      ? { username: authUsername.trim(), email: authEmail.trim(), password: authPassword }
      : { email: authEmail.trim(), password: authPassword };

    fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    })
    .then(res => {
      if (!res.ok) {
        return res.json().then(e => { throw new Error(e.error || 'Server error credentials verification') });
      }
      return res.json();
    })
    .then((data: { token: string; user: User }) => {
      localStorage.setItem('nexus_token', data.token);
      setUser(data.user);
      
      // Connect Socket
      const newSocket = io(window.location.origin, {
        auth: { token: data.token }
      });
      setSocket(newSocket);

      // Settle UI Tab transition
      setTab('dashboard');
    })
    .catch((err: any) => {
      setAuthError(err.message || 'Credentials error.');
    });
  };

  // Session Logout Handler
  const handleLogout = () => {
    localStorage.removeItem('nexus_token');
    setUser(null);
    if (socket) {
      socket.disconnect();
      setSocket(null);
    }
    setTab('dashboard');
  };

  // Render routing views conditional statements
  const renderActiveTab = () => {
    // If a post is selected and we are on discussion tab, show details pane instead
    if (currentTab === 'forum' && selectedPostId) {
      if (postDetailsLoading || !selectedPostDetails) {
        return (
          <div className="py-20 text-center space-y-4 max-w-xl mx-auto">
            <div className="w-10 h-10 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs font-mono text-gray-500">De-referential index comments tree compiling...</p>
          </div>
        );
      }
      return (
        <PostDetails
          post={selectedPostDetails.post}
          comments={selectedPostDetails.comments}
          user={user}
          onBack={() => {
            setSelectedPostId(null);
            setSelectedPostDetails(null);
            loadGlobalFeeds();
          }}
          onPostVote={handleVoteDiscussion}
          onCommentVote={handleVoteComment}
          onAddComment={handleAddComment}
          onDeletePost={handleDeleteDiscussion}
          onReportContent={handleReportContent}
        />
      );
    }

    switch (currentTab) {
      case 'dashboard':
        return (
          <div className="space-y-6">
            {/* Ambient greeting */}
            <div className="p-6 rounded-2xl bg-gradient-to-r from-[#12141d]/80 to-[#10121a]/50 border border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-5 relative overflow-hidden">
              <div className="absolute -right-32 -top-16 w-64 h-64 bg-indigo-500/5 blur-3xl pointer-events-none" />
              <div className="space-y-1 relative z-10">
                <h2 className="text-base font-display font-bold text-white flex items-center gap-2">
                  <Sparkles size={16} className="text-indigo-400 animate-pulse" />
                  Live Workspace Pulse Logs
                </h2>
                <p className="text-xs text-gray-400">
                  Observe and debug real-time Socket connections, public forum thread distributions and member reputation leaders.
                </p>
              </div>
              <div className="flex gap-2 self-start md:self-auto relative z-10">
                <button 
                  onClick={loadGlobalFeeds}
                  className="px-3.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-gray-300 hover:text-white transition cursor-pointer"
                >
                  Sync Telemetry
                </button>
              </div>
            </div>

            <DashboardStats metrics={metrics} loading={loadingFeeds} />
          </div>
        );

      case 'forum':
        if (loadingFeeds) return <ForumSkeleton />;
        return (
          <ForumFeed 
            posts={posts}
            user={user}
            onVote={handleVoteDiscussion}
            onAddPost={handleAddPost}
            onPostSelect={setSelectedPostId}
            searchQuery={searchQuery}
          />
        );

      case 'chat':
        return (
          <Chatroom 
            socket={socket}
            user={user}
            channels={channels}
            onCreateChannel={handleCreateChannel}
            onlineUsers={onlineUsers}
            directory={directory}
          />
        );

      case 'members':
        return (
          <MemberDirectory 
            directory={directory}
            user={user}
            onUpdateProfile={handleUpdateProfile}
          />
        );

      case 'moderation':
        return (
          <ModerationHub 
            reports={reports}
            user={user}
            onResolveReport={handleResolveReport}
          />
        );

      case 'profile':
        // Safe profile authentication setups or details display
        return (
          <div className="max-w-md mx-auto p-6 rounded-3xl bg-[#0f1115]/50 border border-white/5 text-center space-y-4">
            <div className="p-3 w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 mx-auto">
              <UserIcon size={24} />
            </div>
            
            {user ? (
              <div className="space-y-3">
                <h3 className="font-display font-semibold text-white">Signed In Account Profile</h3>
                <div className="p-4 rounded-xl bg-[#08090d] space-y-2">
                  <p className="text-xs text-gray-400">Nickname Username: <strong className="text-white">@{user.username}</strong></p>
                  <p className="text-xs text-gray-400">Security Access Role: <strong className="text-indigo-400 font-mono">{user.role}</strong></p>
                  <p className="text-xs text-gray-400">Accrued Reputation Points: <strong className="text-cyan-400">{user.reputation}</strong></p>
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl transition cursor-pointer"
                >
                  Logout Session
                </button>
              </div>
            ) : (
              <div className="space-y-4 text-left">
                <div className="text-center">
                  <h3 className="font-display font-semibold text-white">Join the Community Workspace</h3>
                  <p className="text-[11px] text-gray-500 mt-1">Unlock real-time bi-directional chat, nested thread replies and leaderboard score rankings.</p>
                </div>

                <div className="space-y-2">
                  <button 
                    onClick={() => setTab('auth-screen')}
                    className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl transition cursor-pointer text-center flex items-center justify-center gap-1.5"
                  >
                    <span>Authenticate Account</span>
                    <ArrowRight size={13} />
                  </button>
                </div>
              </div>
            )}
          </div>
        );

      case 'auth-screen':
        return (
          <div className="max-w-md mx-auto bg-[#0f1115]/80 border border-white/5 p-6 rounded-3xl backdrop-blur-xl shadow-2xl relative overflow-hidden">
            <div className="absolute -right-32 -top-16 w-64 h-64 bg-indigo-500/5 blur-3xl pointer-events-none" />
            
            <div className="text-center mb-6 relative z-10">
              <h3 className="font-display font-bold text-lg text-white">
                {isRegister ? 'Register Account Profile' : 'Authenticate Session'}
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                {isRegister ? 'Unlock global forum listings and Socket indicators' : 'Re-verify your workspace clearances'}
              </p>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-4 relative z-10">
              {authError && (
                <div className="p-3 text-xs text-red-400 bg-red-400/5 border border-red-400/10 rounded-xl">
                  {authError}
                </div>
              )}

              {isRegister && (
                <div>
                  <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1">Nickname Identifier Username *</label>
                  <input
                    type="text"
                    value={authUsername}
                    onChange={(e) => setAuthUsername(e.target.value)}
                    placeholder="e.g. clara_qa"
                    className="w-full h-9 bg-white/5 border border-white/10 rounded-xl px-4 text-xs text-white"
                    required
                  />
                </div>
              )}

              <div>
                <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1">Email Address *</label>
                <input
                  type="email"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="e.g. clara@nexus.io"
                  className="w-full h-9 bg-white/5 border border-white/10 rounded-xl px-4 text-xs text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1">Passcode *</label>
                <input
                  type="password"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder="Secure passcode"
                  className="w-full h-9 bg-white/5 border border-white/10 rounded-xl px-4 text-xs text-white"
                  required
                />
                <p className="text-[9px] text-gray-600 mt-1">Tip: Fresh accounts will auto-initialize with Member level permissions.</p>
              </div>

              <button
                type="submit"
                className="w-full h-9 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold font-sans transition hover:shadow-lg hover:shadow-indigo-500/20 cursor-pointer"
              >
                {isRegister ? 'Generate Fresh Account' : 'Authenticate Credentials'}
              </button>

              <p className="text-center text-[11px] text-gray-500">
                {isRegister ? 'Already possess credentials?' : 'First time checking out our community forum?'}
                {' '}
                <button
                  type="button"
                  onClick={() => setIsRegister(!isRegister)}
                  className="text-indigo-400 hover:underline hover:text-indigo-300 font-semibold cursor-pointer"
                >
                  {isRegister ? 'Log In here' : 'Sign Up here'}
                </button>
              </p>
            </form>
          </div>
        );

      default:
        return null;
    }
  };

  const reportCount = reports.filter(r => r.status === 'PENDING').length;
  const unreadNotifications = notifications.filter(n => !n.seen).length;

  return (
    <div className="h-screen w-screen bg-[#050507] mesh-bg flex flex-col p-4 gap-4 overflow-hidden text-[#e2e8f0]">
      {/* Top Header Console */}
      <Navbar 
        user={user}
        notifications={notifications}
        searchQuery={searchQuery}
        setSearchQuery={(q) => {
          setSearchQuery(q);
          // Auto jump to forum feed tab when starting queries searches
          if (currentTab !== 'forum') {
            setTab('forum');
          }
        }}
        onMarkAllSeen={handleMarkNotificationsAllSeen}
        setTab={setTab}
      />

      {/* Main Container Layout */}
      <main className="flex-1 flex gap-4 overflow-hidden min-h-0">
        {/* Navigation Sidebar */}
        <Sidebar 
          currentTab={currentTab}
          setTab={(tab) => {
            setTab(tab);
            // If we click off forum detail, clean the selected thread state
            if (tab !== 'forum') {
              setSelectedPostId(null);
              setSelectedPostDetails(null);
            }
          }}
          user={user}
          onLogout={handleLogout}
          unreadCount={unreadNotifications}
          reportCount={reportCount}
          isCollapsed={isSidebarCollapsed}
          setIsCollapsed={setIsSidebarCollapsed}
        />

        {/* Dynamic Glass Panel Viewport */}
        <div className="flex-1 glass rounded-2xl p-6 overflow-y-auto custom-scrollbar flex flex-col min-w-0 relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentTab + (selectedPostId || '')}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="flex-1 min-w-0"
            >
              {renderActiveTab()}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
