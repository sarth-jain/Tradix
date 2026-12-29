import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import apiClient from "../api/client";

function getTileColors(changePercent) {
  if (changePercent >= 2) {
    return { bg: "rgba(16, 185, 129, 0.35)", border: "#10B981" };
  }
  if (changePercent > 0) {
    return { bg: "rgba(16, 185, 129, 0.18)", border: "rgba(16, 185, 129, 0.6)" };
  }
  if (changePercent <= -1.5) {
    return { bg: "rgba(239, 68, 68, 0.35)", border: "#EF4444" };
  }
  if (changePercent < 0) {
    return { bg: "rgba(239, 68, 68, 0.18)", border: "rgba(239, 68, 68, 0.6)" };
  }
  return { bg: "var(--bg-elevated)", border: "var(--border-color)" };
}

const HeatmapView = () => {
  const [heatmap, setHeatmap] = useState({ groups: [], sectors: [] });
  const [selectedSector, setSelectedSector] = useState("all");
  const [hoveredStock, setHoveredStock] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    apiClient
      .get("/api/market/heatmap", { params: { sector: selectedSector } })
      .then((res) => setHeatmap(res.data || { groups: [], sectors: [] }))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [selectedSector]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Market Heatmap (Demo Feed)</h1>
          <p className="page-subtitle">
            Block size scaled by Market Capitalization (₹ Cr). Green indicates gains; red indicates losses.
          </p>
        </div>
        <span className="demo-chip">Sized by Market Cap (₹ Cr)</span>
      </div>

      <div className="card" style={{ marginBottom: "18px", display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
        <button
          type="button"
          className={`btn ${selectedSector === "all" ? "btn-blue" : "btn-outline"}`}
          onClick={() => setSelectedSector("all")}
        >
          All Sectors
        </button>
        {(heatmap.sectors || []).map((sec) => (
          <button
            key={sec}
            type="button"
            className={`btn ${selectedSector === sec ? "btn-blue" : "btn-outline"}`}
            onClick={() => setSelectedSector(sec)}
          >
            {sec}
          </button>
        ))}
      </div>

      {hoveredStock && (
        <div
          className="card"
          style={{
            marginBottom: "16px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "12px",
            padding: "12px 18px",
          }}
        >
          <div>
            <strong>{hoveredStock.symbol}</strong> — {hoveredStock.name} ({hoveredStock.sector})
          </div>
          <div style={{ display: "flex", gap: "16px", fontSize: "13.5px" }}>
            <span>Price: <strong>₹{hoveredStock.price.toFixed(2)}</strong></span>
            <span className={hoveredStock.isDown ? "loss" : "profit"}>
              Change: <strong>{hoveredStock.changePercent >= 0 ? "+" : ""}{hoveredStock.changePercent}%</strong>
            </span>
            <span>M.Cap: <strong>₹{hoveredStock.marketCapCr.toLocaleString("en-IN")} Cr</strong></span>
          </div>
        </div>
      )}

      {loading ? (
        <div className="card skeleton" style={{ height: "320px" }} />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {(heatmap.groups || []).map((group) => (
            <div className="card" key={group.sector}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                <h3 style={{ margin: 0, fontSize: "15.5px" }}>{group.sector}</h3>
                <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>
                  Sector Cap: ₹{group.totalMarketCapCr.toLocaleString("en-IN")} Cr
                </span>
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
                {group.stocks.map((s) => {
                  const palette = getTileColors(s.changePercent);
                  const weightGrow = Math.max(1, Math.round(Math.sqrt(s.marketCapCr / 40000)));

                  return (
                    <button
                      key={s.symbol}
                      type="button"
                      onClick={() => navigate(`/stocks/${s.symbol}`)}
                      onMouseEnter={() => setHoveredStock(s)}
                      onFocus={() => setHoveredStock(s)}
                      aria-label={`${s.symbol}, ${s.sector}, price ${s.price} rupees, change ${s.changePercent} percent, market cap ${s.marketCapCr} crore`}
                      style={{
                        flex: `${weightGrow} 1 155px`,
                        minHeight: "94px",
                        padding: "12px",
                        borderRadius: "10px",
                        backgroundColor: palette.bg,
                        border: `1px solid ${palette.border}`,
                        color: "var(--text-primary)",
                        textAlign: "left",
                        cursor: "pointer",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        transition: "transform 0.15s ease",
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
                        <strong style={{ fontSize: "14px" }}>{s.symbol}</strong>
                        <span
                          className={s.isDown ? "loss" : "profit"}
                          style={{ fontWeight: 700, fontSize: "13px" }}
                        >
                          {s.isDown ? "▼" : "▲"} {s.changePercent >= 0 ? "+" : ""}
                          {s.changePercent}%
                        </span>
                      </div>
                      <div style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
                        ₹{s.price.toFixed(2)} · ₹{(s.marketCapCr / 1000).toFixed(0)}k Cr
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default HeatmapView;
