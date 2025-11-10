'use client';

import { useEffect, useRef } from 'react';
import { Candle } from '@/lib/tradingEngine';
import { createChart, IChartApi, ISeriesApi, LineStyle } from 'lightweight-charts';

interface RSIChartProps {
  candles: Candle[];
  rsiPeriod: number;
}

export default function RSIChart({ candles, rsiPeriod }: RSIChartProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const rsiSeriesRef = useRef<ISeriesApi<'Line'> | null>(null);

  useEffect(() => {
    if (!chartContainerRef.current) return;

    const chart = createChart(chartContainerRef.current, {
      width: chartContainerRef.current.clientWidth,
      height: 200,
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

    const rsiSeries = chart.addLineSeries({
      color: '#3b82f6',
      lineWidth: 2,
    });

    chartRef.current = chart;
    rsiSeriesRef.current = rsiSeries;

    // Add overbought/oversold lines
    rsiSeries.createPriceLine({
      price: 70,
      color: '#ef4444',
      lineWidth: 1,
      lineStyle: LineStyle.Dashed,
      axisLabelVisible: true,
      title: 'OB',
    });

    rsiSeries.createPriceLine({
      price: 30,
      color: '#22c55e',
      lineWidth: 1,
      lineStyle: LineStyle.Dashed,
      axisLabelVisible: true,
      title: 'OS',
    });

    rsiSeries.createPriceLine({
      price: 50,
      color: '#64748b',
      lineWidth: 1,
      lineStyle: LineStyle.Dotted,
      axisLabelVisible: false,
      title: '',
    });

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
    if (!rsiSeriesRef.current || candles.length < rsiPeriod + 1) return;

    const calculateRSI = (prices: number[], period: number): number => {
      if (prices.length < period + 1) return 50;

      const changes = [];
      for (let i = 1; i < prices.length; i++) {
        changes.push(prices[i] - prices[i - 1]);
      }

      const gains = changes.map(c => c > 0 ? c : 0);
      const losses = changes.map(c => c < 0 ? Math.abs(c) : 0);

      let avgGain = gains.slice(0, period).reduce((a, b) => a + b, 0) / period;
      let avgLoss = losses.slice(0, period).reduce((a, b) => a + b, 0) / period;

      for (let i = period; i < changes.length; i++) {
        avgGain = (avgGain * (period - 1) + gains[i]) / period;
        avgLoss = (avgLoss * (period - 1) + losses[i]) / period;
      }

      if (avgLoss === 0) return 100;

      const rs = avgGain / avgLoss;
      return 100 - (100 / (1 + rs));
    };

    const rsiData = [];
    const closePrices = candles.map(c => c.close);

    for (let i = rsiPeriod; i < candles.length; i++) {
      const prices = closePrices.slice(0, i + 1);
      const rsi = calculateRSI(prices, rsiPeriod);

      rsiData.push({
        time: Math.floor(candles[i].time / 1000) as any,
        value: rsi,
      });
    }

    if (rsiData.length > 0) {
      rsiSeriesRef.current.setData(rsiData);
    }
  }, [candles, rsiPeriod]);

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg p-4 border border-slate-700">
      <h2 className="text-xl font-bold text-white mb-3">RSI Indicator</h2>
      <div ref={chartContainerRef} className="w-full rounded-lg overflow-hidden" />
      <div className="flex justify-between text-xs text-slate-400 mt-2 px-2">
        <span>Period: {rsiPeriod}</span>
        <span>Overbought: 70 | Oversold: 30</span>
      </div>
    </div>
  );
}
