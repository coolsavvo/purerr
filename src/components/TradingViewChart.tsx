import { useEffect, useRef } from "react";

// ═══════════════════════════════════════════════════════════
// TRADINGVIEW ADVANCED CHART WIDGET
// ═══════════════════════════════════════════════════════════
// Embeds a live TradingView chart with full functionality.
// Uses TradingView's widget library (no API key needed).
// ═══════════════════════════════════════════════════════════

interface TradingViewChartProps {
  symbol?: string; // e.g. "FX:EURUSD", "NASDAQ:NQ", "OANDA:XAUUSD"
  interval?: string; // "1", "5", "15", "60", "240", "D"
  theme?: "dark" | "light";
  height?: number;
  autosize?: boolean;
}

export function TradingViewChart({
  symbol = "FX:EURUSD",
  interval = "60",
  theme = "dark",
  height = 500,
  autosize = true,
}: TradingViewChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Clear previous widget
    containerRef.current.innerHTML = "";

    // Create the TradingView widget container
    const widgetContainer = document.createElement("div");
    widgetContainer.className = "tradingview-widget-container";
    widgetContainer.style.height = autosize ? "100%" : `${height}px`;
    widgetContainer.style.width = "100%";

    const widgetDiv = document.createElement("div");
    widgetDiv.className = "tradingview-widget-container__widget";
    widgetDiv.style.height = autosize ? "calc(100% - 32px)" : `${height - 32}px`;
    widgetDiv.style.width = "100%";
    widgetContainer.appendChild(widgetDiv);

    // Copyright
    const copyright = document.createElement("div");
    copyright.className = "tradingview-widget-copyright";
    copyright.innerHTML = `<a href="https://www.tradingview.com/symbols/${symbol.replace(":", "-")}/" rel="noopener" target="_blank"><span class="blue-text">${symbol} Chart</span></a> by TradingView`;
    copyright.style.fontSize = "10px";
    copyright.style.fontFamily = "JetBrains Mono, monospace";
    copyright.style.color = "#8A8F9E";
    copyright.style.padding = "4px 0";
    widgetContainer.appendChild(copyright);

    containerRef.current.appendChild(widgetContainer);

    // Load TradingView widget script
    const script = document.createElement("script");
    script.src = "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";
    script.type = "text/javascript";
    script.async = true;
    script.innerHTML = JSON.stringify({
      autosize,
      height: autosize ? undefined : height,
      symbol,
      interval,
      timezone: "Etc/UTC",
      theme,
      style: "1",
      locale: "en",
      backgroundColor: "rgba(10, 10, 15, 1)",
      gridColor: "rgba(77, 108, 250, 0.06)",
      hide_top_toolbar: false,
      hide_legend: false,
      save_image: true,
      calendar: false,
      hide_volume: false,
      support_host: "https://www.tradingview.com",
    });

    widgetContainer.appendChild(script);

    return () => {
      if (containerRef.current) {
        containerRef.current.innerHTML = "";
      }
    };
  }, [symbol, interval, theme, height, autosize]);

  return (
    <div
      ref={containerRef}
      style={{
        height: autosize ? "100%" : `${height}px`,
        width: "100%",
        borderRadius: "4px",
        overflow: "hidden",
        border: "1px solid rgba(255,255,255,0.06)",
      }}
    />
  );
}
