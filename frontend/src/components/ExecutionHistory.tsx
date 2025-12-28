import { motion } from 'framer-motion';

export function ExecutionHistory({ rows }) {
  return (
    <div className="bg-card backdrop-blur border border-border rounded-xl p-5 shadow-soft">
      <h3 className="font-semibold mb-3">Execution History</h3>
      <table className="w-full text-sm">
        <thead className="text-muted text-xs">
          <tr>
            <th>ID</th>
            <th>Action</th>
            <th>Status</th>
            <th>Error</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, index) => (
            <tr key={index} className="border-t border-border">
              <td>{r.id}</td>
              <td>{r.action}</td>
              <td className="text-danger">
                <motion.span
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                >
                  Failed
                </motion.span>
              </td>
              <td className="text-xs">{r.error}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}