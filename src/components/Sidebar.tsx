import { motion } from 'motion/react';
import { 
  LayoutDashboard, 
  MessageSquare, 
  Hash, 
  Users, 
  ShieldCheck, 
  LogOut, 
  ChevronLeft, 
  ChevronRight, 
  UserCircle,
  TrendingUp,
  Award
} from 'lucide-react';
import { User } from '../types';

interface SidebarProps {
  currentTab: string;
  setTab: (tab: string) => void;
  user: User | null;
  onLogout: () => void;
  unreadCount: number;
  reportCount: number;
  isCollapsed: boolean;
  setIsCollapsed: (c: boolean) => void;
}

export default function Sidebar({
  currentTab,
  setTab,
  user,
  onLogout,
  unreadCount,
  reportCount,
  isCollapsed,
  setIsCollapsed
}: SidebarProps) {
  
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'forum', label: 'Discussion Forum', icon: MessageSquare },
    { id: 'chat', label: 'Real-Time Lobby', icon: Hash, badge: unreadCount > 0 ? unreadCount : undefined },
    { id: 'members', label: 'Community Space', icon: Users },
  ];

  if (user && (user.role === 'ADMIN' || user.role === 'MOD')) {
    menuItems.push({ 
      id: 'moderation', 
      label: 'Moderation Hub', 
      icon: ShieldCheck, 
      badge: reportCount > 0 ? reportCount : undefined 
    });
  }

  return (
    <motion.div
      animate={{ width: isCollapsed ? '70px' : '230px' }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="glass rounded-2xl flex flex-col justify-between shrink-0 z-30 h-full overflow-hidden"
    >
      {/* Upper Logo / Brand Section */}
      <div>
        <div className="p-4 flex items-center justify-between border-b border-white/5 h-16">
          {!isCollapsed && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center gap-2"
            >
              <span className="text-[10px] font-mono tracking-widest font-bold text-gray-500 uppercase">
                Console Nav
              </span>
            </motion.div>
          )}

          {isCollapsed && (
            <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-purple-600 to-cyan-400 flex items-center justify-center font-display font-bold text-xs text-white mx-auto">
              N
            </div>
          )}

          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="text-gray-400 hover:text-white hover:bg-white/5 p-1 rounded transition ml-auto cursor-pointer"
            title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {isCollapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
          </button>
        </div>

        {/* Navigation Items */}
        <div className="p-2.5 space-y-1.5 mt-4">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold tracking-wide transition duration-200 relative group cursor-pointer ${
                  isActive 
                    ? 'text-white bg-purple-600/15 border border-purple-500/20' 
                    : 'text-gray-400 hover:text-white hover:bg-white/5 border border-transparent'
                }`}
              >
                {/* Active Border Accent */}
                {isActive && (
                  <motion.div 
                    layoutId="activeGlow" 
                    className="absolute left-0 w-1 h-5 bg-gradient-to-b from-purple-500 to-cyan-400 rounded-r-full"
                  />
                )}
                
                <Icon size={16} className={isActive ? 'text-purple-400' : 'text-gray-400 group-hover:text-purple-400 transition-colors'} />
                
                {!isCollapsed && <span className="truncate">{item.label}</span>}
                
                {item.badge && (
                  <span className={`absolute right-3 px-1.5 py-0.5 text-[9px] font-bold rounded-full bg-gradient-to-r from-purple-500 to-cyan-500 text-white leading-none ${
                    isCollapsed ? 'top-1 -right-1 border border-[#050507]' : ''
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* User Actions & Profile Footer */}
      <div className="p-2.5 border-t border-white/5 bg-white/2">
        {user ? (
          <div className="space-y-2">
            {!isCollapsed ? (
              <div className="flex items-center gap-2.5 p-2 rounded-xl bg-white/5 border border-white/5">
                <div className="relative cursor-pointer shrink-0" onClick={() => setTab('profile')}>
                  <img 
                    src={user.avatar} 
                    alt={user.username}
                    className="w-8 h-8 rounded-lg object-cover border border-purple-500/40"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 border border-[#050507]" />
                </div>
                <div className="flex-1 min-w-0" onClick={() => setTab('profile')}>
                  <p className="text-xs font-semibold text-white truncate hover:underline cursor-pointer">
                    @{user.username}
                  </p>
                  <p className="text-[9px] text-gray-400 truncate flex items-center gap-1 font-mono">
                    <Award size={10} className="text-amber-400 shrink-0 animate-pulse" />
                    <span>Rep: {user.reputation}</span>
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex justify-center py-2">
                <img 
                  src={user.avatar} 
                  alt={user.username}
                  onClick={() => setTab('profile')}
                  className="w-8 h-8 rounded-lg object-cover border border-purple-500/30 hover:border-purple-400 cursor-pointer"
                  referrerPolicy="no-referrer"
                />
              </div>
            )}

            <button
              onClick={onLogout}
              className={`w-full flex items-center py-2 rounded-xl text-xs font-semibold text-rose-400 hover:text-white hover:bg-rose-500/10 transition group cursor-pointer ${
                isCollapsed ? 'justify-center' : 'px-3 gap-3'
              }`}
              title="Sign Out"
            >
              <LogOut size={15} className="text-rose-400/80 group-hover:text-rose-400 transition-colors shrink-0" />
              {!isCollapsed && <span>Log Out Session</span>}
            </button>
          </div>
        ) : (
          <button
            onClick={() => setTab('profile')}
            className={`w-full flex items-center py-2 rounded-xl text-xs font-semibold text-purple-400 hover:text-white hover:bg-purple-500/10 transition group cursor-pointer ${
              isCollapsed ? 'justify-center' : 'px-3 gap-3'
            }`}
          >
            <UserCircle size={16} className="text-purple-400" />
            {!isCollapsed && <span>Sign In Account</span>}
          </button>
        )}
      </div>
    </motion.div>
  );
}
