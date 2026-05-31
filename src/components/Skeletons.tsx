export function ForumSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      {[1, 2, 3].map((n) => (
        <div key={n} className="p-5 rounded-2xl bg-[#11131a]/40 border border-white/5 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded bg-white/5" />
            <div className="space-y-1.5 flex-1">
              <div className="h-3 w-28 bg-white/10 rounded" />
              <div className="h-2 w-16 bg-white/5 rounded" />
            </div>
            <div className="h-4 w-12 bg-white/5 rounded-full" />
          </div>
          <div className="space-y-2 py-1">
            <div className="h-4 w-3/4 bg-white/10 rounded" />
            <div className="h-3 w-full bg-white/5 rounded" />
            <div className="h-3 w-2/3 bg-white/5 rounded" />
          </div>
          <div className="flex gap-4 pt-1">
            <div className="h-5 w-12 bg-white/10 rounded-full" />
            <div className="h-5 w-16 bg-white/5 rounded-full" />
            <div className="h-5 w-20 bg-white/5 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="p-5 rounded-2xl bg-[#11131a]/40 border border-white/5 space-y-2">
            <div className="h-2 w-12 bg-white/5 rounded" />
            <div className="h-6 w-20 bg-white/10 rounded" />
            <div className="h-2 w-2/3 bg-white/5 rounded" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 p-5 rounded-2xl bg-[#11131a]/40 border border-white/5 h-72 flex items-end justify-between gap-4">
          {[40, 60, 30, 80, 50, 90, 70].map((h, i) => (
            <div key={i} className="bg-white/5 rounded-t-lg w-full" style={{ height: `${h}%` }} />
          ))}
        </div>
        <div className="p-5 rounded-2xl bg-[#11131a]/40 border border-white/5 h-72 space-y-4">
          <div className="h-3 w-24 bg-white/10 rounded" />
          <div className="w-32 h-32 rounded-full border-4 border-dashed border-white/5 mx-auto flex items-center justify-center" />
          <div className="space-y-1.5 pt-2">
            <div className="h-2 bg-white/5 rounded w-full" />
            <div className="h-2 bg-white/5 rounded w-2/3" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function ChatSkeleton() {
  return (
    <div className="flex h-[calc(100vh-140px)] animate-pulse border border-white/5 rounded-2xl overflow-hidden bg-[#11131a]/20">
      <div className="w-56 border-r border-white/5 p-4 space-y-3 shrink-0 hidden md:block bg-[#0a0b0e]/30">
        <div className="h-3 w-16 bg-white/10 rounded mb-4" />
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="h-7 bg-white/5 rounded-lg w-full" />
        ))}
      </div>
      <div className="flex-1 p-5 flex flex-col justify-between">
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-white/10" />
              <div className="space-y-1.5 flex-1">
                <div className="h-3 w-24 bg-white/10 rounded" />
                <div className="h-2 w-2/3 bg-white/5 rounded" />
              </div>
            </div>
          ))}
        </div>
        <div className="h-10 bg-white/5 rounded-xl w-full" />
      </div>
    </div>
  );
}
