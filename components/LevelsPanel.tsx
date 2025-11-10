'use client';

import { SupportResistanceLevels } from '@/lib/tradingEngine';

interface LevelsPanelProps {
  levels: SupportResistanceLevels | null;
  currentPrice: number;
}

export default function LevelsPanel({ levels, currentPrice }: LevelsPanelProps) {
  if (!levels) {
    return (
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg p-4 border border-slate-700">
        <h2 className="text-xl font-bold text-white mb-3">Dynamic Levels</h2>
        <div className="text-center py-8">
          <div className="text-6xl mb-4">🎯</div>
          <p className="text-slate-400">Awaiting first candle</p>
          <p className="text-sm text-slate-500 mt-2">Initialize session to calculate levels</p>
        </div>
      </div>
    );
  }

  const isNearLevel = (price: number, level: number): boolean => {
    const distance = Math.abs(price - level);
    const percentDistance = (distance / price) * 100;
    return percentDistance < 0.15;
  };

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg p-4 border border-slate-700">
      <h2 className="text-xl font-bold text-white mb-3">Dynamic Levels</h2>

      <div className="space-y-4">
        {/* Resistance Levels */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-3 h-3 bg-red-500 rounded"></div>
            <h3 className="text-sm font-semibold text-red-400">RESISTANCE</h3>
          </div>
          <div className="space-y-1">
            {Object.entries(levels.resistance).reverse().map(([key, value]) => {
              const near = isNearLevel(currentPrice, value);
              const distance = ((value - currentPrice) / currentPrice * 100);

              return (
                <div
                  key={key}
                  className={`flex justify-between items-center p-2 rounded ${
                    near ? 'bg-red-900/30 border border-red-700/50' : 'bg-slate-900/30'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-mono font-bold ${
                      key === 'A' ? 'text-red-300' : 'text-red-400'
                    }`}>
                      {key}
                    </span>
                    {near && <span className="text-xs text-yellow-400">⚡ NEAR</span>}
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold text-white">
                      ₹{value.toFixed(2)}
                    </div>
                    <div className={`text-xs ${distance > 0 ? 'text-slate-400' : 'text-red-400'}`}>
                      {distance > 0 ? '+' : ''}{distance.toFixed(2)}%
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Current Price */}
        <div className="bg-blue-900/30 border-2 border-blue-600 rounded-lg p-3">
          <div className="text-center">
            <div className="text-xs text-blue-300 mb-1">CURRENT</div>
            <div className="text-2xl font-bold text-white">₹{currentPrice.toFixed(2)}</div>
          </div>
        </div>

        {/* Support Levels */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-3 h-3 bg-green-500 rounded"></div>
            <h3 className="text-sm font-semibold text-green-400">SUPPORT</h3>
          </div>
          <div className="space-y-1">
            {Object.entries(levels.support).map(([key, value]) => {
              const near = isNearLevel(currentPrice, value);
              const distance = ((value - currentPrice) / currentPrice * 100);

              return (
                <div
                  key={key}
                  className={`flex justify-between items-center p-2 rounded ${
                    near ? 'bg-green-900/30 border border-green-700/50' : 'bg-slate-900/30'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-mono font-bold ${
                      key === 'B' ? 'text-green-300' : 'text-green-400'
                    }`}>
                      {key}
                    </span>
                    {near && <span className="text-xs text-yellow-400">⚡ NEAR</span>}
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold text-white">
                      ₹{value.toFixed(2)}
                    </div>
                    <div className={`text-xs ${distance < 0 ? 'text-slate-400' : 'text-green-400'}`}>
                      {distance > 0 ? '+' : ''}{distance.toFixed(2)}%
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
