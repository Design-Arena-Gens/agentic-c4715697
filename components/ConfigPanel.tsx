'use client';

import { useState } from 'react';
import { RSIConfig } from '@/lib/tradingEngine';

interface ConfigPanelProps {
  onConfigChange: (config: RSIConfig) => void;
}

export default function ConfigPanel({ onConfigChange }: ConfigPanelProps) {
  const [config, setConfig] = useState<RSIConfig>({
    period: 14,
    smoothingMethod: 'SMMA',
    overbought: 70,
    oversold: 30,
  });

  const [isExpanded, setIsExpanded] = useState(false);

  const handleChange = (key: keyof RSIConfig, value: any) => {
    const newConfig = { ...config, [key]: value };
    setConfig(newConfig);
    onConfigChange(newConfig);
  };

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg p-4 border border-slate-700">
      <div
        className="flex justify-between items-center cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <h2 className="text-xl font-bold text-white">RSI Configuration</h2>
        <span className="text-slate-400">{isExpanded ? '▼' : '▶'}</span>
      </div>

      {isExpanded && (
        <div className="mt-4 space-y-4">
          {/* Period */}
          <div>
            <label className="text-sm text-slate-300 block mb-2">
              Period: <span className="font-bold text-white">{config.period}</span>
            </label>
            <input
              type="range"
              min="5"
              max="30"
              value={config.period}
              onChange={(e) => handleChange('period', parseInt(e.target.value))}
              className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
            <div className="flex justify-between text-xs text-slate-500 mt-1">
              <span>5</span>
              <span>30</span>
            </div>
          </div>

          {/* Smoothing Method */}
          <div>
            <label className="text-sm text-slate-300 block mb-2">Smoothing Method</label>
            <select
              value={config.smoothingMethod}
              onChange={(e) => handleChange('smoothingMethod', e.target.value as RSIConfig['smoothingMethod'])}
              className="w-full bg-slate-700 text-white rounded px-3 py-2 text-sm border border-slate-600 focus:outline-none focus:border-blue-500"
            >
              <option value="SMA">SMA (Simple Moving Average)</option>
              <option value="EMA">EMA (Exponential Moving Average)</option>
              <option value="SMMA">SMMA (Smoothed Moving Average)</option>
            </select>
          </div>

          {/* Overbought */}
          <div>
            <label className="text-sm text-slate-300 block mb-2">
              Overbought: <span className="font-bold text-red-400">{config.overbought}</span>
            </label>
            <input
              type="range"
              min="60"
              max="90"
              value={config.overbought}
              onChange={(e) => handleChange('overbought', parseInt(e.target.value))}
              className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-red-500"
            />
            <div className="flex justify-between text-xs text-slate-500 mt-1">
              <span>60</span>
              <span>90</span>
            </div>
          </div>

          {/* Oversold */}
          <div>
            <label className="text-sm text-slate-300 block mb-2">
              Oversold: <span className="font-bold text-green-400">{config.oversold}</span>
            </label>
            <input
              type="range"
              min="10"
              max="40"
              value={config.oversold}
              onChange={(e) => handleChange('oversold', parseInt(e.target.value))}
              className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-green-500"
            />
            <div className="flex justify-between text-xs text-slate-500 mt-1">
              <span>10</span>
              <span>40</span>
            </div>
          </div>

          <div className="bg-blue-900/20 border border-blue-700/30 rounded p-2 text-xs text-blue-300">
            💡 Tip: Adjust RSI parameters to fine-tune signal sensitivity
          </div>
        </div>
      )}
    </div>
  );
}
