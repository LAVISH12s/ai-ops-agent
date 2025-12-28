import React from 'react';

export default function ActionLog({ entries }: { entries: any[] }){
  if (!entries || entries.length === 0) return <div className="text-sm text-gray-500">No actions yet</div>;
  return (
    <ul role="list" className="text-sm">
      {entries.map((e:any) => (
        <li key={e.id || e.ts} className="mb-2 border rounded p-2 bg-white">
          <div className="text-xs text-gray-400">{new Date(e.created_at || e.ts || Date.now()).toLocaleString()}</div>
          <div className="mt-1"><strong>Action:</strong> {e.action?.description || e.action?.action?.description || JSON.stringify(e.action)}</div>
          <div className="text-xs text-gray-600 mt-1"><strong>Result:</strong> {JSON.stringify(e.result)}</div>
        </li>
      ))}
    </ul>
  );
}
