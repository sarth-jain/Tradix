import React, { useState } from "react";

const FAQS = [
  {
    q: "Does Tradix use real money or connect to a live brokerage?",
    a: "No. Tradix is an educational paper trading and portfolio analytics platform. Every user starts with ₹1,00,000 in virtual capital, and no real money or live exchange execution is involved.",
  },
  {
    q: "Where do stock prices come from?",
    a: "Tradix uses a deterministic demo Indian stock market feed covering major NSE symbols (such as RELIANCE, TCS, HDFCBANK, INFY, and ICICIBANK). All demo quotes are transparently labeled as simulated feed data.",
  },
  {
    q: "How do pending limit orders affect my virtual wallet?",
    a: "When you place a BUY limit order below the current market price, the required cash is placed in reserved margin so you cannot overspend. Cancelling the pending order immediately releases those reserved funds.",
  },
  {
    q: "Can I reset my virtual portfolio if I want a fresh start?",
    a: "Yes. From the Funds / Wallet screen in your dashboard, you can reset your holdings and restore your virtual balance to ₹1,00,000.00 after explicit confirmation.",
  },
];

function FaqSection() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section className="container py-5">
      <div className="text-center mb-4">
        <span className="tradix-badge mb-2">FAQ</span>
        <h2 className="fw-bold mt-2">Frequently asked questions</h2>
      </div>

      <div className="mx-auto d-flex flex-column gap-3" style={{ maxWidth: "820px" }}>
        {FAQS.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div className="tradix-card p-3 p-md-4" key={item.q}>
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                className="w-100 d-flex justify-content-between align-items-center bg-transparent border-0 text-start p-0"
                style={{ color: "var(--text-primary)", fontWeight: 600, fontSize: "1rem" }}
                aria-expanded={isOpen}
              >
                <span>{item.q}</span>
                <i
                  className={`fa-solid ${isOpen ? "fa-chevron-up" : "fa-chevron-down"} ms-3`}
                  style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}
                ></i>
              </button>
              {isOpen && (
                <p className="mt-3 mb-0" style={{ fontSize: "0.94rem", color: "var(--text-muted)" }}>
                  {item.a}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default FaqSection;
