import React from "react";
import { Link } from "react-router-dom";

const UpcomingModuleCard = ({ title, phase, description }) => {
  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{title}</h1>
          <p className="page-subtitle">{description}</p>
        </div>
        <span className="demo-chip">Scheduled · {phase}</span>
      </div>

      <div className="card empty-state">
        <h4>{title} is scheduled for {phase}</h4>
        <p style={{ maxWidth: "520px", margin: "0 auto 18px" }}>
          To keep Tradix accurate and never display fake placeholder data, this module is wired into
          the navigation shell and will be activated with live backend endpoints in {phase}.
        </p>
        <div style={{ display: "flex", justifyContent: "center", gap: "10px", flexWrap: "wrap" }}>
          <Link to="/trade" className="btn btn-green">
            Open Paper Trading
          </Link>
          <Link to="/markets" className="btn btn-outline">
            Explore Demo Markets
          </Link>
        </div>
      </div>
    </div>
  );
};

export default UpcomingModuleCard;
