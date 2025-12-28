import { useState } from "react";

export default function ActionButtons({ onAction }: { onAction: (a: string) => void }) {
  const [loading, setLoading] = useState(false);

  const handleClick = (action: string) => {
    setLoading(true);
    setTimeout(() => {
      onAction(action);
      setLoading(false);
    }, 1200); // simulate AI execution
  };

  return (
    <div className="flex gap-4 mt-6">
      <button
        onClick={() => handleClick("Approved")}
        className="px-4 py-2 rounded bg-green-600 hover:bg-green-700 transition"
      >
        ✅ Approve Fix
      </button>

      <button
        onClick={() => handleClick("Rejected")}
        className="px-4 py-2 rounded bg-red-600 hover:bg-red-700 transition"
      >
        ❌ Reject
      </button>

      <button
        onClick={() => handleClick("In Progress")}
        className="px-4 py-2 rounded bg-indigo-600 hover:bg-indigo-700 transition"
        disabled={loading}
      >
        {loading ? "Running..." : "▶ Simulate Action"}
      </button>
    </div>
  );
}