import { useState } from 'react';
import { 
  ShieldAlert, 
  Check, 
  Trash, 
  Compass, 
  ThumbsUp, 
  Clock, 
  Info,
  CheckCircle,
  XCircle,
  HelpCircle
} from 'lucide-react';
import { ModReport, User } from '../types';

interface ModerationHubProps {
  reports: ModReport[];
  user: User | null;
  onResolveReport: (reportId: string, status: 'APPROVED' | 'DISMISSED') => void;
}

export default function ModerationHub({
  reports,
  user,
  onResolveReport
}: ModerationHubProps) {

  const [activeFilter, setActiveFilter] = useState<'PENDING' | 'RESOLVED' | 'ALL'>('PENDING');

  if (!user || (user.role !== 'ADMIN' && user.role !== 'MOD')) {
    return (
      <div className="p-10 text-center space-y-3 glass max-w-md mx-auto relative overflow-hidden">
        <ShieldAlert size={36} className="text-pink-500 mx-auto" />
        <h3 className="font-display font-semibold text-white">Access Violation Alert</h3>
        <p className="text-xs text-gray-400 font-mono">
          This system dashboard contains restricted access files. Only moderators and administrators possess access clearances.
        </p>
      </div>
    );
  }

  // Filter lists based on chosen category status
  const filteredReports = reports.filter(r => {
    if (activeFilter === 'PENDING') return r.status === 'PENDING';
    if (activeFilter === 'RESOLVED') return r.status !== 'PENDING';
    return true;
  });

  return (
    <div className="space-y-6">
      
      {/* Upper info banners */}
      <div className="p-4 rounded-xl bg-orange-500/10 border border-orange-500/20 flex gap-3 text-xs leading-relaxed text-orange-200">
        <Info size={16} className="text-orange-400 shrink-0 mt-0.5" />
        <p>
          <strong>Security Clearance: Level 2 Admin System.</strong> You are viewing community reported messages and thread headings. Approving a report flag targets violation deletion and rep reduction workflows. Dismissing flags clears items back to healthy status log.
        </p>
      </div>

      {/* Navigation Filter Header line */}
      <div className="flex justify-between items-center border-b border-white/5 pb-3">
        <div className="flex gap-2 bg-white/5 p-1 border border-white/5 rounded-xl">
          {(['PENDING', 'RESOLVED', 'ALL'] as const).map(flt => (
            <button
              key={flt}
              onClick={() => setActiveFilter(flt)}
              className={`px-3 py-1 rounded-lg text-[10px] font-mono tracking-wider font-bold transition cursor-pointer ${
                activeFilter === flt ? 'bg-purple-600 text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              {flt}
            </button>
          ))}
        </div>
        
        <span className="text-[10px] font-mono text-gray-500 uppercase font-semibold">
          Total Logs Checked: {reports.length}
        </span>
      </div>

      {/* Main Moderations lists */}
      {filteredReports.length === 0 ? (
        <div className="p-12 border border-white/5 border-dashed rounded-2xl bg-[#0e1017]/50 text-center text-xs text-gray-500 space-y-1">
          <CheckCircle size={20} className="text-emerald-500 mx-auto mb-2" />
          <p className="font-semibold text-white">Moderation Queue is Clean!</p>
          <p className="text-[10px] text-gray-500">There are no flagged items requiring action in this view.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredReports.map((r) => {
            const isResolved = r.status !== 'PENDING';
            return (
              <div 
                key={r.id}
                className="p-5 rounded-2xl glass hover:border-purple-500/10 duration-200 flex gap-4 items-start"
              >
                <div className={`p-2.5 rounded-lg shrink-0 border ${
                  r.status === 'APPROVED' ? 'bg-red-500/10 border-red-500/20 text-red-400' :
                  r.status === 'DISMISSED' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' :
                  'bg-purple-500/10 border-purple-500/20 text-purple-400'
                }`}>
                  <ShieldAlert size={16} />
                </div>

                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-2.5 text-xs text-gray-500">
                    <span className="font-mono text-[9px] uppercase font-bold tracking-wider px-1.5 bg-white/5 border border-white/5 rounded text-gray-400">
                      FLAG TYPE: {r.type}
                    </span>
                    <span>•</span>
                    <span className="font-semibold text-gray-300">Reported by @{r.reporter.username}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1 font-mono"><Clock size={11} /> {new Date(r.createdAt).toLocaleDateString()}</span>
                  </div>

                  <div className="p-3 bg-[#08080f] border border-white/5 rounded-xl space-y-1">
                    <span className="text-[9px] font-mono text-gray-600 block uppercase">Snippet Body:</span>
                    <p className="text-xs text-gray-400 italic">
                      "{r.contentSnippet}"
                    </p>
                  </div>

                  <p className="text-xs text-gray-300 leading-relaxed text-left">
                    <strong className="text-gray-400">Violation Reason stated:</strong> {r.reason}
                  </p>

                  {/* Resolution decisions action buttons */}
                  {!isResolved ? (
                    <div className="flex gap-2.5 pt-2.5 font-mono">
                      <button
                        onClick={() => onResolveReport(r.id, 'APPROVED')}
                        className="px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white rounded-lg text-[10px] font-bold transition cursor-pointer flex items-center gap-1.5"
                      >
                        <Trash size={12} />
                        <span>Delete Content</span>
                      </button>
                      <button
                        onClick={() => onResolveReport(r.id, 'DISMISSED')}
                        className="px-3 py-1.5 bg-purple-600/20 hover:bg-purple-600 border border-purple-500/25 text-purple-300 hover:text-white rounded-lg text-[10px] font-bold transition cursor-pointer flex items-center gap-1.5"
                      >
                        <Check size={12} />
                        <span>Dismiss report</span>
                      </button>
                    </div>
                  ) : (
                    <div className="pt-2 flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest leading-none font-bold">
                      {r.status === 'APPROVED' ? (
                        <span className="text-red-400 flex items-center gap-1">
                          <XCircle size={12} /> ACTION TAKEN: VIOLATION DELETED PERMANENTLY
                        </span>
                      ) : (
                        <span className="text-emerald-400 flex items-center gap-1">
                          <CheckCircle size={12} /> STATUS: CLEARED & DISMISSED BY TEAM
                        </span>
                      )}
                    </div>
                  )}

                </div>

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}
