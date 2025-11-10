import { Candle } from './tradingEngine';

export class MarketDataSimulator {
  private basePrice = 22000;
  private volatility = 0.002;
  private callbacks: ((candle: Candle) => void)[] = [];
  private intervalId: NodeJS.Timeout | null = null;
  private currentTime: number;
  private candleStartTime: number;
  private currentOpen: number;
  private currentHigh: number;
  private currentLow: number;
  private currentVolume: number;
  private tickCount: number = 0;

  constructor() {
    this.currentTime = Date.now();
    this.candleStartTime = this.currentTime;
    this.currentOpen = this.basePrice;
    this.currentHigh = this.basePrice;
    this.currentLow = this.basePrice;
    this.currentVolume = 0;
  }

  start(intervalMs: number = 1000) {
    if (this.intervalId) return;

    this.intervalId = setInterval(() => {
      this.tick();
    }, intervalMs);
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  private tick() {
    this.tickCount++;
    this.currentTime = Date.now();

    // Generate realistic price movement
    const change = (Math.random() - 0.5) * 2 * this.volatility * this.basePrice;
    const noise = (Math.random() - 0.5) * 0.0005 * this.basePrice;

    // Add trend bias
    const trendBias = Math.sin(this.tickCount / 100) * 0.0003 * this.basePrice;

    this.basePrice += change + noise + trendBias;

    // Update candle data
    this.currentHigh = Math.max(this.currentHigh, this.basePrice);
    this.currentLow = Math.min(this.currentLow, this.basePrice);
    this.currentVolume += Math.floor(Math.random() * 1000 + 500);

    // Check if 5 minutes have passed (for demo, we'll use 30 seconds = 1 candle)
    const candleDuration = 30000; // 30 seconds for demo
    if (this.currentTime - this.candleStartTime >= candleDuration) {
      const candle: Candle = {
        time: this.candleStartTime,
        open: this.currentOpen,
        high: this.currentHigh,
        low: this.currentLow,
        close: this.basePrice,
        volume: this.currentVolume
      };

      this.emitCandle(candle);

      // Start new candle
      this.candleStartTime = this.currentTime;
      this.currentOpen = this.basePrice;
      this.currentHigh = this.basePrice;
      this.currentLow = this.basePrice;
      this.currentVolume = 0;
    }
  }

  getCurrentPrice(): number {
    return this.basePrice;
  }

  getCurrentCandle(): Partial<Candle> {
    return {
      time: this.candleStartTime,
      open: this.currentOpen,
      high: this.currentHigh,
      low: this.currentLow,
      close: this.basePrice,
      volume: this.currentVolume
    };
  }

  onCandle(callback: (candle: Candle) => void) {
    this.callbacks.push(callback);
  }

  private emitCandle(candle: Candle) {
    this.callbacks.forEach(cb => cb(candle));
  }

  // Simulate first 5-minute candle of the day
  getFirstCandle(): Candle {
    const open = this.basePrice;
    const high = open + (Math.random() * 0.01 * open);
    const low = open - (Math.random() * 0.01 * open);
    const close = low + Math.random() * (high - low);
    const volume = Math.floor(Math.random() * 50000 + 30000);

    return {
      time: Date.now() - 300000, // 5 minutes ago
      open,
      high,
      low,
      close,
      volume
    };
  }
}
