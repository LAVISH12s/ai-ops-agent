import { motion } from 'framer-motion';
import { fadeUp, stagger } from '../animations/motion';

function IncidentItem({ severity, title, time, onClick }) {
  const color =
    severity === "HIGH"
      ? "danger"
      : severity === "MED"
      ? "warning"
      : "success";

  return (
    <div className="bg-card backdrop-blur border border-border rounded-lg p-3 shadow-soft hover:bg-slate-800 cursor-pointer" onClick={onClick}>
      <div className="flex justify-between">
        <span className={`text-${color} text-xs font-semibold`}>
          {severity}
        </span>
        <span className="text-xs text-muted">{time}</span>
      </div>
      <div className="mt-1 text-sm font-medium">{title}</div>
    </div>
  );
}

export function IncidentList({ incidents, onSelect }) {
  return (
    <div className="space-y-2">
      <h2 className="text-sm font-semibold mb-2">Recent Incidents</h2>
      <motion.div variants={stagger} initial="hidden" animate="visible">
        {incidents.map((i, index) => (
          <motion.div key={i.id || index} variants={fadeUp}>
            <IncidentItem {...i} onClick={() => onSelect(i.id)} />
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}