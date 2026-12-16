export default function AdminLoading() {
  return (
    <div className="animate-pulse">
      <div className="mb-6">
        <div className="h-2.5 w-24 rounded-full bg-white/[0.06]" />
        <div className="mt-3 h-7 w-40 rounded-lg bg-white/[0.08]" />
        <div className="mt-2 h-3 w-72 max-w-full rounded-full bg-white/[0.05]" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-36 rounded-2xl border border-white/[0.06] bg-white/[0.02]"
          />
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.35fr_1fr]">
        <div className="h-72 rounded-2xl border border-white/[0.06] bg-white/[0.02]" />
        <div className="h-72 rounded-2xl border border-white/[0.06] bg-white/[0.02]" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.35fr_1fr]">
        <div className="h-64 rounded-2xl border border-white/[0.06] bg-white/[0.02]" />
        <div className="h-64 rounded-2xl border border-white/[0.06] bg-white/[0.02]" />
      </div>
    </div>
  );
}
