export default function SkeletonAIAnalysis() {
  return (
    <div className="bg-card backdrop-blur border border-border rounded-xl p-6 animate-pulse">
      <div className="h-4 w-48 bg-slate-700 rounded mb-6" />

      <div className="space-y-4">
        <div className="h-3 w-full bg-slate-700 rounded" />
        <div className="h-3 w-5/6 bg-slate-700 rounded" />

        <div className="h-3 w-full bg-slate-700 rounded" />
        <div className="h-3 w-4/6 bg-slate-700 rounded" />

        <div className="mt-6">
          <div className="h-2 w-full bg-slate-700 rounded" />
        </div>
      </div>
    </div>
  );
}