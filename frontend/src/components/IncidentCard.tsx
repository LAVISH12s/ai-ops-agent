import React from 'react';
import { ExclamationTriangleIcon, ClockIcon, ChartBarIcon } from '@heroicons/react/24/outline';

export default function IncidentCard({ incident, onSelect }: { incident: any, onSelect: (id:string)=>void }){
  const severityColors = {
    low: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    medium: 'bg-orange-100 text-orange-800 border-orange-200',
    high: 'bg-red-100 text-red-800 border-red-200',
    critical: 'bg-red-100 text-red-900 border-red-300'
  };

  return (
    <div className="border border-gray-200 rounded-xl p-4 bg-white shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer hover:border-blue-300" onClick={() => onSelect(incident.id)}>
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-2">
            <ExclamationTriangleIcon className="h-5 w-5 text-orange-500" />
            <h3 className="font-semibold text-gray-800 truncate">{incident.root_cause ?? 'Unknown Issue'}</h3>
          </div>
          <div className="flex items-center space-x-4 text-sm text-gray-600">
            <div className="flex items-center space-x-1">
              <ChartBarIcon className="h-4 w-4" />
              <span>Severity:</span>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${severityColors[incident.severity] || severityColors.medium}`}>
                {incident.severity}
              </span>
            </div>
            <div className="flex items-center space-x-1">
              <span>Confidence:</span>
              <span className="font-medium text-blue-600">{((incident.confidence || 0) * 100).toFixed(0)}%</span>
            </div>
          </div>
        </div>
        <button 
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 shadow-sm hover:shadow-md transform hover:-translate-y-0.5"
          onClick={(e) => { e.stopPropagation(); onSelect(incident.id); }}
        >
          View Details
        </button>
      </div>
      <div className="flex items-center space-x-1 text-xs text-gray-500">
        <ClockIcon className="h-4 w-4" />
        <span>Created: {new Date(incident.created_at || Date.now()).toLocaleString()}</span>
      </div>
    </div>
  );
}
