import { useState, useEffect } from 'react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  BarChart, 
  Bar, 
  Cell, 
  PieChart, 
  Pie 
} from 'recharts';
import { 
  Users, 
  MessageSquare, 
  Hash, 
  TrendingUp, 
  Award, 
  Sparkles,
  Zap,
  Activity
} from 'lucide-react';

interface DashboardStatsProps {
  metrics: any;
  loading: boolean;
}

export default function DashboardStats({ metrics, loading }: DashboardStatsProps) {
  const [hoveredCard, setHoveredCard] = useState<number | null>(null);

  if (loading || !metrics) {
    return (
      <div className="flex items-center justify-center py-20 bg-transparent">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-mono text-gray-500">Compiling interactive telemetry...</p>
        </div>
      </div>
    );
  }

  const { counters, growthTimeline, weeklyActivity, topicPopularity } = metrics;

  const cardsData = [
    {
      title: 'Total Threads',
      value: counters.totalDiscussions,
      desc: '+12% from last week',
      icon: MessageSquare,
      gradient: 'from-[#a855f7]/20 to-[#db2777]/10',
      line: 'border-[#a855f7]/30',
      iconColor: 'text-[#d8b4fe]'
    },
    {
      title: 'Active Members',
      value: counters.activeUsers,
      desc: '100% online in dev session',
      icon: Users,
      gradient: 'from-[#06b6d4]/20 to-[#0891b2]/10',
      line: 'border-[#06b6d4]/30',
      iconColor: 'text-[#22d3ee]'
    },
    {
      title: 'Messages Transmitted',
      value: counters.messagesToday,
      desc: 'Live Socket logs streaming',
      icon: Hash,
      gradient: 'from-[#ec4899]/20 to-[#805ad5]/10',
      line: 'border-[#ec4899]/30',
      iconColor: 'text-[#fbcfe8]'
    },
    {
      title: 'Community Reputation Pool',
      value: counters.reputationPool,
      desc: 'Total score points assigned',
      icon: Award,
      gradient: 'from-[#eab308]/20 to-[#ca8a04]/10',
      line: 'border-[#eab308]/30',
      iconColor: 'text-[#facc15]'
    }
  ];

  // Dummy heatmaps representation
  const heatNodes = [
    { hour: '0h', weight: 12 }, { hour: '2h', weight: 4 }, { hour: '4h', weight: 2 }, { hour: '6h', weight: 8 }, 
    { hour: '8h', weight: 42 }, { hour: '10h', weight: 78 }, { hour: '12h', weight: 95 }, { hour: '14h', weight: 62 }, 
    { hour: '16h', weight: 81 }, { hour: '18h', weight: 104 }, { hour: '20h', weight: 90 }, { hour: '22h', weight: 35 }
  ];

  return (
    <div className="space-y-6">
      
      {/* Dynamic Count cards grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cardsData.map((c, idx) => {
          const Icon = c.icon;
          const isHovered = hoveredCard === idx;
          return (
            <div
              key={idx}
              onMouseEnter={() => setHoveredCard(idx)}
              onMouseLeave={() => setHoveredCard(null)}
              className={`p-5 rounded-2xl glass transition-all duration-300 relative overflow-hidden group ${
                isHovered ? 'border-purple-500/30 shadow-xl' : ''
              }`}
            >
              {/* Card Ambient Highlight */}
              <div className={`absolute -right-16 -top-16 w-32 h-32 rounded-full bg-gradient-to-br ${c.gradient} blur-2xl group-hover:scale-150 transition-transform duration-500`} />
              
              <div className="flex items-center justify-between relative z-10">
                <span className="text-xs font-mono font-medium text-gray-400 uppercase tracking-wider">{c.title}</span>
                <div className={`w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center ${c.iconColor} border border-white/5`}>
                  <Icon size={14} />
                </div>
              </div>

              <div className="mt-4 relative z-10">
                <span className="text-2xl font-display font-bold text-white tracking-tight">{c.value}</span>
                <p className="text-[10px] text-gray-400 mt-1 flex items-center gap-1 font-mono">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block animate-pulse" />
                  {c.desc}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Charts Deck */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Growth Curves (Area Chart) */}
        <div className="lg:col-span-2 p-5 rounded-2xl glass space-y-4 flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-white/5 pb-3">
            <div>
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <Activity size={14} className="text-purple-400" />
                Discussion Velocity & Traffic
              </h3>
              <p className="text-[10px] text-gray-400">Live indexed discussions, posts activity, and connections</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1 text-[9px] font-mono text-purple-400">
                <span className="w-2 h-2 rounded-full bg-purple-500 inline-block animate-pulse" />
                Threads
              </span>
              <span className="flex items-center gap-1 text-[9px] font-mono text-cyan-400">
                <span className="w-2 h-2 rounded-full bg-cyan-500 inline-block animate-pulse" />
                Telemetry Sockets
              </span>
            </div>
          </div>
          
          <div className="h-60 w-full mb-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={growthTimeline} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorDisc" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#a855f7" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#a855f7" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorSock" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" stroke="#6b7280" fontSize={10} tickLine={false} />
                <YAxis stroke="#6b7280" fontSize={10} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f0f19', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                  labelStyle={{ color: '#9ca3af', fontSize: '10px', fontFamily: 'monospace' }}
                  itemStyle={{ fontSize: '11px', color: '#fff' }}
                />
                <Area type="monotone" dataKey="Discussions" stroke="#a855f7" strokeWidth={2} fillOpacity={1} fill="url(#colorDisc)" />
                <Area type="monotone" dataKey="SocketsConnected" stroke="#06b6d4" strokeWidth={2} fillOpacity={1} fill="url(#colorSock)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Categories Popularity (Pie Chart) */}
        <div className="p-5 rounded-2xl glass space-y-4 flex flex-col justify-between">
          <div className="border-b border-white/5 pb-3">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Zap size={14} className="text-pink-400" />
              Category Breakdown
            </h3>
            <p className="text-[10px] text-gray-400">Distribution of public forum threads</p>
          </div>

          <div className="h-44 w-full flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={topicPopularity}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {topicPopularity.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f0f19', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px' }}
                  itemStyle={{ fontSize: '11px', color: '#fff' }}
                />
              </PieChart>
            </ResponsiveContainer>
            {/* Center Label */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-[9px] font-mono text-gray-400 uppercase">Primary</span>
              <span className="text-xs font-display font-bold text-purple-400">Dev & Design</span>
            </div>
          </div>

          <div className="space-y-1.5 text-xs">
            {topicPopularity.map((item: any, i: number) => (
              <div key={i} className="flex items-center justify-between text-gray-400 hover:text-white transition">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded" style={{ backgroundColor: item.color }} />
                  <span className="text-[11px] font-medium">{item.name}</span>
                </div>
                <span className="font-mono text-[10px] bg-white/5 px-1.5 py-0.5 rounded border border-white/5">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Hourly Heatmap & Weekly Activity Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Weekly Activities (Bar Chart) */}
        <div className="p-5 rounded-2xl glass space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <TrendingUp size={14} className="text-emerald-400" />
              Weekly Interactions Throughput
            </h3>
            <p className="text-[10px] text-gray-400">Aggregated text comments and clicks actions</p>
          </div>

          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyActivity}>
                <XAxis dataKey="name" stroke="#6b7280" fontSize={9} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f0f19', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                  itemStyle={{ fontSize: '11px', color: '#fff' }}
                />
                <Bar dataKey="Interactions" fill="#a855f7" radius={[4, 4, 0, 0]}>
                  {weeklyActivity.map((entry: any, idx: number) => (
                    <Cell key={idx} fill={idx % 2 === 0 ? '#a855f7' : '#06b6d4'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Community Activity Hourly Heatmap */}
        <div className="p-5 rounded-2xl glass space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Sparkles size={14} className="text-[#a855f7]" />
              Live Active Pulse Heatmap
            </h3>
            <p className="text-[10px] text-gray-400">Hourly density of concurrent Socket.IO packets</p>
          </div>

          <div className="grid grid-cols-6 sm:grid-cols-12 gap-2 pt-2">
            {heatNodes.map((node, i) => {
              // Color scale
              let bg = 'bg-white/5';
              let text = 'text-gray-500';
              if (node.weight > 90) { bg = 'bg-purple-600/60 border border-purple-500/50'; text = 'text-purple-200'; }
              else if (node.weight > 60) { bg = 'bg-purple-500/30 border border-purple-500/40'; text = 'text-purple-300'; }
              else if (node.weight > 30) { bg = 'bg-cyan-600/30 border border-cyan-500/30'; text = 'text-cyan-200'; }
              else if (node.weight > 5) { bg = 'bg-cyan-500/10 border border-cyan-500/20'; text = 'text-cyan-300'; }
              return (
                <div 
                  key={i} 
                  className={`flex flex-col items-center justify-center p-2 rounded-lg ${bg} transition duration-300 hover:scale-105`}
                  title={`${node.weight} messages transmitted`}
                >
                  <span className="text-[9px] font-mono text-gray-400">{node.hour}</span>
                  <span className={`text-[10px] font-bold font-mono ${text}`}>{node.weight}</span>
                </div>
              );
            })}
          </div>

          <div className="flex items-center gap-3 text-[9px] font-mono text-gray-500 pt-3 border-t border-white/5 justify-end">
            <span>Low Pulse</span>
            <span className="w-2.5 h-2.5 rounded bg-white/5 inline-block" />
            <span className="w-2.5 h-2.5 rounded bg-cyan-600/30 inline-block" />
            <span className="w-2.5 h-2.5 rounded bg-purple-500/30 inline-block" />
            <span className="w-2.5 h-2.5 rounded bg-purple-600/60 inline-block" />
            <span>High Peak</span>
          </div>

        </div>

      </div>

    </div>
  );
}
