import { motion } from 'framer-motion';
import { notifyApprove, notifyReject } from '../utils/toast';

export function ActionPanel({ action }) {
  return (
    <div className="bg-card backdrop-blur border border-border rounded-xl p-5 shadow-soft">
      <h3 className="font-semibold mb-3">Suggested Actions</h3>

      <p className="text-sm mb-4">
        {action.description}
      </p>

      <motion.button
        className="w-full bg-danger hover:bg-red-700 py-2 rounded-lg mb-2"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.97 }}
        onClick={notifyApprove}
      >
        Approve Rollback
      </motion.button>

      <motion.button
        className="w-full border border-border py-2 rounded-lg"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.97 }}
        onClick={notifyReject}
      >
        Reject
      </motion.button>

      <p className="text-xs text-muted mt-3">
        Confidence: {action.confidence}% <br />
        Requires Admin Approval
      </p>
    </div>
  );
}