import React from "react";
import { Bar } from "react-chartjs-2";
import { useTheme } from "../context/ThemeContext";

/**
 * Renders an interactive OHLC Candlestick Chart using Chart.js floating bars:
 * - Dataset 1: thin High-Low wick
 * - Dataset 2: wider Open-Close candle body
 */
export function CandlestickChart({ candles = [] }) {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const tickColor = isDark ? "#94A3B8" : "#64748B";
  const gridColor = isDark ? "rgba(148, 163, 184, 0.12)" : "rgba(15, 23, 42, 0.08)";

  const colors = candles.map((c) => (c.close >= c.open ? "#10B981" : "#EF4444"));

  const data = {
    labels: candles.map((c) => c.date.slice(5)),
    datasets: [
      {
        label: "High / Low Wick",
        data: candles.map((c) => [c.low, c.high]),
        backgroundColor: colors,
        barThickness: 2,
        grouped: false,
        order: 2,
      },
      {
        label: "Open / Close Body",
        data: candles.map((c) => {
          const low = Math.min(c.open, c.close);
          const high = Math.max(c.open, c.close);
          // Ensure flat/doji candles remain visible
          return high - low < 0.05 ? [low, low + 0.05] : [low, high];
        }),
        backgroundColor: colors,
        borderRadius: 2,
        barPercentage: 0.68,
        categoryPercentage: 0.85,
        grouped: false,
        order: 1,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: "index",
      intersect: false,
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          title: (items) => {
            const idx = items[0]?.dataIndex;
            return idx !== undefined && candles[idx] ? candles[idx].date : "";
          },
          label: (ctx) => {
            if (ctx.datasetIndex !== 1) return null;
            const c = candles[ctx.dataIndex];
            if (!c) return null;
            return [
              `Open:  ₹${c.open.toFixed(2)}`,
              `High:  ₹${c.high.toFixed(2)}`,
              `Low:   ₹${c.low.toFixed(2)}`,
              `Close: ₹${c.close.toFixed(2)}`,
              `Vol:   ${c.volume.toLocaleString("en-IN")}`,
            ];
          },
        },
      },
    },
    scales: {
      x: {
        ticks: { color: tickColor, maxTicksLimit: 10 },
        grid: { display: false },
      },
      y: {
        ticks: {
          color: tickColor,
          callback: (val) => `₹${Number(val).toLocaleString("en-IN")}`,
        },
        grid: { color: gridColor },
      },
    },
  };

  return (
    <div style={{ height: "320px" }}>
      <Bar data={data} options={options} />
    </div>
  );
}
