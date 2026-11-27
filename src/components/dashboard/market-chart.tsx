"use client";

import { useEffect, useRef } from "react";
import { CandlestickSeries, createChart, type UTCTimestamp } from "lightweight-charts";

export type ChartInterval = "1m" | "5m" | "15m";

const intervalSeconds: Record<ChartInterval, number> = {
  "1m": 60,
  "5m": 5 * 60,
  "15m": 15 * 60,
};

export function MarketChart({ symbol, interval }: { symbol: string; interval: ChartInterval }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const chart = createChart(containerRef.current, {
      width: container.clientWidth,
      height: container.clientHeight,
      layout: { background: { color: "#0b1424" }, textColor: "#8290a3", attributionLogo: false },
      grid: { vertLines: { color: "rgba(38,50,70,.55)" }, horzLines: { color: "rgba(38,50,70,.55)" } },
      rightPriceScale: { borderColor: "#263246" },
      timeScale: { borderColor: "#263246", timeVisible: true, secondsVisible: false },
      crosshair: { vertLine: { color: "#00c087", labelBackgroundColor: "#00a978" } },
    });
    const series = chart.addSeries(CandlestickSeries, {
      upColor: "#00c087",
      downColor: "#f04454",
      borderVisible: false,
      wickUpColor: "#00c087",
      wickDownColor: "#f04454",
    });

    const base = symbol === "ETH/KES" ? 4210 : symbol === "SOL/KES" ? 218.42 : 10420.38;
    const stepSeconds = intervalSeconds[interval];
    const firstCandleTime = 1735689600 - 41 * stepSeconds;
    const data = Array.from({ length: 42 }, (_, i) => {
      const trend = i * base * 0.00012 * (stepSeconds / 60);
      const wave = Math.sin(i * 0.72) * base * 0.002 * Math.sqrt(stepSeconds / 60);
      const open = base + trend + wave;
      const close = open + Math.sin(i * 1.31) * base * 0.003 * Math.sqrt(stepSeconds / 60);
      const wick = base * 0.0015 * Math.sqrt(stepSeconds / 60);
      const high = Math.max(open, close) + wick;
      const low = Math.min(open, close) - wick;
      return {
        time: (firstCandleTime + i * stepSeconds) as UTCTimestamp,
        open,
        high,
        low,
        close,
      };
    });
    series.setData(data);
    chart.timeScale().fitContent();

    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width <= 0 || height <= 0) return;
      chart.applyOptions({ width, height });
      chart.timeScale().fitContent();
    });
    observer.observe(container);

    return () => {
      observer.disconnect();
      chart.remove();
    };
  }, [interval, symbol]);

  return <div ref={containerRef} className="h-full w-full" />;
}
