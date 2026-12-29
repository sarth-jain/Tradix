import React from "react";
import Hero from "./Hero";
import Features from "./Features";
import PaperTradingSection from "./PaperTradingSection";
import AnalyticsAndAiSection from "./AnalyticsAndAiSection";
import FaqSection from "./FaqSection";
import OpenAccount from "../OpenAccount";

function HomePage() {
  return (
    <main>
      <Hero />
      <Features />
      <PaperTradingSection />
      <AnalyticsAndAiSection />
      <FaqSection />
      <OpenAccount />
    </main>
  );
}

export default HomePage;
