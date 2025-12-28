export default function DashboardLayout({ left, center, right }) {
  return (
    <div className="h-[calc(100vh-56px)] grid grid-cols-[320px_1fr_360px] gap-4 p-4">
      <div>{left}</div>
      <div>{center}</div>
      <div>{right}</div>
    </div>
  );
}