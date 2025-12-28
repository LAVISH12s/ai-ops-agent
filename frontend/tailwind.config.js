/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bgColor: "#0b1220",
        panel: "#111827",
        card: "#0f172a",
        border: "#1f2937",
        primary: "#6366f1",
        danger: "#ef4444",
        warning: "#f59e0b",
        success: "#22c55e",
        muted: "#94a3b8",
      },
      boxShadow: {
        soft: "0 10px 30px rgba(0,0,0,0.35)",
      },
    },
  },
  plugins: [],
};
