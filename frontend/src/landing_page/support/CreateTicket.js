import React from "react";
import { Link } from "react-router-dom";

const categories = [
  {
    title: "Account & Authentication",
    icon: "fa-solid fa-user-shield",
    links: [
      { label: "Create Free Account", to: "/signup" },
      { label: "Login to Workspace", to: "/signup?mode=login" },
      { label: "About Tradix Platform", to: "/about" },
    ],
  },
  {
    title: "Virtual Wallet & Rules",
    icon: "fa-solid fa-wallet",
    links: [
      { label: "₹1,00,000 Initial Capital", to: "/pricing" },
      { label: "Market vs Limit Execution", to: "/pricing" },
      { label: "Resetting Your Portfolio", to: "/pricing" },
    ],
  },
  {
    title: "Platform Modules",
    icon: "fa-solid fa-layer-group",
    links: [
      { label: "Tradix Terminal Overview", to: "/product" },
      { label: "Portfolio Analytics", to: "/product" },
      { label: "Market Explorer (Demo Feed)", to: "/product" },
    ],
  },
];

function CreateTicket({ query = "" }) {
  const term = query.trim().toLowerCase();
  const results = categories.map(category => ({
    ...category,
    links: category.links.filter(link => (category.title + " " + link.label).toLowerCase().includes(term)),
  })).filter(category => category.links.length);
  return (
    <div className="container py-5">
      <h2 className="fw-bold mb-4">Browse Help Topics</h2>
      <div className="row g-4">
        {!results.length && <p role="status">No matching topics. Try “wallet” or “account”.</p>}
        {results.map((cat) => (
          <div className="col-md-4" key={cat.title}>
            <div className="tradix-card p-4 h-100">
              <h5 className="fw-bold mb-3">
                <i className={`${cat.icon} me-2`} style={{ color: "var(--accent-secondary)" }}></i>
                {cat.title}
              </h5>
              <div className="d-flex flex-column gap-2">
                {cat.links.map((item) => (
                  <Link
                    key={item.label}
                    to={item.to}
                    style={{ textDecoration: "none", color: "var(--accent-secondary)" }}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default CreateTicket;
