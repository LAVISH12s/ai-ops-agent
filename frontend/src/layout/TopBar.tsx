import { motion } from 'framer-motion';

export function TopBar() {
  return (
    <header className="h-14 bg-panel border-b border-border flex items-center px-6">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-primary" />
        <h1 className="font-semibold text-lg">
          Autonomous AI Ops Agent
        </h1>
      </div>

      <div className="ml-4 flex items-center gap-2 text-warning text-sm">
        <motion.span
          className="w-2 h-2 rounded-full bg-warning"
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ repeat: Infinity, duration: 1.2 }}
        />
        System Degraded
      </div>

      <div className="ml-auto flex items-center gap-2 text-sm">
        admin
        <img className="w-8 h-8 rounded-full" src="/avatar.png" />
      </div>
    </header>
  );
}