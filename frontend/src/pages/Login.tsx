import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();

    // Simple validation - accept any non-empty credentials for demo
    if (username.trim() && password.trim()) {
      localStorage.setItem("auth", "true");
      localStorage.setItem("user", JSON.stringify({ name: username, role: "Admin" }));
      navigate("/dashboard");
    } else {
      alert("Please enter both username and password.");
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 md:grid-cols-2 bg-slate-900 text-white">

      {/* Left Panel - Branding */}
      <div className="hidden md:flex flex-col justify-center items-center p-12 bg-gradient-to-br from-slate-800 to-slate-900">
        <div className="text-center max-w-md">
          <div className="text-6xl mb-6">🤖</div>
          <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            Autonomous AI Ops Agent
          </h1>
          <p className="text-slate-300 text-lg leading-relaxed">
            AI-powered monitoring, incident analysis, and self-healing infrastructure operations.
          </p>
          <div className="mt-8 text-sm text-slate-400">
            <p>🔍 Real-time incident detection</p>
            <p>🧠 AI-driven root cause analysis</p>
            <p>⚡ Automated remediation actions</p>
          </div>
        </div>
      </div>

      {/* Right Panel - Login Form */}
      <div className="flex justify-center items-center p-8">
        <div className="bg-slate-800 p-8 rounded-xl shadow-2xl w-full max-w-md border border-slate-700">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-semibold mb-2">Welcome Back</h2>
            <p className="text-slate-400">Sign in to your account</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-slate-700 border border-slate-600 rounded-lg px-4 py-3 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                placeholder="Enter your username"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-700 border border-slate-600 rounded-lg px-4 py-3 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                placeholder="Enter your password"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 py-3 rounded-lg font-semibold transition-all duration-200 transform hover:scale-[1.02] shadow-lg"
            >
              Sign In
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-slate-400 text-sm">
              Don't have an account?{" "}
              <button
                onClick={() => navigate("/signup")}
                className="text-blue-400 hover:text-blue-300 font-medium transition"
              >
                Create one
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}