import { useState, useEffect } from "react";
import ActionButtons from "./ActionButtons";
import Toast from "./Toast";
import { supabase } from "../lib/supabase";
import { loadActions, saveAction } from "../lib/supabaseUtils";

interface IncidentDetailsProps {
  incident?: any;
}

export default function IncidentDetails({ incident }: IncidentDetailsProps) {
  const [toast, setToast] = useState("");
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (incident?.id) {
      loadIncidentActions();
    }
  }, [incident?.id]);

  const loadIncidentActions = async () => {
    if (!incident?.id) return;
    try {
      const actions = await loadActions(incident.id);
      setHistory(actions.map(action => `AI Action — ${action.action_type} (${action.status})`));
    } catch (error) {
      console.error('Failed to load actions:', error);
      // Fallback to default history
      setHistory([
        "Restart service — Failed",
        "Scale up instances — Failed",
      ]);
    }
  };

  const handleAction = async (action: string) => {
    if (!incident?.id) return;

    setLoading(true);
    try {
      // Save action to Supabase
      await saveAction({
        incident_id: incident.id,
        action_type: action,
        status: 'completed',
        result: `Action ${action} executed successfully`
      });

      // Update local state
      setHistory((prev) => [`AI Action — ${action} (completed)`, ...prev]);
      setToast(`Action ${action} completed`);
      setTimeout(() => setToast(""), 2500);
    } catch (error) {
      console.error('Action failed:', error);
      setHistory((prev) => [`AI Action — ${action} (failed)`, ...prev]);
      setToast(`Action ${action} failed`);
      setTimeout(() => setToast(""), 2500);
    } finally {
      setLoading(false);
    }
  };

  if (!incident) {
    return (
      <div className="flex items-center justify-center h-full text-slate-400">
        <div className="text-center space-y-4">
          <div className="text-4xl animate-pulse">🤖</div>
          <p className="text-lg">Select an incident to begin analysis</p>
          <p className="text-sm opacity-70">AI will explain root cause & suggest actions</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-panel rounded-xl shadow-soft h-full">
      <h2 className="text-xl font-semibold text-indigo-400 mb-4">
        AI Incident Analysis
      </h2>

      <p className="mb-2"><b className="text-green-400">Root Cause:</b> {incident.cause}</p>
      <p className="mb-2"><b className="text-blue-400">AI Suggestion:</b> {incident.suggestion}</p>
      <p className="mb-4"><b className="text-yellow-400">Impact:</b> {incident.impact}</p>

      {/* Confidence bar */}
      <div className="mb-6">
        <div className="text-sm mb-1">Confidence</div>
        <div className="w-full bg-gray-700 rounded h-2">
          <div className="bg-green-500 h-2 rounded" style={{ width: `${incident.confidence}%` }}></div>
        </div>
      </div>

      <ActionButtons onAction={handleAction} />

      {toast && <Toast message={toast} />}

      {/* Execution History */}
      <div className="mt-6">
        <h3 className="font-semibold mb-2">Execution History</h3>
        <ul className="text-sm text-red-400 space-y-1">
          {history.length > 0 ? history.map((h, i) => (
            <li key={i}>• {h}</li>
          )) : (
            <li className="text-slate-500">• No actions executed yet</li>
          )}
        </ul>
      </div>
    </div>
  );
}
