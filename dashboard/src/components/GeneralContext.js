import React, { useState } from "react";

import BuyActionWindow from "./BuyActionWindow";

const GeneralContext = React.createContext({
  openBuyWindow: () => {},
  openOrderWindow: () => {},
  closeBuyWindow: () => {},
  portfolioVersion: 0,
  triggerRefresh: () => {},
});

export const GeneralContextProvider = (props) => {
  const [isOrderWindowOpen, setIsOrderWindowOpen] = useState(false);
  const [selectedStockUID, setSelectedStockUID] = useState("");
  const [orderMode, setOrderMode] = useState("BUY");
  const [initialPrice, setInitialPrice] = useState(0);
  const [portfolioVersion, setPortfolioVersion] = useState(0);

  const handleOpenOrderWindow = (uid, mode = "BUY", price = 0) => {
    setSelectedStockUID(uid);
    setOrderMode(mode);
    setInitialPrice(price || 0);
    setIsOrderWindowOpen(true);
  };

  const handleCloseBuyWindow = () => {
    setIsOrderWindowOpen(false);
    setSelectedStockUID("");
  };

  const triggerRefresh = () => {
    setPortfolioVersion((v) => v + 1);
  };

  return (
    <GeneralContext.Provider
      value={{
        openBuyWindow: (uid, price) => handleOpenOrderWindow(uid, "BUY", price),
        openOrderWindow: handleOpenOrderWindow,
        closeBuyWindow: handleCloseBuyWindow,
        portfolioVersion,
        triggerRefresh,
      }}
    >
      {props.children}
      {isOrderWindowOpen && (
        <BuyActionWindow
          uid={selectedStockUID}
          initialMode={orderMode}
          initialPrice={initialPrice}
        />
      )}
    </GeneralContext.Provider>
  );
};

export default GeneralContext;
