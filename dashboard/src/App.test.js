import React from "react";
import "@testing-library/jest-dom";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import CalculatorsView from "./components/CalculatorsView";
import Sidebar from "./components/Sidebar";

jest.mock("./context/ThemeContext", () => ({
  useTheme: () => ({ theme: "dark", toggleTheme: jest.fn() }),
}));

jest.mock("react-chartjs-2", () => ({
  Doughnut: () => <div data-testid="mock-doughnut" />,
  Line: () => <div data-testid="mock-line" />,
  Bar: () => <div data-testid="mock-bar" />,
}));

describe("Tradix Dashboard Responsive & Calculator Components", () => {
  it("renders Sidebar navigation routes and toggles mobile drawer class", () => {
    const onClose = jest.fn();
    const { container } = render(
      <MemoryRouter>
        <Sidebar isOpen={true} onClose={onClose} />
      </MemoryRouter>
    );

    const aside = container.querySelector("aside.sidebar");
    expect(aside).toHaveClass("open");
    expect(screen.getByText("Overview")).toBeInTheDocument();
    expect(screen.getByText("Paper Trading")).toBeInTheDocument();
    expect(screen.getByText("Stock Screener")).toBeInTheDocument();
    expect(screen.getByText("Tradix AI")).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText("Close navigation menu"));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("renders Financial Calculators and switches between SIP and P&L tabs", () => {
    render(<CalculatorsView />);

    expect(screen.getByText("SIP Returns Calculator")).toBeInTheDocument();
    expect(screen.getByTestId("mock-doughnut")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Profit & Loss" }));
    expect(screen.getByText("Trade Profit & Loss Calculator")).toBeInTheDocument();
    expect(screen.getByTestId("mock-bar")).toBeInTheDocument();
  });
});
