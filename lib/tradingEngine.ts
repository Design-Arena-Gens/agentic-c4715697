export interface Candle {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface SupportResistanceLevels {
  resistance: {
    A: number;
    A1: number;
    A2: number;
    A3: number;
    A4: number;
  };
  support: {
    B: number;
    B1: number;
    B2: number;
    B3: number;
    B4: number;
  };
}

export interface RSIConfig {
  period: number;
  smoothingMethod: 'SMA' | 'EMA' | 'SMMA';
  overbought: number;
  oversold: number;
}

export interface TradingSignal {
  timestamp: number;
  type: 'BUY' | 'SELL' | 'NEUTRAL';
  price: number;
  rsi: number;
  level: string;
  confluence: string;
  confidence: number;
}

export interface ActivityLog {
  timestamp: number;
  type: 'LEVEL_UPDATE' | 'SIGNAL' | 'RSI_UPDATE' | 'BREAKOUT' | 'REVERSAL';
  message: string;
  data?: any;
}

export class TradingEngine {
  private firstCandle: Candle | null = null;
  private levels: SupportResistanceLevels | null = null;
  private candles: Candle[] = [];
  private rsiConfig: RSIConfig;
  private activityLogs: ActivityLog[] = [];

  constructor(rsiConfig: RSIConfig = {
    period: 14,
    smoothingMethod: 'SMMA',
    overbought: 70,
    oversold: 30
  }) {
    this.rsiConfig = rsiConfig;
  }

  setRSIConfig(config: RSIConfig) {
    this.rsiConfig = config;
    this.log('RSI_UPDATE', `RSI config updated: Period=${config.period}, Method=${config.smoothingMethod}, OB=${config.overbought}, OS=${config.oversold}`);
  }

  setFirstCandle(candle: Candle) {
    this.firstCandle = candle;
    this.calculateLevels();
    this.log('LEVEL_UPDATE', `First 5-min candle set: High=${candle.high.toFixed(2)}, Low=${candle.low.toFixed(2)}`, { candle });
  }

  private calculateLevels() {
    if (!this.firstCandle) return;

    const A = this.firstCandle.high;
    const B = this.firstCandle.low;

    const A1 = A + (A * 0.0009);
    const A2 = A1 + (A1 * 0.0018);
    const A3 = A2 + (A2 * 0.0036);
    const A4 = A3 + (A3 * 0.0072);

    const B1 = B - (B * 0.0009);
    const B2 = B1 - (B1 * 0.0018);
    const B3 = B2 - (B2 * 0.0036);
    const B4 = B3 - (B3 * 0.0072);

    this.levels = {
      resistance: { A, A1, A2, A3, A4 },
      support: { B, B1, B2, B3, B4 }
    };

    this.log('LEVEL_UPDATE', 'Dynamic levels calculated', { levels: this.levels });
  }

  addCandle(candle: Candle) {
    this.candles.push(candle);
    if (this.candles.length > 500) {
      this.candles.shift();
    }
  }

  calculateRSI(prices: number[]): number {
    if (prices.length < this.rsiConfig.period + 1) return 50;

    const changes = [];
    for (let i = 1; i < prices.length; i++) {
      changes.push(prices[i] - prices[i - 1]);
    }

    const gains = changes.map(c => c > 0 ? c : 0);
    const losses = changes.map(c => c < 0 ? Math.abs(c) : 0);

    let avgGain: number;
    let avgLoss: number;

    if (this.rsiConfig.smoothingMethod === 'SMA') {
      avgGain = gains.slice(-this.rsiConfig.period).reduce((a, b) => a + b, 0) / this.rsiConfig.period;
      avgLoss = losses.slice(-this.rsiConfig.period).reduce((a, b) => a + b, 0) / this.rsiConfig.period;
    } else if (this.rsiConfig.smoothingMethod === 'EMA') {
      avgGain = this.calculateEMA(gains, this.rsiConfig.period);
      avgLoss = this.calculateEMA(losses, this.rsiConfig.period);
    } else { // SMMA
      avgGain = this.calculateSMMA(gains, this.rsiConfig.period);
      avgLoss = this.calculateSMMA(losses, this.rsiConfig.period);
    }

    if (avgLoss === 0) return 100;

    const rs = avgGain / avgLoss;
    const rsi = 100 - (100 / (1 + rs));

    return rsi;
  }

  private calculateEMA(values: number[], period: number): number {
    if (values.length < period) return 0;

    const k = 2 / (period + 1);
    let ema = values.slice(0, period).reduce((a, b) => a + b, 0) / period;

    for (let i = period; i < values.length; i++) {
      ema = values[i] * k + ema * (1 - k);
    }

    return ema;
  }

  private calculateSMMA(values: number[], period: number): number {
    if (values.length < period) return 0;

    let smma = values.slice(0, period).reduce((a, b) => a + b, 0) / period;

    for (let i = period; i < values.length; i++) {
      smma = (smma * (period - 1) + values[i]) / period;
    }

    return smma;
  }

  getCurrentRSI(): number {
    if (this.candles.length < this.rsiConfig.period + 1) return 50;
    const closePrices = this.candles.map(c => c.close);
    return this.calculateRSI(closePrices);
  }

  getNearestLevel(price: number): { level: string; distance: number; type: 'resistance' | 'support' } | null {
    if (!this.levels) return null;

    const allLevels = [
      ...Object.entries(this.levels.resistance).map(([k, v]) => ({ level: k, value: v, type: 'resistance' as const })),
      ...Object.entries(this.levels.support).map(([k, v]) => ({ level: k, value: v, type: 'support' as const }))
    ];

    let nearest = allLevels[0];
    let minDistance = Math.abs(price - nearest.value);

    for (const lvl of allLevels) {
      const distance = Math.abs(price - lvl.value);
      if (distance < minDistance) {
        minDistance = distance;
        nearest = lvl;
      }
    }

    return { level: nearest.level, distance: minDistance, type: nearest.type };
  }

  generateSignal(currentPrice: number): TradingSignal | null {
    if (!this.levels || this.candles.length < this.rsiConfig.period + 1) return null;

    const rsi = this.getCurrentRSI();
    const nearest = this.getNearestLevel(currentPrice);

    if (!nearest) return null;

    const priceDistancePercent = (nearest.distance / currentPrice) * 100;

    let signal: 'BUY' | 'SELL' | 'NEUTRAL' = 'NEUTRAL';
    let confluence = '';
    let confidence = 0;

    // Near support + oversold RSI = strong buy
    if (nearest.type === 'support' && priceDistancePercent < 0.1) {
      if (rsi < this.rsiConfig.oversold) {
        signal = 'BUY';
        confluence = `Price at support ${nearest.level} + RSI oversold (${rsi.toFixed(1)})`;
        confidence = 85;
        this.log('REVERSAL', confluence, { price: currentPrice, rsi, level: nearest.level });
      } else if (rsi < 45) {
        signal = 'BUY';
        confluence = `Price near support ${nearest.level} + RSI neutral-low (${rsi.toFixed(1)})`;
        confidence = 65;
      }
    }

    // Near resistance + overbought RSI = strong sell
    if (nearest.type === 'resistance' && priceDistancePercent < 0.1) {
      if (rsi > this.rsiConfig.overbought) {
        signal = 'SELL';
        confluence = `Price at resistance ${nearest.level} + RSI overbought (${rsi.toFixed(1)})`;
        confidence = 85;
        this.log('REVERSAL', confluence, { price: currentPrice, rsi, level: nearest.level });
      } else if (rsi > 55) {
        signal = 'SELL';
        confluence = `Price near resistance ${nearest.level} + RSI neutral-high (${rsi.toFixed(1)})`;
        confidence = 65;
      }
    }

    // Breakout detection
    if (nearest.type === 'resistance' && currentPrice > nearest.distance && rsi > 50) {
      signal = 'BUY';
      confluence = `Breakout above ${nearest.level} + RSI bullish (${rsi.toFixed(1)})`;
      confidence = 75;
      this.log('BREAKOUT', confluence, { price: currentPrice, rsi, level: nearest.level });
    }

    if (nearest.type === 'support' && currentPrice < nearest.distance && rsi < 50) {
      signal = 'SELL';
      confluence = `Breakdown below ${nearest.level} + RSI bearish (${rsi.toFixed(1)})`;
      confidence = 75;
      this.log('BREAKOUT', confluence, { price: currentPrice, rsi, level: nearest.level });
    }

    const tradingSignal: TradingSignal = {
      timestamp: Date.now(),
      type: signal,
      price: currentPrice,
      rsi,
      level: nearest.level,
      confluence,
      confidence
    };

    if (signal !== 'NEUTRAL') {
      this.log('SIGNAL', `${signal} signal generated`, tradingSignal);
    }

    return tradingSignal;
  }

  private log(type: ActivityLog['type'], message: string, data?: any) {
    const log: ActivityLog = {
      timestamp: Date.now(),
      type,
      message,
      data
    };
    this.activityLogs.push(log);
    if (this.activityLogs.length > 1000) {
      this.activityLogs.shift();
    }
  }

  getLogs(): ActivityLog[] {
    return [...this.activityLogs];
  }

  getLevels(): SupportResistanceLevels | null {
    return this.levels;
  }

  getCandles(): Candle[] {
    return [...this.candles];
  }

  reset() {
    this.firstCandle = null;
    this.levels = null;
    this.candles = [];
    this.activityLogs = [];
    this.log('LEVEL_UPDATE', 'Trading engine reset for new session');
  }
}
