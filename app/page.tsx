'use client';

import { useEffect, useState, useRef } from 'react';
import { TradingEngine, RSIConfig, SupportResistanceLevels, TradingSignal, ActivityLog, Candle } from '@/lib/tradingEngine';
import { MarketDataSimulator } from '@/lib/marketDataSimulator';
import TradingChart from '@/components/TradingChart';
import RSIChart from '@/components/RSIChart';
import SignalPanel from '@/components/SignalPanel';
import LevelsPanel from '@/components/LevelsPanel';
import ActivityLogPanel from '@/components/ActivityLogPanel';
import ConfigPanel from '@/components/ConfigPanel';

export default function Home() {
  const [engine] = useState(() => new TradingEngine());
  const [simulator] = useState(() => new MarketDataSimulator());
  const [currentPrice, setCurrentPrice] = useState(0);
  const [levels, setLevels] = useState<SupportResistanceLevels | null>(null);
  const [signal, setSignal] = useState<TradingSignal | null>(null);
  const [rsi, setRsi] = useState(50);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [candles, setCandles] = useState<Candle[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [sessionStarted, setSessionStarted] = useState(false);
  const tickInterval = useRef<NodeJS.Timeout | null>(null);

  const startSession = () => {
    if (sessionStarted) return;

    // Set first candle
    const firstCandle = simulator.getFirstCandle();
    engine.setFirstCandle(firstCandle);
    engine.addCandle(firstCandle);

    setLevels(engine.getLevels());
    setCandles(engine.getCandles());
    setLogs(engine.getLogs());
    setSessionStarted(true);
  };

  const startTrading = () => {
    if (!sessionStarted) {
      startSession();
    }

    simulator.start(1000);
    setIsRunning(true);

    // Update UI more frequently
    tickInterval.current = setInterval(() => {
      const price = simulator.getCurrentPrice();
      setCurrentPrice(price);

      const newSignal = engine.generateSignal(price);
      if (newSignal && newSignal.type !== 'NEUTRAL') {
        setSignal(newSignal);
      }

      const currentRsi = engine.getCurrentRSI();
      setRsi(currentRsi);

      setLogs([...engine.getLogs()]);
      setCandles([...engine.getCandles()]);
    }, 500);
  };

  const stopTrading = () => {
    simulator.stop();
    setIsRunning(false);

    if (tickInterval.current) {
      clearInterval(tickInterval.current);
      tickInterval.current = null;
    }
  };

  const resetSession = () => {
    stopTrading();
    engine.reset();
    setLevels(null);
    setSignal(null);
    setRsi(50);
    setLogs([]);
    setCandles([]);
    setSessionStarted(false);
    setCurrentPrice(simulator.getCurrentPrice());
  };

  const updateRSIConfig = (config: RSIConfig) => {
    engine.setRSIConfig(config);
    setLogs([...engine.getLogs()]);
  };

  useEffect(() => {
    setCurrentPrice(simulator.getCurrentPrice());

    simulator.onCandle((candle) => {
      engine.addCandle(candle);
      setCandles([...engine.getCandles()]);
    });

    return () => {
      simulator.stop();
      if (tickInterval.current) {
        clearInterval(tickInterval.current);
      }
    };
  }, []);

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 p-4">
      <div className="max-w-[1800px] mx-auto">
        {/* Header */}
        <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg p-6 mb-4 border border-slate-700">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">
                Nifty 50 AI Trading Agent
              </h1>
              <p className="text-slate-300">
                Real-time market analysis with dynamic support/resistance levels and RSI confluence detection
              </p>
            </div>
            <div className="text-right">
              <div className="text-sm text-slate-400 mb-1">Current Price</div>
              <div className="text-3xl font-bold text-green-400">
                ₹{currentPrice.toFixed(2)}
              </div>
              <div className="text-sm text-slate-400 mt-1">
                RSI: <span className={rsi > 70 ? 'text-red-400' : rsi < 30 ? 'text-green-400' : 'text-yellow-400'}>
                  {rsi.toFixed(1)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex gap-3 mt-4">
            {!sessionStarted && (
              <button
                onClick={startSession}
                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
              >
                Initialize Session
              </button>
            )}
            {sessionStarted && !isRunning && (
              <button
                onClick={startTrading}
                className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors"
              >
                Start Trading
              </button>
            )}
            {isRunning && (
              <button
                onClick={stopTrading}
                className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors"
              >
                Pause Trading
              </button>
            )}
            <button
              onClick={resetSession}
              className="px-6 py-2 bg-slate-600 hover:bg-slate-700 text-white rounded-lg font-medium transition-colors"
            >
              Reset Session
            </button>
            <div className="ml-auto flex items-center gap-2">
              <div className={`h-3 w-3 rounded-full ${isRunning ? 'bg-green-500 animate-pulse' : 'bg-slate-600'}`}></div>
              <span className="text-slate-300 text-sm">
                {isRunning ? 'Live' : 'Stopped'}
              </span>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
          {/* Left Column - Chart */}
          <div className="lg:col-span-2">
            <TradingChart
              candles={candles}
              currentPrice={currentPrice}
              levels={levels}
            />
          </div>

          {/* Right Column */}
          <div className="space-y-4">
            <ConfigPanel onConfigChange={updateRSIConfig} />
            <LevelsPanel levels={levels} currentPrice={currentPrice} />
            <SignalPanel signal={signal} />
          </div>
        </div>

        {/* Bottom Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <RSIChart candles={candles} rsiPeriod={14} />
          <ActivityLogPanel logs={logs} />
        </div>
      </div>
    </main>
  );
}
