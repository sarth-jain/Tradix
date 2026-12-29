import React, { useState } from "react";
import { Route, Routes } from "react-router-dom";

import Apps from "./Apps";
import Funds from "./Funds";
import HeatmapView from "./HeatmapView";
import Holdings from "./Holdings";
import MarketsView from "./MarketsView";
import Orders from "./Orders";
import PaperTradingView from "./PaperTradingView";
import Positions from "./Positions";
import ScreenerView from "./ScreenerView";
import SettingsView from "./SettingsView";
import Sidebar from "./Sidebar";
import StockDetailView from "./StockDetailView";
import Summary from "./Summary";
import TopBar from "./TopBar";
import UpcomingModuleCard from "./UpcomingModuleCard";
import WatchlistsView from "./WatchlistsView";
import { GeneralContextProvider } from "./GeneralContext";

const Dashboard = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <GeneralContextProvider>
      <div className="app-shell">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <div className="main-area">
          <TopBar onToggleSidebar={() => setSidebarOpen((prev) => !prev)} />

          <main className="content-wrapper">
            <Routes>
              <Route exact path="/" element={<Summary />} />
              <Route path="/markets" element={<MarketsView />} />
              <Route path="/stocks/:symbol" element={<StockDetailView />} />
              <Route path="/trade" element={<PaperTradingView />} />
              <Route path="/orders" element={<Orders />} />
              <Route path="/holdings" element={<Holdings />} />
              <Route path="/positions" element={<Positions />} />
              <Route path="/funds" element={<Funds />} />
              <Route path="/settings" element={<SettingsView />} />
              <Route path="/apps" element={<Apps />} />
              <Route path="/watchlists" element={<WatchlistsView />} />
              <Route path="/screener" element={<ScreenerView />} />
              <Route path="/heatmap" element={<HeatmapView />} />
              <Route
                path="/alerts"
                element={
                  <UpcomingModuleCard
                    title="Smart Price Alerts"
                    phase="Phase 6"
                    description="Set above/below target price alerts evaluated by background jobs with duplicate-safe notifications."
                  />
                }
              />
              <Route
                path="/journal"
                element={
                  <UpcomingModuleCard
                    title="Personal Trading Journal"
                    phase="Phase 6"
                    description="Log entry/exit reasons, strategy tags, notes, and track win-rate metrics."
                  />
                }
              />
              <Route
                path="/calculators"
                element={
                  <UpcomingModuleCard
                    title="Financial Calculators"
                    phase="Phase 6"
                    description="Interactive SIP, CAGR, compound interest, brokerage, and P&L calculators with charts."
                  />
                }
              />
              <Route
                path="/ai"
                element={
                  <UpcomingModuleCard
                    title="Tradix AI Financial Assistant"
                    phase="Phase 7"
                    description="Consent-gated portfolio explanations and beginner-friendly market education assistant."
                  />
                }
              />
            </Routes>
          </main>
        </div>
      </div>
    </GeneralContextProvider>
  );
};

export default Dashboard;
