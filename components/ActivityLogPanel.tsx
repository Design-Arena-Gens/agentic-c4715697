'use client';

import { ActivityLog } from '@/lib/tradingEngine';
import { format } from 'date-fns';
import { useEffect, useRef } from 'react';

interface ActivityLogPanelProps {
  logs: ActivityLog[];
}

export default function ActivityLogPanel({ logs }: ActivityLogPanelProps) {
  const logEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const getLogStyle = (type: ActivityLog['type']) => {
    switch (type) {
      case 'SIGNAL':
        return { icon: '📈', color: 'text-blue-400', bg: 'bg-blue-900/20' };
      case 'LEVEL_UPDATE':
        return { icon: '🎯', color: 'text-purple-400', bg: 'bg-purple-900/20' };
      case 'RSI_UPDATE':
        return { icon: '⚙️', color: 'text-yellow-400', bg: 'bg-yellow-900/20' };
      case 'BREAKOUT':
        return { icon: '🚀', color: 'text-green-400', bg: 'bg-green-900/20' };
      case 'REVERSAL':
        return { icon: '🔄', color: 'text-orange-400', bg: 'bg-orange-900/20' };
      default:
        return { icon: 'ℹ️', color: 'text-slate-400', bg: 'bg-slate-900/20' };
    }
  };

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg p-4 border border-slate-700">
      <div className="flex justify-between items-center mb-3">
        <h2 className="text-xl font-bold text-white">Activity Log</h2>
        <span className="text-xs text-slate-400">{logs.length} events</span>
      </div>

      <div className="bg-slate-900/50 rounded-lg p-3 h-[300px] overflow-y-auto space-y-2 custom-scrollbar">
        {logs.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="text-4xl mb-2">📋</div>
              <p className="text-slate-400 text-sm">No activity yet</p>
            </div>
          </div>
        ) : (
          <>
            {logs.map((log, index) => {
              const style = getLogStyle(log.type);
              return (
                <div
                  key={index}
                  className={`${style.bg} border border-slate-700/50 rounded p-2 text-sm`}
                >
                  <div className="flex items-start gap-2">
                    <span className="text-lg">{style.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start gap-2">
                        <span className={`font-semibold text-xs ${style.color}`}>
                          {log.type.replace('_', ' ')}
                        </span>
                        <span className="text-xs text-slate-500 whitespace-nowrap">
                          {format(log.timestamp, 'HH:mm:ss')}
                        </span>
                      </div>
                      <div className="text-slate-300 mt-1 break-words">
                        {log.message}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
            <div ref={logEndRef} />
          </>
        )}
      </div>

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #1e293b;
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #475569;
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #64748b;
        }
      `}</style>
    </div>
  );
}
