'use client';

import { TradingSignal } from '@/lib/tradingEngine';
import { format } from 'date-fns';

interface SignalPanelProps {
  signal: TradingSignal | null;
}

export default function SignalPanel({ signal }: SignalPanelProps) {
  if (!signal || signal.type === 'NEUTRAL') {
    return (
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg p-4 border border-slate-700">
        <h2 className="text-xl font-bold text-white mb-3">Trading Signals</h2>
        <div className="text-center py-8">
          <div className="text-6xl mb-4">📊</div>
          <p className="text-slate-400">No active signals</p>
          <p className="text-sm text-slate-500 mt-2">Monitoring market conditions...</p>
        </div>
      </div>
    );
  }

  const signalColors = {
    BUY: {
      bg: 'bg-green-900/30',
      border: 'border-green-600',
      text: 'text-green-400',
      icon: '🚀',
    },
    SELL: {
      bg: 'bg-red-900/30',
      border: 'border-red-600',
      text: 'text-red-400',
      icon: '⚠️',
    },
    NEUTRAL: {
      bg: 'bg-slate-900/30',
      border: 'border-slate-600',
      text: 'text-slate-400',
      icon: '⏸️',
    },
  };

  const style = signalColors[signal.type];

  return (
    <div className={`${style.bg} backdrop-blur-sm rounded-lg p-4 border-2 ${style.border}`}>
      <h2 className="text-xl font-bold text-white mb-3">Trading Signals</h2>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-3xl">{style.icon}</span>
            <div>
              <div className={`text-2xl font-bold ${style.text}`}>
                {signal.type}
              </div>
              <div className="text-xs text-slate-400">
                {format(signal.timestamp, 'HH:mm:ss')}
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm text-slate-400">Confidence</div>
            <div className={`text-xl font-bold ${style.text}`}>
              {signal.confidence}%
            </div>
          </div>
        </div>

        <div className="bg-slate-900/50 rounded-lg p-3 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-slate-400">Price:</span>
            <span className="text-white font-semibold">₹{signal.price.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-400">RSI:</span>
            <span className={`font-semibold ${
              signal.rsi > 70 ? 'text-red-400' : signal.rsi < 30 ? 'text-green-400' : 'text-yellow-400'
            }`}>
              {signal.rsi.toFixed(1)}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-400">Level:</span>
            <span className="text-white font-semibold">{signal.level}</span>
          </div>
        </div>

        {signal.confluence && (
          <div className="bg-blue-900/20 border border-blue-700/30 rounded-lg p-3">
            <div className="text-xs text-blue-300 font-semibold mb-1">Confluence Analysis</div>
            <div className="text-sm text-slate-300">{signal.confluence}</div>
          </div>
        )}
      </div>
    </div>
  );
}
