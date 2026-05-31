import React, { useState } from 'react';
import { 
  Users, 
  Award, 
  Calendar, 
  Sparkles, 
  Settings, 
  Edit,
  Globe,
  Github,
  CheckCircle,
  FileCode
} from 'lucide-react';
import { User } from '../types';

interface MemberDirectoryProps {
  directory: User[];
  user: User | null;
  onUpdateProfile: (username: string, bio: string, avatar: string) => void;
}

export default function MemberDirectory({
  directory,
  user,
  onUpdateProfile
}: MemberDirectoryProps) {
  const [editingProfile, setEditingProfile] = useState(false);
  const [username, setUsername] = useState(user?.username || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [err, setErr] = useState('');
  const [success, setSuccess] = useState(false);

  const saveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) {
      setErr('Nickname/username is required.');
      return;
    }
    onUpdateProfile(username.trim().toLowerCase(), bio.trim(), avatar.trim());
    setSuccess(true);
    setTimeout(() => {
      setSuccess(false);
      setEditingProfile(false);
    }, 1500);
  };

  // Sort member lists by reputation leaders
  const leaders = [...directory].sort((a, b) => b.reputation - a.reputation);

  return (
    <div className="space-y-6">
      
      {/* Bio / Settings Panel if authenticated */}
      {user && (
        <div className="p-6 rounded-2xl glass relative overflow-hidden">
          <div className="absolute -right-32 -bottom-32 w-64 h-64 bg-purple-500/5 blur-3xl pointer-events-none" />
          
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5 relative z-10">
            <div className="flex items-center gap-4">
              <img 
                src={user.avatar} 
                alt={user.username}
                className="w-16 h-16 rounded-2xl object-cover border-2 border-purple-500/40 shadow-xl"
                referrerPolicy="referrer"
              />
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-display font-bold text-white">@{user.username}</h3>
                  <span className="text-[10px] uppercase font-mono font-bold tracking-wider px-2 bg-purple-500/10 text-purple-400 border border-purple-500/20 rounded-full">{user.role}</span>
                </div>
                <p className="text-xs text-gray-400 leading-relaxed max-w-xl text-left select-none">
                  {user.bio || 'This developer has not provided custom bio yet.'}
                </p>
                <p className="text-[11px] text-gray-400 flex items-center gap-1.5 font-mono">
                  <Calendar size={11} className="text-purple-400" />
                  <span>Developer registered on {new Date(user.joinedAt).toLocaleDateString()}</span>
                </p>
              </div>
            </div>

            <button
              onClick={() => {
                setEditingProfile(true);
                setUsername(user.username);
                setBio(user.bio || '');
                setAvatar(user.avatar || '');
              }}
              className="px-4 py-2 bg-white/5 hover:bg-white/10 text-xs font-bold text-gray-300 hover:text-white rounded-xl transition cursor-pointer border border-white/5 inline-flex items-center gap-2 self-start sm:self-auto shrink-0"
            >
              <Settings size={13} />
              <span>Configure Profile</span>
            </button>
          </div>

          {/* Achieved Badges section */}
          <div className="mt-6 pt-4 border-t border-white/5">
            <span className="text-[10px] font-mono tracking-widest text-[#c084fc] uppercase block mb-3">Earned Achievements</span>
            <div className="flex flex-wrap gap-2">
              {user.badges.map((badge, idx) => (
                <span 
                  key={idx}
                  className="px-3 py-1.5 rounded-xl bg-purple-500/5 text-[#c084fc] border border-purple-500/15 text-[10px] leading-none font-bold inline-flex items-center gap-1.5 shadow"
                >
                  <Sparkles size={9} className="text-purple-400 animate-pulse" />
                  {badge}
                </span>
              ))}
              {user.reputation >= 50 && (
                <span className="px-3 py-1.5 rounded-xl bg-amber-500/10 text-amber-500 border border-amber-500/15 text-[10px] leading-none font-bold inline-flex items-center gap-1.5">
                  <Award size={10} />
                  Power Voter
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Profile Editor Configuration form modal */}
      {editingProfile && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#0a0a14]/95 backdrop-blur-xl border border-white/15 rounded-2xl p-6 space-y-4 animate-scale-up">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2 font-display">
              <Edit size={14} className="text-purple-400" />
              Configure Profile Settings
            </h3>
            
            <form onSubmit={saveProfile} className="space-y-4">
              {err && (
                <div className="p-3 text-[11px] text-red-400 bg-red-400/5 border border-red-400/10 rounded-xl">
                  {err}
                </div>
              )}
              {success && (
                <div className="p-3 text-[11px] text-emerald-400 bg-emerald-400/5 border border-emerald-400/10 rounded-xl flex items-center gap-1.5">
                  <CheckCircle size={12} />
                  Profile updated successfully!
                </div>
              )}

              <div>
                <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1">Nickname Username *</label>
                <input 
                  type="text" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. alex_dev"
                  className="w-full h-9 bg-white/5 border border-white/10 rounded-xl px-4 text-xs text-white focus:outline-none focus:border-purple-500 focus:bg-[#07080b] transition"
                  maxLength={15}
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1">Avatar image link url</label>
                <input 
                  type="url" 
                  value={avatar}
                  onChange={(e) => setAvatar(e.target.value)}
                  placeholder="Paste direct HTTPS photo url link..."
                  className="w-full h-9 bg-white/5 border border-white/10 rounded-xl px-4 text-xs text-white focus:outline-none focus:border-purple-500 focus:bg-[#07080b] transition"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1">Bio Description</label>
                <textarea 
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Write a short summary about your project stack..."
                  className="w-full h-24 bg-white/5 border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-purple-500 focus:bg-[#07080b] transition custom-scrollbar"
                  maxLength={160}
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-white/5">
                <button 
                  type="button" 
                  onClick={() => setEditingProfile(false)}
                  className="px-4 py-1.5 bg-white/5 rounded-xl text-xs text-gray-400' hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-5 py-1.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-purple-500/20 cursor-pointer"
                >
                  Save Settings
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Members Directory leaderboard grids */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
          <Users size={14} className="text-cyan-400" />
          Community Board & Contributors Directory
        </h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {leaders.map((member, i) => (
            <div 
              key={member.id}
              className="p-4 rounded-xl glass flex gap-3.5 items-start relative overflow-hidden hover:border-purple-500/25 duration-300 transition"
            >
              {/* Leader position badge */}
              <div className="absolute right-3.5 top-3.5 bg-white/5 text-[9px] font-mono tracking-wider font-semibold text-gray-500 px-1.5 py-0.5 rounded border border-white/5">
                #{i + 1}
              </div>

              <img 
                src={member.avatar} 
                alt={member.username} 
                className="w-11 h-11 rounded-lg object-cover border border-white/10 shrink-0 animate-fade-in"
              />

              <div className="flex-1 min-w-0 pr-6 space-y-1">
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-white text-xs truncate">@{member.username}</span>
                  {member.role === 'ADMIN' && (
                    <span className="px-1 text-[8px] font-mono bg-red-500/10 text-red-400 border border-red-500/10 rounded">ADMIN</span>
                  )}
                  {member.role === 'MOD' && (
                    <span className="px-1 text-[8px] font-mono bg-purple-500/10 text-purple-400 border border-purple-500/10 rounded">MOD</span>
                  )}
                </div>
                
                <p className="text-[11px] text-gray-400 min-h-[32px] line-clamp-2 leading-relaxed text-left select-none">
                  {member.bio || 'No status bio provided'}
                </p>

                <div className="flex gap-1.5 items-center pt-1 flex-wrap">
                  <span className="text-[9px] font-mono text-amber-500 uppercase font-semibold flex items-center gap-0.5 mr-1.5 shrink-0">
                    <Award size={10} />
                    Rep: {member.reputation}
                  </span>
                  
                  {member.badges.slice(0, 2).map((b, idx) => (
                    <span key={idx} className="text-[8px] font-medium bg-white/5 px-1 py-0.2 rounded border border-white/5 truncate max-w-[80px] text-purple-300">
                      {b}
                    </span>
                  ))}
                </div>
              </div>

            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
