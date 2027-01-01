import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const dashboard = process.env.REACT_APP_DASHBOARD_URL || "http://localhost:3001";
const samples = {
  RELIANCE: ["Reliance Industries", 1284.5, 1.44, [12,16,13,18,17,26,21,22,15,12,18,19,26,32,31,39,35,41,50,46,48,44,36,40,34,38,43,42,52,55,59,56,64,62,72,78,75,80,67,70,62,64,70,72,83,80,88,94]],
  TCS: ["Tata Consultancy Services", 4125.8, -0.78, [84,76,78,65,72,64,59,67,71,69,81,78,85,65,60,61,49,51,46,55,60,54,46,44,38,36,24,31,35,29,45,41,54,51,49,44,47,32,35,28,20,23,18,28,22,26,15,18]],
  INFY: ["Infosys", 1892.45, -1.60, [35,44,40,45,30,24,29,23,10,18,30,24,35,32,42,52,49,43,47,45,59,65,60,74,79,74,67,76,64,55,60,49,45,51,43,57,59,63,73,71,80,90,82,84,75,85,80,89]]
};

function QuotePreview() {
  const [symbol, select] = useState("RELIANCE");
  const [name, price, change, series] = samples[symbol];
  const color = change > 0 ? "#40e3b1" : "#ff8494";
  const path = series.map((value, i) => (i ? "L" : "M") + i * 10 + " " + (200 - value * 2)).join(" ");
  return <section className="quote-preview" aria-label="Illustrative market chart">
    <div className="quote-tabs">
      {Object.keys(samples).map(key => <button key={key} aria-pressed={key === symbol} onClick={() => select(key)}>{key}</button>)}
      <small>SIMULATED</small>
    </div>
    <div className="quote-name">{name} · NSE</div>
    <div className="quote-price">₹{price.toLocaleString("en-IN", {minimumFractionDigits:2})}
      <span style={{ color }}>{change > 0 ? "↗ +" : "↘ "}{change}% today</span>
    </div>
    <svg viewBox="-5 -5 480 230" role="img" aria-label={name + " sample price trend"}>
      <defs><linearGradient id="area" x2="0" y2="1"><stop stopColor={color} stopOpacity=".32"/><stop offset="1" stopColor={color} stopOpacity="0"/></linearGradient></defs>
      {[20,65,110,155,200].map(y => <path key={y} d={"M0 "+y+"h470"} stroke="#263746" strokeDasharray="4 5"/>)}
      <path d={path + "V200H0Z"} fill="url(#area)"/>
      <path d={path} fill="none" stroke={color} strokeWidth="3" strokeLinejoin="round"/>
      {series.map((v,i) => <rect key={i} x={i*10} y={222-v%25} width="6" height={v%25+4} fill={v>series[i-1] ? "#247568" : "#884653"}/>)}
      <circle cx="470" cy={200-series[series.length - 1]*2} r="5" fill={color}/>
    </svg>
    <div className="quote-caption"><span>30 days ago</span><span>Illustrative chart</span><span>Today</span></div>
  </section>;
}

export default function Hero() {
  const [preview, setPreview] = useState(false);
  const [error, setError] = useState("");
  async function tryDemo() {
    try {
      const response = await fetch("http://localhost:3002/api/auth/login", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "demo@tradix.in", password: "Demo@1234" })
      });
      if (!response.ok) throw new Error();
      const { token } = await response.json();
      window.location.assign("http://localhost:3001/#token=" + encodeURIComponent(token));
    } catch {
      setError("Demo unavailable. Check that the local API is running.");
    }
  }
  useEffect(() => {
    if (window.location.origin !== "http://localhost:3000") return;
    fetch("/preview.json").then(r => r.json()).then(data => setPreview(data.temporary === true)).catch(() => {});
  }, []);
  return <section className="launch">
    <div className="container launch-grid">
      <div>
        <div className="launch-label"><i className="fa-solid fa-chart-line"/> INDIAN STOCK SIMULATOR</div>
        <h1>Practice trading.<br/><span>Keep your cash.</span></h1>
        <p>Build a portfolio with ₹1,00,000 in virtual funds. Try an order, track your returns and review every decision with simulated NSE stocks.</p>
        <div className="d-flex gap-3 flex-wrap">
          <Link to="/signup" className="tradix-btn-primary">Start trading <i className="fa-solid fa-arrow-right"/></Link>
          {preview ? <button className="tradix-btn-outline" onClick={tryDemo}>Try the demo</button> : <a className="tradix-btn-outline" href={dashboard}>Open dashboard</a>}
        </div>
        {error && <div role="alert">{error}</div>}
        <small>{preview ? "Local demo · All accounts reset when the server stops." : "Free to use · No deposits or brokerage account needed"}</small>
      </div>
      <QuotePreview/>
    </div>
  </section>;
}
