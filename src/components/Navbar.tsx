import { useState, useRef, useEffect } from 'react';
import { 
  Bell, 
  Search, 
  Sparkles, 
  User as UserIcon, 
  ShieldAlert, 
  Award,
  CheckCircle,
  Clock
} from 'lucide-react';
import { User, Notification } from '../types';

interface NavbarProps {
  user: User | null;
  notifications: Notification[];
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  onMarkAllSeen: () => void;
  setTab: (tab: string) => void;
}

export default function Navbar({
  user,
  notifications,
  searchQuery,
  setSearchQuery,
  onMarkAllSeen,
  setTab
}: NavbarProps) {
  const [showNotifications, setShowNotifications] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  const unseenCount = notifications.filter(n => !n.seen).length;

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="h-16 glass rounded-2xl neon-border-purple flex items-center justify-between px-6 shrink-0 relative z-20">
      
      {/* Brand & Rotating Logo on the left */}
      <div className="flex items-center gap-4 cursor-pointer" onClick={() => setTab('dashboard')}>
        <div className="w-9 h-9 bg-gradient-to-tr from-purple-600 to-cyan-400 rounded-xl flex items-center justify-center shadow-lg transform rotate-3 shrink-0">
          <span className="text-white font-black text-lg">N</span>
        </div>
        <h1 className="text-base font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400 hidden sm:block">
          NEXUS<span className="text-cyan-400 text-xs ml-1">OS</span>
        </h1>
      </div>

      {/* Search Input Bar (centered) */}
      <div className="flex-1 max-w-sm md:max-w-md relative flex items-center mx-4">
        <span className="absolute left-3.5 text-gray-400">
          <Search size={14} />
        </span>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
          }}
          placeholder="Search discussions, tags, categories..."
          className="w-full h-9 bg-white/5 hover:bg-white/10 focus:bg-[#0c0d11] transition duration-200 pl-9 pr-4 rounded-full text-xs text-white placeholder-gray-500 focus:outline-none border border-white/5 focus:border-cyan-500/50 shadow-inner"
        />
        {searchQuery && (
          <button 
            onClick={() => setSearchQuery('')}
            className="absolute right-3.5 text-[10px] text-gray-500 hover:text-white cursor-pointer"
          >
            Clear
          </button>
        )}
      </div>

      {/* Utilities Section */}
      <div className="flex items-center gap-3.5">
        
        {/* Workspace AI info pill */}
        <div className="hidden lg:flex items-center gap-1.5 px-3 py-1 bg-gradient-to-r from-purple-500/10 to-cyan-500/10 border border-purple-500/20 rounded-full">
          <Sparkles size={11} className="text-cyan-400 animate-pulse" />
          <span className="text-[10px] text-cyan-300 font-mono tracking-wide">
            Workspace AI Gateway Ready
          </span>
        </div>

        {/* Notifications Dropdown Wrapper */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              if (unseenCount > 0) {
                onMarkAllSeen();
              }
            }}
            className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 flex items-center justify-center text-gray-300 hover:text-white relative cursor-pointer"
          >
            <Bell size={15} className={unseenCount > 0 ? "animate-swing origin-top" : ""} />
            {unseenCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-3.5 h-3.5 rounded-full bg-gradient-to-r from-pink-500 to-purple-500 text-[8px] font-bold text-white flex items-center justify-center border border-[#050507]">
                {unseenCount}
              </span>
            )}
          </button>

          {/* Glowing Dropdown Dialog */}
          {showNotifications && (
            <div className="absolute right-0 mt-2.5 w-80 bg-[#0f0f19] border border-white/10 rounded-2xl shadow-2xl py-2 z-50 overflow-hidden divide-y divide-white/5 animate-fade-in glass">
              <div className="px-4 py-2 flex items-center justify-between bg-white/5">
                <span className="text-xs font-semibold text-white">Live Alerts Stream</span>
                {unseenCount > 0 && (
                  <button 
                    onClick={onMarkAllSeen}
                    className="text-[10px] font-semibold text-purple-400 hover:text-purple-300 cursor-pointer"
                  >
                    Mark read
                  </button>
                )}
              </div>
              
              <div className="max-h-80 overflow-y-auto custom-scrollbar">
                {notifications.length === 0 ? (
                  <div className="px-4 py-8 text-center text-gray-400">
                    <p className="text-xs font-mono">No notifications yet</p>
                    <p className="text-[10px] text-gray-500">Mentions, replies and achievements will show here</p>
                  </div>
                ) : (
                  notifications.map((n) => {
                    const isSystem = !n.sender;
                    return (
                      <div 
                        key={n.id} 
                        className={`p-3 text-xs leading-relaxed hover:bg-white/5 transition flex gap-3 ${
                          !n.seen ? 'bg-purple-600/5' : ''
                        }`}
                      >
                        {isSystem ? (
                          <div className="w-6 h-6 rounded bg-purple-500/10 flex items-center justify-center text-purple-400 shrink-0 border border-purple-500/20">
                            <Sparkles size={11} />
                          </div>
                        ) : (
                          <img 
                            src={n.sender?.avatar || ''} 
                            alt={n.sender?.username || ''}
                            className="w-6 h-6 rounded object-cover border border-white/10 shrink-0"
                            referrerPolicy="no-referrer"
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-gray-300 text-[11px]">
                            {!isSystem && <span className="font-semibold text-white">@{n.sender?.username} </span>}
                            {n.text}
                          </p>
                          <div className="flex items-center gap-1.5 mt-1 text-[9px] text-gray-400 font-mono">
                            <Clock size={9} />
                            <span>{new Date(n.createdAt).toLocaleTimeString()}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="p-2 text-center bg-white/5">
                <button 
                  onClick={() => {
                    setTab('forum');
                    setShowNotifications(false);
                  }}
                  className="text-[10px] text-gray-400 hover:text-white font-medium"
                >
                  View Discussion Board
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Mini Character Card */}
        {user ? (
          <div className="flex items-center gap-2">
            <div className="hidden border-r border-white/5 pr-3 md:block text-right">
              <span className="text-[9px] uppercase font-mono tracking-widst text-[#c084fc] font-bold">
                {user.role}
              </span>
              <p className="text-xs font-semibold text-white">@{user.username}</p>
            </div>
            <div className="relative">
              <img 
                src={user.avatar} 
                alt={user.username} 
                onClick={() => setTab('profile')}
                className="w-8 h-8 rounded-full border border-purple-500/40 p-0.5 bg-gray-800 cursor-pointer object-cover shrink-0"
                referrerPolicy="no-referrer"
              />
              <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-[#050507] rounded-full"></div>
            </div>
          </div>
        ) : (
          <button 
            onClick={() => setTab('profile')}
            className="px-3.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 font-semibold text-xs text-white transition cursor-pointer"
          >
            Start Account
          </button>
        )}

      </div>
    </div>
  );
}
