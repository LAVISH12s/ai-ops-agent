export default function SkeletonIncident() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="h-6 w-1/3 bg-gray-700 rounded" />
      <div className="h-4 w-full bg-gray-700 rounded" />
      <div className="h-4 w-5/6 bg-gray-700 rounded" />
      <div className="h-4 w-2/3 bg-gray-700 rounded" />

      <div className="mt-6 h-10 w-40 bg-gray-700 rounded" />
    </div>
  );
}