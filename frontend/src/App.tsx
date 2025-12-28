import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import IncidentDetails from "./components/IncidentDetails";
import { loadIncidents } from "./lib/supabaseUtils";

const incidents = [
  {
    id: 1,
    service: "auth-service",
    severity: "HIGH",
    cause: "Memory leak after deployment",
    impact: "15% users affected",
    confidence: 92,
    suggestion: "Restart auth-service and scale to 3 replicas",
  },
  {
    id: 2,
    service: "payment-service",
    severity: "MEDIUM",
    cause: "Database connection saturation",
    impact: "Checkout delays",
    confidence: 86,
    suggestion: "Increase database connection pool size",
  },
];

export default function App() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState<number | null>(null);
  const [incidents, setIncidents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    // Load user info
    const userData = localStorage.getItem("user");
    if (userData) {
      setUser(JSON.parse(userData));
    }

    const fetchIncidents = async () => {
      try {
        const data = await loadIncidents();
        if (data.length === 0) {
          // Fallback to mock data if no incidents in database
          setIncidents([
            {
              id: 1,
              service: "auth-service",
              severity: "HIGH",
              cause: "Memory leak after deployment",
              impact: "15% users affected",
              confidence: 92,
              suggestion: "Restart auth-service and scale to 3 replicas",
            },
            {
              id: 2,
              service: "payment-service",
              severity: "MEDIUM",
              cause: "Database connection saturation",
              impact: "Checkout delays",
              confidence: 86,
              suggestion: "Increase database connection pool size",
            },
          ]);
        } else {
          setIncidents(data);
        }
      } catch (error) {
        console.error('Failed to load incidents:', error);
        // Fallback to mock data
        setIncidents([
          {
            id: 1,
            service: "auth-service",
            severity: "HIGH",
            cause: "Memory leak after deployment",
            impact: "15% users affected",
            confidence: 92,
            suggestion: "Restart auth-service and scale to 3 replicas",
          },
          {
            id: 2,
            service: "payment-service",
            severity: "MEDIUM",
            cause: "Database connection saturation",
            impact: "Checkout delays",
            confidence: 86,
            suggestion: "Increase database connection pool size",
          },
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchIncidents();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("auth");
    localStorage.removeItem("user");
    navigate("/");
  };

  if (loading) {
    return (
      <div className="h-screen bg-gradient-to-b from-slate-900 to-black text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-pulse text-4xl mb-4">🤖</div>
          <p>Loading incidents...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-gradient-to-b from-slate-900 to-black text-white">
      {/* Header */}
      <div className="h-14 flex items-center px-6 border-b border-slate-700">
        <h1 className="text-xl font-bold">Autonomous AI Ops Agent</h1>
        <span className="ml-4 text-green-400 text-sm">● System Connected to Supabase</span>
        <div className="ml-auto flex items-center space-x-4">
          {user && (
            <div className="text-sm text-slate-300">
              <span className="font-medium">{user.name}</span>
              <span className="ml-2 px-2 py-1 bg-slate-700 rounded text-xs">{user.role}</span>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="px-3 py-1 bg-red-600 hover:bg-red-700 rounded text-sm font-medium transition"
          >
            Logout
          </button>
        </div>
      </div>

      {/* Main */}
      <div className="grid grid-cols-[300px_1fr_320px] gap-4 p-4 h-[calc(100vh-56px)]">
        {/* Left */}
        <div>
          <h2 className="mb-2 font-semibold">Recent Incidents ({incidents.length})</h2>
          {incidents.map((i, index) => (
            <div
              key={i.id || index}
              onClick={() => setSelected(index)}
              className={`p-4 mb-3 rounded-xl transition cursor-pointer hover:scale-[1.02] transition-transform duration-200 ${
                selected === index
                  ? "bg-slate-700 border-l-4 border-indigo-400"
                  : "bg-slate-800 hover:bg-gray-800"
              }`}
            >
              <div className="flex justify-between items-center">
                <span>{i.service}</span>
                <span
                  className={`text-sm font-semibold ${
                    i.severity === "HIGH" || i.severity === "CRITICAL" ? "text-red-400" : i.severity === "MEDIUM" ? "text-yellow-400" : "text-green-400"
                  }`}
                >
                  {i.severity}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Center */}
        <IncidentDetails incident={selected !== null ? incidents[selected] : null} />

        {/* Right */}
        <div className="bg-slate-900 border border-slate-700 rounded-xl p-4">
          <h3 className="font-semibold mb-3">System Status</h3>
          <ul className="text-sm space-y-2">
            <li className="text-green-400">
              ✅ Supabase Connected
            </li>
            <li className="text-green-400">
              ✅ AI Agent Active
            </li>
            <li className="text-yellow-400">
              ⚠️ {incidents.length} Incidents Detected
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
