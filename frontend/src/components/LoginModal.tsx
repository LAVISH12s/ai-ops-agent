import { motion } from 'framer-motion';

export function LoginModal({ username, setUsername, password, setPassword, onLogin }) {
  return (
    <motion.div
      className="fixed inset-0 bg-black/60 flex items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="bg-card backdrop-blur w-96 p-6 rounded-xl shadow-soft"
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        transition={{ duration: 0.2 }}
      >
        <h2 className="font-semibold mb-4">Admin Login</h2>

        <input className="input" placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} />
        <input className="input mt-2" type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} />

        <button className="bg-primary w-full py-2 rounded-lg mt-4" onClick={onLogin}>
          Login
        </button>
      </motion.div>
    </motion.div>
  );
}