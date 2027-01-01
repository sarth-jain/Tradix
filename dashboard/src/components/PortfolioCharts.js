import React from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Filler,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Line, Doughnut, Bar } from "react-chartjs-2";
import { useTheme } from "../context/ThemeContext";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Filler,
  Title,
  Tooltip,
  Legend
);

const PALETTE = [
  "#3B82F6",
  "#10B981",
  "#F59E0B",
  "#8B5CF6",
  "#06B6D4",
  "#EF4444",
  "#EC4899",
  "#14B8A6",
];

function useChartColors() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  return {
    tickColor: isDark ? "#94A3B8" : "#64748B",
    gridColor: isDark ? "rgba(148, 163, 184, 0.12)" : "rgba(15, 23, 42, 0.08)",
    legendColor: isDark ? "#CBD5E1" : "#334155",
  };
}

export function PortfolioPerformanceChart({ history = [], metric = "totalAccountValue" }) {
  const colors = useChartColors();

  const data = {
    labels: history.map((h, i) => "Snapshot " + (i + 1)),
    datasets: [
      {
        label: ({ holdingsValue: "Equity", cashBalance: "Cash", totalAccountValue: "Total value" })[metric] + " (₹)",
        data: history.map((h) => h[metric]),
        borderColor: "#10B981",
        backgroundColor: "rgba(16, 185, 129, 0.16)",
        fill: true,
        tension: 0.3,
        pointRadius: 3,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { callbacks: { title: items => history[items[0].dataIndex].label } },
    },
    scales: {
      x: { ticks: { color: colors.tickColor, maxTicksLimit: 5 }, grid: { display: false } },
      y: { ticks: { color: colors.tickColor }, grid: { color: colors.gridColor } },
    },
  };

  return (
    <div style={{ height: "250px" }}>
      <Line data={data} options={options} />
    </div>
  );
}

export function SectorAllocationChart({ sectorAllocation = [] }) {
  const colors = useChartColors();

  const data = {
    labels: sectorAllocation.map((s) => `${s.sector} (${s.weightPercent}%)`),
    datasets: [
      {
        data: sectorAllocation.map((s) => s.currentValue),
        backgroundColor: sectorAllocation.map((_, i) => PALETTE[i % PALETTE.length]),
        borderWidth: 0,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
        labels: { color: colors.legendColor, boxWidth: 12, padding: 14 },
      },
    },
  };

  return (
    <div style={{ height: "250px" }}>
      <Doughnut data={data} options={options} />
    </div>
  );
}

export function StockAllocationBarChart({ stockAllocation = [] }) {
  const colors = useChartColors();

  const data = {
    labels: stockAllocation.map((s) => s.symbol),
    datasets: [
      {
        label: "Invested (₹)",
        data: stockAllocation.map((s) => s.invested),
        backgroundColor: "rgba(59, 130, 246, 0.7)",
        borderRadius: 6,
      },
      {
        label: "Current Value (₹)",
        data: stockAllocation.map((s) => s.currentValue),
        backgroundColor: "rgba(16, 185, 129, 0.75)",
        borderRadius: 6,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { labels: { color: colors.legendColor } },
    },
    scales: {
      x: { ticks: { color: colors.tickColor }, grid: { color: colors.gridColor } },
      y: { ticks: { color: colors.tickColor }, grid: { color: colors.gridColor } },
    },
  };

  return (
    <div style={{ height: "260px" }}>
      <Bar data={data} options={options} />
    </div>
  );
}

export function BenchmarkComparisonChart({ benchmarkComparison }) {
  const colors = useChartColors();
  const series = benchmarkComparison?.series || [];
  const portfolioReturn = benchmarkComparison?.portfolioReturnPercent ?? 0;

  const data = {
    labels: series.map((pt) => pt.date.slice(5)),
    datasets: [
      {
        label: "NIFTY 50 Demo Return (%)",
        data: series.map((pt) => pt.returnPercent),
        borderColor: "#3B82F6",
        backgroundColor: "rgba(59, 130, 246, 0.12)",
        tension: 0.3,
        pointRadius: 2,
      },
      {
        label: "Your Overall Return (%)",
        data: series.map(() => portfolioReturn),
        borderColor: "#10B981",
        borderDash: [6, 4],
        pointRadius: 0,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { labels: { color: colors.legendColor } },
    },
    scales: {
      x: { ticks: { color: colors.tickColor }, grid: { color: colors.gridColor } },
      y: { ticks: { color: colors.tickColor }, grid: { color: colors.gridColor } },
    },
  };

  return (
    <div style={{ height: "230px" }}>
      <Line data={data} options={options} />
    </div>
  );
}
