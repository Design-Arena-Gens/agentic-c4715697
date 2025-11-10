'use client';

import { useEffect, useRef } from 'react';
import { Candle, SupportResistanceLevels } from '@/lib/tradingEngine';
import { createChart, IChartApi, ISeriesApi, LineStyle } from 'lightweight-charts';

interface TradingChartProps {
  candles: Candle[];
  currentPrice: number;
  levels: SupportResistanceLevels | null;
}

export default function TradingChart({ candles, currentPrice, levels }: TradingChartProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candleSeriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);

  useEffect(() => {
    if (!chartContainerRef.current) return;

    const chart = createChart(chartContainerRef.current, {
      width: chartContainerRef.current.clientWidth,
      height: 500,
      layout: {
        background: { color: '#0f172a' },
        textColor: '#94a3b8',
      },
      grid: {
        vertLines: { color: '#1e293b' },
        horzLines: { color: '#1e293b' },
      },
      timeScale: {
        timeVisible: true,
        secondsVisible: true,
        borderColor: '#1e293b',
      },
      rightPriceScale: {
        borderColor: '#1e293b',
      },
    });

    const candleSeries = chart.addCandlestickSeries({
      upColor: '#10b981',
      downColor: '#ef4444',
      borderUpColor: '#10b981',
      borderDownColor: '#ef4444',
      wickUpColor: '#10b981',
      wickDownColor: '#ef4444',
    });

    chartRef.current = chart;
    candleSeriesRef.current = candleSeries;

    const handleResize = () => {
      if (chartContainerRef.current && chartRef.current) {
        chart.applyOptions({ width: chartContainerRef.current.clientWidth });
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      chart.remove();
    };
  }, []);

  useEffect(() => {
    if (!candleSeriesRef.current || candles.length === 0) return;

    const formattedCandles = candles.map(c => ({
      time: Math.floor(c.time / 1000) as any,
      open: c.open,
      high: c.high,
      low: c.low,
      close: c.close,
    }));

    candleSeriesRef.current.setData(formattedCandles);
  }, [candles]);

  useEffect(() => {
    if (!candleSeriesRef.current || !levels) return;

    // Add resistance levels (red)
    Object.entries(levels.resistance).forEach(([key, value]) => {
      if (candleSeriesRef.current) {
        candleSeriesRef.current.createPriceLine({
          price: value,
          color: key === 'A' ? '#dc2626' : '#ef4444',
          lineWidth: key === 'A' ? 2 : 1,
          lineStyle: LineStyle.Solid,
          axisLabelVisible: true,
          title: key,
        });
      }
    });

    // Add support levels (green)
    Object.entries(levels.support).forEach(([key, value]) => {
      if (candleSeriesRef.current) {
        candleSeriesRef.current.createPriceLine({
          price: value,
          color: key === 'B' ? '#16a34a' : '#22c55e',
          lineWidth: key === 'B' ? 2 : 1,
          lineStyle: LineStyle.Solid,
          axisLabelVisible: true,
          title: key,
        });
      }
    });
  }, [levels]);

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg p-4 border border-slate-700">
      <div className="flex justify-between items-center mb-3">
        <h2 className="text-xl font-bold text-white">Price Chart with Dynamic Levels</h2>
        <div className="flex gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-red-500 rounded"></div>
            <span className="text-slate-300">Resistance</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-green-500 rounded"></div>
            <span className="text-slate-300">Support</span>
          </div>
        </div>
      </div>
      <div ref={chartContainerRef} className="w-full rounded-lg overflow-hidden" />
    </div>
  );
}
