import React, { useState } from "react";
import { Doughnut, Line, Bar } from "react-chartjs-2";
import { useTheme } from "../context/ThemeContext";

const TABS = [
  { id: "sip", label: "SIP Returns" },
  { id: "cagr", label: "CAGR" },
  { id: "compound", label: "Compound Interest" },
  { id: "brokerage", label: "Brokerage Estimate" },
  { id: "pnl", label: "Profit & Loss" },
];

const formatINR = (v) =>
  `₹${Number(v || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const CalculatorsView = () => {
  const [activeTab, setActiveTab] = useState("sip");
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const tickColor = isDark ? "#94A3B8" : "#64748B";
  const gridColor = isDark ? "rgba(148,163,184,0.12)" : "rgba(15,23,42,0.08)";
  const legendColor = isDark ? "#CBD5E1" : "#334155";

  // 1. SIP state
  const [sipMonthly, setSipMonthly] = useState(5000);
  const [sipRate, setSipRate] = useState(12);
  const [sipYears, setSipYears] = useState(10);

  // 2. CAGR state
  const [cagrInitial, setCagrInitial] = useState(100000);
  const [cagrFinal, setCagrFinal] = useState(250000);
  const [cagrYears, setCagrYears] = useState(5);

  // 3. Compound interest state
  const [ciPrincipal, setCiPrincipal] = useState(100000);
  const [ciRate, setCiRate] = useState(10);
  const [ciYears, setCiYears] = useState(8);
  const [ciFreq, setCiFreq] = useState(4);

  // 4. Brokerage estimator state
  const [brokSegment, setBrokSegment] = useState("DELIVERY");
  const [brokBuy, setBrokBuy] = useState(1000);
  const [brokSell, setBrokSell] = useState(1080);
  const [brokQty, setBrokQty] = useState(50);

  // 5. P&L state
  const [pnlBuy, setPnlBuy] = useState(1200);
  const [pnlSell, setPnlSell] = useState(1350);
  const [pnlQty, setPnlQty] = useState(25);

  // SIP calculation
  const sipMonths = Math.max(1, Number(sipYears) * 12);
  const sipMonthlyRate = Number(sipRate) / 100 / 12;
  const sipInvested = Math.max(0, Number(sipMonthly) * sipMonths);
  const sipTotalValue =
    sipMonthlyRate === 0
      ? sipInvested
      : Number(sipMonthly) *
        ((Math.pow(1 + sipMonthlyRate, sipMonths) - 1) / sipMonthlyRate) *
        (1 + sipMonthlyRate);
  const sipGain = Math.max(0, sipTotalValue - sipInvested);

  // CAGR calculation
  const validCagr = Number(cagrInitial) > 0 && Number(cagrFinal) > 0 && Number(cagrYears) > 0;
  const cagrPct = validCagr
    ? (Math.pow(Number(cagrFinal) / Number(cagrInitial), 1 / Number(cagrYears)) - 1) * 100
    : 0;

  // Compound Interest calculation
  const ciValid = Number(ciPrincipal) > 0 && Number(ciRate) >= 0 && Number(ciYears) > 0;
  const ciTotal = ciValid
    ? Number(ciPrincipal) * Math.pow(1 + Number(ciRate) / 100 / Number(ciFreq), Number(ciFreq) * Number(ciYears))
    : 0;
  const ciInterest = Math.max(0, ciTotal - Number(ciPrincipal));

  // Brokerage estimation (standard educational NSE equity fee structure)
  const buyTurnover = Math.max(0, Number(brokBuy) * Number(brokQty));
  const sellTurnover = Math.max(0, Number(brokSell) * Number(brokQty));
  const totalTurnover = buyTurnover + sellTurnover;
  const brokerageFee =
    brokSegment === "DELIVERY"
      ? 0
      : Math.min(20, buyTurnover * 0.0003) + Math.min(20, sellTurnover * 0.0003);
  const stt =
    brokSegment === "DELIVERY" ? totalTurnover * 0.001 : sellTurnover * 0.00025;
  const exchangeFee = totalTurnover * 0.0000325;
  const sebiFee = totalTurnover * 0.000001;
  const stampDuty = brokSegment === "DELIVERY" ? buyTurnover * 0.00015 : buyTurnover * 0.00003;
  const gst = (brokerageFee + exchangeFee + sebiFee) * 0.18;
  const totalCharges = brokerageFee + stt + exchangeFee + sebiFee + stampDuty + gst;
  const brokGrossPnl = sellTurnover - buyTurnover;
  const brokNetPnl = brokGrossPnl - totalCharges;

  // P&L calculation
  const pnlInvested = Math.max(0, Number(pnlBuy) * Number(pnlQty));
  const pnlExitVal = Math.max(0, Number(pnlSell) * Number(pnlQty));
  const pnlGross = pnlExitVal - pnlInvested;
  const pnlRoi = pnlInvested > 0 ? (pnlGross / pnlInvested) * 100 : 0;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Financial Calculators</h1>
          <p className="page-subtitle">
            Interactive tools for SIP, CAGR, Compound Interest, Brokerage Estimation, and Trade P&L.
          </p>
        </div>
      </div>

      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "18px" }}>
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`btn ${activeTab === tab.id ? "btn-blue" : "btn-outline"}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "sip" && (
        <div className="split-grid">
          <div className="card">
            <h3 className="title">SIP Returns Calculator</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <div>
                <label style={{ fontSize: "12.5px", color: "var(--text-muted)" }}>Monthly Investment (₹)</label>
                <input type="number" min="100" className="input-field" value={sipMonthly} onChange={(e) => setSipMonthly(e.target.value)} />
              </div>
              <div>
                <label style={{ fontSize: "12.5px", color: "var(--text-muted)" }}>Expected Annual Return (%)</label>
                <input type="number" min="0" max="50" step="0.5" className="input-field" value={sipRate} onChange={(e) => setSipRate(e.target.value)} />
              </div>
              <div>
                <label style={{ fontSize: "12.5px", color: "var(--text-muted)" }}>Duration (Years)</label>
                <input type="number" min="1" max="50" className="input-field" value={sipYears} onChange={(e) => setSipYears(e.target.value)} />
              </div>
            </div>

            <div className="kpi-grid" style={{ marginTop: "16px", marginBottom: "12px" }}>
              <div><div className="kpi-label">Invested</div><strong>{formatINR(sipInvested)}</strong></div>
              <div><div className="kpi-label">Est. Returns</div><strong className="profit">{formatINR(sipGain)}</strong></div>
              <div><div className="kpi-label">Total Value</div><strong>{formatINR(sipTotalValue)}</strong></div>
            </div>

            <p style={{ fontSize: "12px", color: "var(--text-muted)", margin: 0 }}>
              <strong>Formula:</strong> M = P × [((1 + i)^n − 1) / i] × (1 + i), assuming constant monthly compounding.
            </p>
          </div>
          <div className="card" style={{ height: "320px" }}>
            <Doughnut
              data={{
                labels: ["Total Invested", "Estimated Returns"],
                datasets: [{ data: [sipInvested, sipGain], backgroundColor: ["#3B82F6", "#10B981"], borderWidth: 0 }],
              }}
              options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { labels: { color: legendColor } } } }}
            />
          </div>
        </div>
      )}

      {activeTab === "cagr" && (
        <div className="split-grid">
          <div className="card">
            <h3 className="title">CAGR Calculator</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <div>
                <label style={{ fontSize: "12.5px", color: "var(--text-muted)" }}>Initial Value (₹)</label>
                <input type="number" min="1" className="input-field" value={cagrInitial} onChange={(e) => setCagrInitial(e.target.value)} />
              </div>
              <div>
                <label style={{ fontSize: "12.5px", color: "var(--text-muted)" }}>Final Value (₹)</label>
                <input type="number" min="1" className="input-field" value={cagrFinal} onChange={(e) => setCagrFinal(e.target.value)} />
              </div>
              <div>
                <label style={{ fontSize: "12.5px", color: "var(--text-muted)" }}>Time Period (Years)</label>
                <input type="number" min="1" max="50" className="input-field" value={cagrYears} onChange={(e) => setCagrYears(e.target.value)} />
              </div>
            </div>
            <div style={{ marginTop: "16px" }}>
              <div className="kpi-label">Annualized CAGR</div>
              <div className={`kpi-value ${cagrPct >= 0 ? "profit" : "loss"}`}>{cagrPct.toFixed(2)}%</div>
            </div>
            <p style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "12px" }}>
              <strong>Formula:</strong> CAGR = ((Final / Initial)^(1 / Years) − 1) × 100. Assumes smooth annual compounding.
            </p>
          </div>
          <div className="card" style={{ height: "320px" }}>
            <Bar
              data={{
                labels: Array.from({ length: Math.min(20, Math.max(1, Number(cagrYears))) + 1 }, (_, y) => `Yr ${y}`),
                datasets: [{
                  label: "Projected Growth (₹)",
                  data: Array.from({ length: Math.min(20, Math.max(1, Number(cagrYears))) + 1 }, (_, y) =>
                    Number((Number(cagrInitial) * Math.pow(1 + cagrPct / 100, y)).toFixed(2))
                  ),
                  backgroundColor: "#3B82F6",
                  borderRadius: 6,
                }],
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { labels: { color: legendColor } } },
                scales: { x: { ticks: { color: tickColor }, grid: { color: gridColor } }, y: { ticks: { color: tickColor }, grid: { color: gridColor } } },
              }}
            />
          </div>
        </div>
      )}

      {activeTab === "compound" && (
        <div className="split-grid">
          <div className="card">
            <h3 className="title">Compound Interest Calculator</h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
              <div>
                <label style={{ fontSize: "12.5px", color: "var(--text-muted)" }}>Principal (₹)</label>
                <input type="number" min="1" className="input-field" value={ciPrincipal} onChange={(e) => setCiPrincipal(e.target.value)} />
              </div>
              <div>
                <label style={{ fontSize: "12.5px", color: "var(--text-muted)" }}>Annual Rate (%)</label>
                <input type="number" min="0" step="0.5" className="input-field" value={ciRate} onChange={(e) => setCiRate(e.target.value)} />
              </div>
              <div>
                <label style={{ fontSize: "12.5px", color: "var(--text-muted)" }}>Years</label>
                <input type="number" min="1" max="50" className="input-field" value={ciYears} onChange={(e) => setCiYears(e.target.value)} />
              </div>
              <div>
                <label style={{ fontSize: "12.5px", color: "var(--text-muted)" }}>Compounding</label>
                <select className="input-field" value={ciFreq} onChange={(e) => setCiFreq(Number(e.target.value))}>
                  <option value={1}>Annually (1x)</option>
                  <option value={4}>Quarterly (4x)</option>
                  <option value={12}>Monthly (12x)</option>
                </select>
              </div>
            </div>
            <div className="kpi-grid" style={{ marginTop: "16px", marginBottom: "10px" }}>
              <div><div className="kpi-label">Interest Earned</div><strong className="profit">{formatINR(ciInterest)}</strong></div>
              <div><div className="kpi-label">Final Amount</div><strong>{formatINR(ciTotal)}</strong></div>
            </div>
            <p style={{ fontSize: "12px", color: "var(--text-muted)", margin: 0 }}>
              <strong>Formula:</strong> A = P × (1 + r / n)^(n × t).
            </p>
          </div>
          <div className="card" style={{ height: "320px" }}>
            <Line
              data={{
                labels: Array.from({ length: Math.min(25, Math.max(1, Number(ciYears))) + 1 }, (_, t) => `Yr ${t}`),
                datasets: [{
                  label: "Compounded Value (₹)",
                  data: Array.from({ length: Math.min(25, Math.max(1, Number(ciYears))) + 1 }, (_, t) =>
                    Number((Number(ciPrincipal) * Math.pow(1 + Number(ciRate) / 100 / Number(ciFreq), Number(ciFreq) * t)).toFixed(2))
                  ),
                  borderColor: "#10B981",
                  backgroundColor: "rgba(16,185,129,0.16)",
                  fill: true,
                  tension: 0.3,
                }],
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { labels: { color: legendColor } } },
                scales: { x: { ticks: { color: tickColor }, grid: { color: gridColor } }, y: { ticks: { color: tickColor }, grid: { color: gridColor } } },
              }}
            />
          </div>
        </div>
      )}

      {activeTab === "brokerage" && (
        <div className="split-grid">
          <div className="card">
            <h3 className="title">Educational Brokerage & Charges Estimator</h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
              <div>
                <label style={{ fontSize: "12.5px", color: "var(--text-muted)" }}>Segment</label>
                <select className="input-field" value={brokSegment} onChange={(e) => setBrokSegment(e.target.value)}>
                  <option value="DELIVERY">Equity Delivery</option>
                  <option value="INTRADAY">Equity Intraday</option>
                </select>
              </div>
              <div>
                <label style={{ fontSize: "12.5px", color: "var(--text-muted)" }}>Quantity</label>
                <input type="number" min="1" className="input-field" value={brokQty} onChange={(e) => setBrokQty(e.target.value)} />
              </div>
              <div>
                <label style={{ fontSize: "12.5px", color: "var(--text-muted)" }}>Buy Price (₹)</label>
                <input type="number" min="0.05" step="0.05" className="input-field" value={brokBuy} onChange={(e) => setBrokBuy(e.target.value)} />
              </div>
              <div>
                <label style={{ fontSize: "12.5px", color: "var(--text-muted)" }}>Sell Price (₹)</label>
                <input type="number" min="0.05" step="0.05" className="input-field" value={brokSell} onChange={(e) => setBrokSell(e.target.value)} />
              </div>
            </div>
            <div className="kpi-grid" style={{ marginTop: "16px", marginBottom: "10px" }}>
              <div><div className="kpi-label">Est. Total Charges</div><strong>{formatINR(totalCharges)}</strong></div>
              <div><div className="kpi-label">Net P&L After Charges</div><strong className={brokNetPnl >= 0 ? "profit" : "loss"}>{formatINR(brokNetPnl)}</strong></div>
            </div>
            <p style={{ fontSize: "12px", color: "var(--text-muted)", margin: 0 }}>
              Educational NSE estimate (Brokerage ₹0 delivery / 0.03% capped ₹20 intraday + STT + Exchange + Stamp + 18% GST). Tradix simulated paper orders charge ₹0 real fees.
            </p>
          </div>
          <div className="card" style={{ height: "320px" }}>
            <Bar
              data={{
                labels: ["Brokerage", "STT", "Exchange+SEBI", "Stamp Duty", "GST (18%)"],
                datasets: [{
                  label: "Estimated Fee (₹)",
                  data: [brokerageFee, stt, exchangeFee + sebiFee, stampDuty, gst].map((x) => Number(x.toFixed(2))),
                  backgroundColor: ["#3B82F6", "#F59E0B", "#8B5CF6", "#06B6D4", "#EF4444"],
                  borderRadius: 6,
                }],
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { labels: { color: legendColor } } },
                scales: { x: { ticks: { color: tickColor }, grid: { color: gridColor } }, y: { ticks: { color: tickColor }, grid: { color: gridColor } } },
              }}
            />
          </div>
        </div>
      )}

      {activeTab === "pnl" && (
        <div className="split-grid">
          <div className="card">
            <h3 className="title">Trade Profit & Loss Calculator</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <div>
                <label style={{ fontSize: "12.5px", color: "var(--text-muted)" }}>Buy Price (₹)</label>
                <input type="number" min="0.05" step="0.05" className="input-field" value={pnlBuy} onChange={(e) => setPnlBuy(e.target.value)} />
              </div>
              <div>
                <label style={{ fontSize: "12.5px", color: "var(--text-muted)" }}>Sell Price (₹)</label>
                <input type="number" min="0.05" step="0.05" className="input-field" value={pnlSell} onChange={(e) => setPnlSell(e.target.value)} />
              </div>
              <div>
                <label style={{ fontSize: "12.5px", color: "var(--text-muted)" }}>Quantity</label>
                <input type="number" min="1" step="1" className="input-field" value={pnlQty} onChange={(e) => setPnlQty(e.target.value)} />
              </div>
            </div>
            <div className="kpi-grid" style={{ marginTop: "16px", marginBottom: "10px" }}>
              <div><div className="kpi-label">Gross P&L</div><strong className={pnlGross >= 0 ? "profit" : "loss"}>{formatINR(pnlGross)}</strong></div>
              <div><div className="kpi-label">Return on Capital</div><strong className={pnlRoi >= 0 ? "profit" : "loss"}>{pnlRoi.toFixed(2)}%</strong></div>
            </div>
            <p style={{ fontSize: "12px", color: "var(--text-muted)", margin: 0 }}>
              <strong>Formula:</strong> Gross P&L = (Sell Price − Buy Price) × Quantity; ROI % = (Gross P&L / Buy Value) × 100.
            </p>
          </div>
          <div className="card" style={{ height: "320px" }}>
            <Bar
              data={{
                labels: ["Buy Value", "Exit Value", "Gross P&L"],
                datasets: [{
                  label: "Amount (₹)",
                  data: [pnlInvested, pnlExitVal, pnlGross],
                  backgroundColor: ["#3B82F6", "#10B981", pnlGross >= 0 ? "#10B981" : "#EF4444"],
                  borderRadius: 6,
                }],
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { labels: { color: legendColor } } },
                scales: { x: { ticks: { color: tickColor }, grid: { color: gridColor } }, y: { ticks: { color: tickColor }, grid: { color: gridColor } } },
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default CalculatorsView;
