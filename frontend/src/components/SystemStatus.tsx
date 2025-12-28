import React from 'react';

export default function SystemStatus({ health }: { health: any }){
  return (
    <div className="px-3 py-2 rounded text-sm">
      <span className={`${health.ok ? 'text-green-600' : 'text-red-600'} font-semibold`}>{health.ok ? 'Healthy' : 'Degraded'}</span>
    </div>
  );
}
