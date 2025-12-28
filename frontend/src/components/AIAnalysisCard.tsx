import { motion } from 'framer-motion';
import { fadeUp } from '../animations/motion';

export function AIAnalysisCard({ analysis }) {
  return (
    <motion.div
      className="bg-card backdrop-blur border border-border rounded-xl p-6 shadow-soft"
      variants={fadeUp}
      initial="hidden"
      animate="visible"
    >
      <h3 className="text-primary font-semibold mb-4">
        AI Incident Analysis
      </h3>

      <div className="space-y-4 text-sm">
        <p><b>Root Cause:</b> {analysis.rootCause}</p>
        <p><b>Impact:</b> {analysis.impact}</p>

        <div>
          <div className="flex justify-between text-xs mb-1">
            <span>Confidence</span>
            <span>{analysis.confidence}%</span>
          </div>
          <div className="h-2 bg-slate-700 rounded">
            <motion.div
              className="h-2 bg-success rounded"
              initial={{ width: 0 }}
              animate={{ width: `${analysis.confidence}%` }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
}