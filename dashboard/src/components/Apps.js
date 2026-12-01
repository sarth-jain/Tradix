import React from "react";

const appList = [
  {
    name: "Tradix Terminal",
    description: "Ultra-fast flagship trading platform. Web & mobile.",
    link: "https://tradix.tech/terminal",
    color: "#387ED1",
  },
  {
    name: "Tradix Console",
    description: "Central reports, analytics & tax backoffice.",
    link: "https://tradix.tech/console",
    color: "#F5A623",
  },
  {
    name: "Tradix Coin",
    description: "Direct zero-commission mutual funds & NPS.",
    link: "https://tradix.tech/coin",
    color: "#45B28D",
  },
  {
    name: "Tradix Academy",
    description: "Comprehensive stock market lessons & certifications.",
    link: "https://tradix.tech/academy",
    color: "#F05C5C",
  },
  {
    name: "Sensibull",
    description: "Options trading strategy builder & real-time analytics.",
    link: "https://sensibull.com",
    color: "#7B68EE",
  },
  {
    name: "Streak",
    description: "Algo trading, backtesting & scanners without coding.",
    link: "https://streak.tech",
    color: "#1ABC9C",
  },
];

const Apps = () => {
  return (
    <>
      <h3 className="title">Apps</h3>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: "20px",
          padding: "20px 0",
        }}
      >
        {appList.map((app, index) => (
          <a
            key={index}
            href={app.link}
            target="_blank"
            rel="noreferrer"
            style={{ textDecoration: "none", color: "inherit" }}
          >
            <div
              style={{
                border: "1px solid #e0e0e0",
                borderRadius: "8px",
                padding: "20px",
                display: "flex",
                alignItems: "center",
                gap: "15px",
                cursor: "pointer",
                transition: "box-shadow 0.2s",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.1)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.boxShadow = "none")
              }
            >
              <div
                style={{
                  width: "48px",
                  height: "48px",
                  borderRadius: "10px",
                  backgroundColor: app.color,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "white",
                  fontWeight: "bold",
                  fontSize: "18px",
                  flexShrink: 0,
                }}
              >
                {app.name[0]}
              </div>
              <div>
                <p style={{ margin: 0, fontWeight: "600", fontSize: "15px" }}>
                  {app.name}
                </p>
                <p style={{ margin: 0, color: "#888", fontSize: "13px" }}>
                  {app.description}
                </p>
              </div>
            </div>
          </a>
        ))}
      </div>
    </>
  );
};

export default Apps;