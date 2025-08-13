import React from 'react';

const RecentActivityCard = ({ logs }) => {
  const recentLogs = Array.isArray(logs) ? logs.slice(0, 3) : []; // Показати 3 останні дії
  return (
    <div
      className="pane p-5 flex flex-col space-y-3"
    >
      <h3 className="text-lg font-semibold text-onSurface">Остання активність</h3>
      <ul className="list-none p-0 m-0 space-y-2">
        {recentLogs.length > 0 ? (
          recentLogs.map(log => (
            <li key={log.id} className="flex items-start">
              <span className="w-2 h-2 rounded-full mr-3 mt-1.5 bg-primary"></span>
              <div>
                <p className="text-sm text-onSurface">{log.action}</p>
                <p className="text-xs text-onSurfaceVariant">{log.timestamp?.toDate ? new Date(log.timestamp.toDate()).toLocaleString() : ''}</p>
              </div>
            </li>
          ))
        ) : (
          <p className="text-sm text-onSurfaceVariant">Немає останньої активності.</p>
        )}
      </ul>
    </div>
  );
};

export default RecentActivityCard;
