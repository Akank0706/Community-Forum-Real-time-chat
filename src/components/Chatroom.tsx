import React, { useState, useEffect, useRef } from 'react';
import { 
  Hash, 
  Send, 
  Smile, 
  Paperclip, 
  Image as ImageIcon, 
  MapPin, 
  Users, 
  MessageSquare,
  Lock,
  Plus,
  Compass,
  AlertCircle
} from 'lucide-react';
import { ChatMessage, Channel, User, DMRoom } from '../types';

interface ChatroomProps {
  socket: any; // SocketIO-Client
  user: User | null;
  channels: Channel[];
  onCreateChannel: (name: string, description: string, isPrivate: boolean) => void;
  onlineUsers: string[]; // List of user's IDs
  directory: User[];
}

// Inline list of beautiful reactions emojis
const REACTION_EMOJIS = ['🚀', '🔥', '👋', '⭐', '😂', '👍', '❤️'];

export default function Chatroom({
  socket,
  user,
  channels,
  onCreateChannel,
  onlineUsers,
  directory
}: ChatroomProps) {
  const [activeChannelId, setActiveChannelId] = useState('c-2'); // default to #general-chat
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [activeTypers, setActiveTypers] = useState<string[]>([]);
  
  // Create channel modal toggle
  const [showCreateChan, setShowCreateChan] = useState(false);
  const [newChanName, setNewChanName] = useState('');
  const [newChanDesc, setNewChanDesc] = useState('');
  const [newChanPriv, setNewChanPriv] = useState(false);

  // Reaction picker window
  const [hoveredMessageId, setHoveredMessageId] = useState<string | null>(null);

  // Simulation parameters
  const [attachUrl, setAttachUrl] = useState('');
  const [showAttachSim, setShowAttachSim] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimerRef = useRef<any>(null);

  // Fetch initial chat logs from REST API
  useEffect(() => {
    if (!user) return;
    
    // Fetch via standard API endpoints wrapper
    fetch(`/api/channels/${activeChannelId}/messages`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('nexus_token')}`
      }
    })
    .then(r => r.ok ? r.json() : [])
    .then(data => {
      setMessages(data);
    })
    .catch(() => {});

    // Tell Socket.IO we connected to this channel room
    if (socket) {
      socket.emit('room:join', activeChannelId);
    }

    return () => {
      if (socket) {
        socket.emit('room:leave', activeChannelId);
      }
    };
  }, [activeChannelId, socket, user]);

  // Handle live incoming sockets
  useEffect(() => {
    if (!socket) return;

    // Incoming messages
    const handleNewMessage = (msg: ChatMessage) => {
      if (msg.roomId === activeChannelId) {
        setMessages(prev => [...prev, msg].slice(-200)); // keep max 200
      }
    };

    // Message Reacted
    const handleReactionsUpdated = (data: { messageId: string; reactions: any[] }) => {
      setMessages(prev => prev.map(m => {
        if (m.id === data.messageId) {
          return { ...m, reactions: data.reactions };
        }
        return m;
      }));
    };

    // User typing indicators
    const handleTypingStart = (data: { roomId: string, username: string, isTyping: boolean }) => {
      if (data.roomId === activeChannelId && data.username !== user?.username) {
        if (data.isTyping) {
          setActiveTypers(prev => Array.from(new Set([...prev, data.username])));
        } else {
          setActiveTypers(prev => prev.filter(t => t !== data.username));
        }
      }
    };

    socket.on('message:new', handleNewMessage);
    socket.on('message:reacted', handleReactionsUpdated);
    socket.on('typing:user_active', handleTypingStart);

    return () => {
      socket.off('message:new', handleNewMessage);
      socket.off('message:reacted', handleReactionsUpdated);
      socket.off('typing:user_active', handleTypingStart);
    };
  }, [socket, activeChannelId, user]);

  // Scroll to bottom helper
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, activeTypers]);

  // Handle typing key presses
  const handleInputKeyPress = () => {
    if (!socket || !user) return;

    if (!isTyping) {
      setIsTyping(true);
      socket.emit('typing:start', { roomId: activeChannelId });
    }

    // Debounce typing timer
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    
    typingTimerRef.current = setTimeout(() => {
      setIsTyping(false);
      socket.emit('typing:stop', { roomId: activeChannelId });
    }, 2000);
  };

  // Submit Text/Rich messages
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() && !attachUrl.trim()) return;

    if (!user) {
      alert('Sign in to interact in real-time rooms.');
      return;
    }

    const payload = {
      roomId: activeChannelId,
      text: inputText.trim(),
      type: attachUrl.trim() ? ('IMAGE' as const) : ('TEXT' as const),
      fileUrl: attachUrl.trim() || undefined
    };

    if (socket) {
      socket.emit('message:send', payload);
    }

    // Stop typing indicators
    if (isTyping) {
      setIsTyping(false);
      socket.emit('typing:stop', { roomId: activeChannelId });
    }

    // Reset inputs
    setInputText('');
    setAttachUrl('');
    setShowAttachSim(false);
  };

  // React on message helper
  const handleEmojiReact = (msgId: string, emoji: string) => {
    if (!socket || !user) return;
    socket.emit('message:react', { messageId: msgId, roomId: activeChannelId, emoji });
    setHoveredMessageId(null);
  };

  // Trigger create channel submission
  const triggerCreateChan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChanName.trim()) return;
    onCreateChannel(newChanName.trim(), newChanDesc, newChanPriv);
    setNewChanName('');
    setNewChanDesc('');
    setNewChanPriv(false);
    setShowCreateChan(false);
  };

  const currentChannel = channels.find(c => c.id === activeChannelId);

  return (
    <div className="flex h-full border border-white/5 rounded-2xl overflow-hidden bg-transparent">
      
      {/* Channels List Sidebar Panel (Left Side of Lobby) */}
      <div className="w-56 bg-white/2 border-r border-white/5 flex flex-col justify-between shrink-0 hidden md:flex">
        <div className="p-4 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">Public Channels</span>
            {(user?.role === 'ADMIN' || user?.role === 'MOD') && (
              <button 
                onClick={() => setShowCreateChan(true)}
                className="text-gray-400 hover:text-white p-0.5 rounded hover:bg-white/5 cursor-pointer"
                title="Create custom channel"
              >
                <Plus size={14} />
              </button>
            )}
          </div>

          <div className="space-y-1">
            {channels.map((chan) => {
              const isActive = activeChannelId === chan.id;
              return (
                <button
                  key={chan.id}
                  onClick={() => setActiveChannelId(chan.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer transition ${
                    isActive 
                      ? 'bg-purple-600/15 text-purple-200 border border-purple-500/20' 
                      : 'text-gray-400 hover:text-white hover:bg-white/5 border border-transparent'
                  }`}
                >
                  <span className="flex items-center gap-1.5 truncate">
                    {chan.isPrivate ? <Lock size={12} className="text-amber-500 shrink-0" /> : <Hash size={13} className="text-purple-400 shrink-0" />}
                    <span className="truncate">{chan.name}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Online Members mini presence overview */}
        <div className="p-4 border-t border-white/5 bg-[#08090c]/50">
          <span className="text-[9px] font-mono text-indigo-400 uppercase tracking-wider flex items-center gap-1.5 mb-2">
            <Users size={10} />
            Who's online ({onlineUsers.length})
          </span>
          <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
            {directory.map(member => {
              const uOnline = onlineUsers.includes(member.id);
              return (
                <div key={member.id} className="flex items-center justify-between text-[11px] text-gray-300">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <img src={member.avatar} alt={member.username} className="w-4 h-4 rounded object-cover" />
                    <span className="truncate">@{member.username}</span>
                  </div>
                  <span className={`w-1.5 h-1.5 rounded-full ${uOnline ? 'bg-emerald-500 animate-pulse' : 'bg-gray-700'}`} />
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Main chatroom column */}
      <div className="flex-1 flex flex-col justify-between bg-[#11131a]/30">
        
        {/* Chat header bar */}
        <div className="h-14 border-b border-white/5 bg-white/2 flex items-center justify-between px-5">
          <div className="flex items-center gap-2">
            <span className="p-1 px-1.5 font-mono text-cyan-400 font-bold bg-cyan-500/10 border border-cyan-500/20 rounded text-xs select-none">#</span>
            <div className="min-w-0">
              <h3 className="text-xs font-semibold text-white truncate">
                {currentChannel ? currentChannel.name : '#general'}
              </h3>
              <p className="text-[10px] text-gray-500 truncate mt-0.5">
                {currentChannel ? currentChannel.description : 'Welcome to real-time chatroom'}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2.5">
            <span className="text-[9px] font-mono font-medium tracking-wide bg-gradient-to-r from-teal-400/10 to-emerald-400/10 border border-emerald-500/25 text-emerald-400 px-2 py-0.5 rounded-full flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Socket.IO active
            </span>
          </div>
        </div>

        {/* Chat messages feed */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          
          {/* Welcome greeting card */}
          <div className="p-6 rounded-2xl bg-gradient-to-br from-[#1b102b]/30 to-[#0a0a14]/60 border border-purple-500/20 max-w-md my-4 space-y-2.5">
            <div className="p-2 w-8 h-8 rounded bg-purple-500/10 text-purple-400 border border-purple-500/20">
              <Smile size={16} />
            </div>
            <h4 className="font-display font-medium text-xs text-white">
              Welcome to the beginning of #{currentChannel ? currentChannel.name : 'general-lobby'}!
            </h4>
            <p className="text-[11px] text-gray-400 leading-relaxed font-mono">
              Welcome to the workspace live alert channel. Broadcast screenshots, react, and inspect WebSocket packets.
            </p>
          </div>

          {!user ? (
            <div className="p-12 text-center text-xs text-gray-500 space-y-2 border border-white/5 border-dashed rounded-xl max-w-sm mx-auto">
              <AlertCircle size={20} className="text-amber-500 mx-auto" />
              <p className="font-semibold text-white">Secure Workspace Lobby</p>
              <p className="text-[10px] text-gray-500">Sign in using the profile tab to start writing messages and testing Socket pipelines.</p>
            </div>
          ) : (
            messages.map((m) => {
              const isHovered = hoveredMessageId === m.id;
              return (
                <div 
                  key={m.id} 
                  onMouseEnter={() => setHoveredMessageId(m.id)}
                  onMouseLeave={() => setHoveredMessageId(null)}
                  className="flex gap-3 text-xs leading-relaxed group hover:bg-white/2 cursor-pointer p-1 rounded-lg transition relative"
                >
                  
                  {/* Micro Reaction floating launcher */}
                  {isHovered && (
                    <div className="absolute right-3.5 -top-3 px-1.5 py-0.5 bg-[#0a0a14] border border-white/10 rounded-lg shadow-xl flex items-center gap-1 z-15">
                      {REACTION_EMOJIS.map(emo => (
                        <button 
                          key={emo} 
                          onClick={() => handleEmojiReact(m.id, emo)}
                          className="hover:scale-125 transition duration-150 p-0.5 cursor-pointer"
                        >
                          {emo}
                        </button>
                      ))}
                    </div>
                  )}

                  <img 
                    src={m.author.avatar} 
                    alt={m.author.username}
                    className="w-8 h-8 rounded-lg object-cover border border-white/10 shrink-0 mt-0.5"
                    referrerPolicy="no-referrer"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline gap-2">
                       <span className="font-semibold text-purple-300">@{m.author.username}</span>
                      <span className="text-[8px] font-mono text-gray-600 bg-white/5 px-1 border border-white/5 rounded">{m.author.role}</span>
                      <span className="text-[9px] text-gray-600 font-mono">{new Date(m.createdAt).toLocaleTimeString()}</span>
                    </div>

                    {/* Rich message selector */}
                    {m.type === 'IMAGE' ? (
                      <div className="space-y-1.5 mt-1.5">
                         <p className="text-gray-300 bg-purple-600/5 px-2 py-1 rounded inline-block text-[11px]">{m.text}</p>
                        <img 
                          src={m.fileUrl} 
                          alt="embedded file" 
                          className="max-w-[240px] max-h-[160px] rounded-lg border border-white/10 object-cover mt-1 hover:scale-[1.02] transform transition cursor-pointer"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                    ) : (
                      <p className="text-gray-300 mt-1 whitespace-pre-wrap selection:bg-indigo-500/50">{m.text}</p>
                    )}

                    {/* Reactions Drawer */}
                    {m.reactions && m.reactions.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1 mt-2">
                        {m.reactions.map((rx, idx) => {
                          const userReacted = user && rx.users.includes(user.id);
                          return (
                            <button
                              key={idx}
                              onClick={() => handleEmojiReact(m.id, rx.emoji)}
                              className={`px-2 py-0.5 rounded text-[10px] font-mono border flex items-center gap-1.5 transition ${
                                userReacted 
                                  ? 'bg-[#a855f7]/20 text-[#d8b4fe] border-[#a855f7]/40 shadow' 
                                  : 'bg-white/5 text-gray-400 border-white/5 hover:border-white/10'
                              }`}
                            >
                              <span>{rx.emoji}</span>
                              <span>{rx.users.length}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}

                  </div>

                </div>
              );
            })
          )}

          {/* Typing Indicator bubbles */}
          {activeTypers.length > 0 && (
            <div className="flex items-center gap-1.5 text-[10px] text-gray-500 italic max-w-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-[#06b6d4] animate-bounce" />
              <span>
                {activeTypers.join(', ')} {activeTypers.length === 1 ? 'is' : 'are'} typing...
              </span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input prompt drawer */}
        <div className="p-4 bg-white/2 border-t border-white/5 space-y-2">
          {user ? (
            <form onSubmit={handleSendMessage} className="space-y-2">
              <div className="flex items-center gap-2">
                
                <button
                  type="button"
                  onClick={() => setShowAttachSim(!showAttachSim)}
                  className={`w-9 h-9 rounded-xl border border-white/5 flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/5 transition cursor-pointer shrink-0 ${
                    showAttachSim ? 'bg-purple-600/20 border-purple-500/25 text-purple-300' : ''
                  }`}
                  title="Attach screenshot mockup link"
                >
                  <Paperclip size={15} />
                </button>

                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => {
                    setInputText(e.target.value);
                    handleInputKeyPress();
                  }}
                  placeholder={`Send message to #${currentChannel ? currentChannel.name : 'lobby'}`}
                  className="flex-1 h-9 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl px-4 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-purple-500 focus:bg-[#07080b] transition"
                  required={!attachUrl.trim()}
                />

                <button
                  type="submit"
                  className="w-9 h-9 bg-purple-600 hover:bg-purple-500 text-white rounded-xl flex items-center justify-center cursor-pointer transition shrink-0 hover:shadow-lg shadow-purple-500/20"
                >
                  <Send size={14} />
                </button>

              </div>

              {/* Attachment link insertion drawers */}
              {showAttachSim && (
                <div className="p-3 rounded-xl bg-[#11131a] border border-white/5 space-y-2 animate-slide-up">
                  <span className="text-[9px] font-mono uppercase text-gray-500 flex items-center gap-1.5">
                    <ImageIcon size={10} />
                    Simulate Image screenshot payload
                  </span>
                  <div className="flex gap-2">
                    <input 
                      type="url" 
                      placeholder="Paste mockup Image URL link here..." 
                      value={attachUrl}
                      onChange={(e) => setAttachUrl(e.target.value)}
                      className="flex-1 h-8 bg-white/5 border border-white/10 rounded-lg px-2.5 text-[11px] text-white focus:outline-none"
                    />
                    <button 
                      type="button" 
                      onClick={() => setAttachUrl('https://images.unsplash.com/photo-1542831371-29b0f74f9713?w=500&auto=format&fit=crop&q=80')}
                      className="bg-white/5 hover:bg-white/10 h-8 px-2.5 text-[10px] font-mono font-semibold text-gray-300 border border-white/5 rounded-lg shrink-0"
                    >
                      Use Demo
                    </button>
                  </div>
                </div>
              )}

            </form>
          ) : (
            <div className="text-center py-2 text-[10px] font-mono text-gray-500">
              Only authenticated developers can transmit messages on live streams.
            </div>
          )}
        </div>

      </div>

      {/* Modal: Create Channel */}
      {showCreateChan && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-[#0a0a14]/95 backdrop-blur-xl border border-white/15 rounded-2xl p-5 space-y-4 animate-scale-up">
            <h3 className="text-sm font-semibold text-white">Generate Custom Channel</h3>
            <form onSubmit={triggerCreateChan} className="space-y-3">
              <div>
                <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1">Channel Name *</label>
                <input 
                  type="text" 
                  value={newChanName} 
                  onChange={(e) => setNewChanName(e.target.value)}
                  placeholder="e.g. backend-scaling-events" 
                  className="w-full h-8 bg-white/5 border border-white/10 focus:border-purple-500 rounded-lg px-3 text-xs text-white"
                  required
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1">Description</label>
                <input 
                  type="text" 
                  value={newChanDesc} 
                  onChange={(e) => setNewChanDesc(e.target.value)}
                  placeholder="e.g. Scaling RPC sockets pipelines" 
                  className="w-full h-8 bg-white/5 border border-white/10 focus:border-purple-500 rounded-lg px-3 text-xs text-white"
                />
              </div>
              <div className="flex justify-end gap-2.5 pt-3">
                <button type="button" onClick={() => setShowCreateChan(false)} className="px-3 py-1.5 bg-white/5 rounded-lg text-xs hover:text-white cursor-pointer">Cancel</button>
                <button type="submit" className="px-4 py-1.5 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-xs font-bold shadow-md shadow-purple-500/20 cursor-pointer">Create Channel</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
