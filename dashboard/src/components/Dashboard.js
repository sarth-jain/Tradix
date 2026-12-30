import React, { useState } from "react";
import { Route, Routes } from "react-router-dom";

import AlertsView from "./AlertsView";
import Apps from "./Apps";
import CalculatorsView from "./CalculatorsView";
import Funds from "./Funds";
import HeatmapView from "./HeatmapView";
import Holdings from "./Holdings";
import JournalView from "./JournalView";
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
              <Route path="/alerts" element={<AlertsView />} />
              <Route path="/journal" element={<JournalView />} />
              <Route path="/calculators" element={<CalculatorsView />} />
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
