const { INITIAL_VIRTUAL_BALANCE_PAISE } = require("../config/env");
const { HoldingsModel } = require("../model/HoldingsModel");
const { PortfolioSnapshotModel } = require("../model/PortfolioSnapshotModel");
const { ensureWalletInitialized } = require("./walletService");
const marketDataService = require("./marketDataService");
const { toPaise, toRupees } = require("../utils/money");

function computeValuation(wallet, holdings) {
  let investedPaise = 0;
  let holdingsValuePaise = 0;
  let dayPnlPaise = 0;
  let prevHoldingsValuePaise = 0;

  const stockRows = holdings.map((holding) => {
    const quote = marketDataService.getStockQuote(holding.name);
    const currentPrice = quote ? quote.price : holding.price;
    const prevClose = quote ? quote.prevClose : currentPrice;
    const sector = quote ? quote.sector : holding.sector || "General";

    const avgPaise = holding.avgPaise !== undefined ? holding.avgPaise : toPaise(holding.avg);
    const currentPricePaise = toPaise(currentPrice);
    const prevClosePaise = toPaise(prevClose);

    const stockInvestedPaise = avgPaise * holding.qty;
    const stockCurrentPaise = currentPricePaise * holding.qty;
    const stockPrevPaise = prevClosePaise * holding.qty;
    const unrealizedPaise = stockCurrentPaise - stockInvestedPaise;
    const stockDayPnlPaise = stockCurrentPaise - stockPrevPaise;

    investedPaise += stockInvestedPaise;
    holdingsValuePaise += stockCurrentPaise;
    prevHoldingsValuePaise += stockPrevPaise;
    dayPnlPaise += stockDayPnlPaise;

    const unrealizedPct =
      stockInvestedPaise > 0
        ? Number(((unrealizedPaise / stockInvestedPaise) * 100).toFixed(2))
        : 0;

    return {
      symbol: holding.name,
      companyName: quote ? quote.name : holding.name,
      sector,
      qty: holding.qty,
      reservedQty: holding.reservedQty || 0,
      avgCost: toRupees(avgPaise),
      currentPrice,
      investedPaise: stockInvestedPaise,
      currentValuePaise: stockCurrentPaise,
      invested: toRupees(stockInvestedPaise),
      currentValue: toRupees(stockCurrentPaise),
      unrealizedPnl: toRupees(unrealizedPaise),
      unrealizedPnlPercent: unrealizedPct,
      dayPnl: toRupees(stockDayPnlPaise),
      dayChangePercent: quote ? quote.changePercent : 0,
    };
  });

  const cashBalancePaise = wallet.balancePaise;
  const totalAccountValuePaise = cashBalancePaise + holdingsValuePaise;
  const unrealizedPnlPaise = holdingsValuePaise - investedPaise;
  const realizedPnlPaise = wallet.realizedPnlPaise || 0;

  return {
    stockRows,
    investedPaise,
    holdingsValuePaise,
    prevHoldingsValuePaise,
    dayPnlPaise,
    cashBalancePaise,
    totalAccountValuePaise,
    unrealizedPnlPaise,
    realizedPnlPaise,
  };
}

async function recordPortfolioSnapshot(userId) {
  const wallet = await ensureWalletInitialized(userId);
  const holdings = await HoldingsModel.find({ userId });

  const val = computeValuation(wallet, holdings);

  return PortfolioSnapshotModel.create({
    userId,
    totalAccountValuePaise: val.totalAccountValuePaise,
    holdingsValuePaise: val.holdingsValuePaise,
    investedPaise: val.investedPaise,
    cashBalancePaise: val.cashBalancePaise,
    unrealizedPnlPaise: val.unrealizedPnlPaise,
    realizedPnlPaise: val.realizedPnlPaise,
    recordedAt: new Date(),
  });
}

function buildInsights({ stockAllocation, sectorAllocation, cashRatioPercent, totalAccountValuePaise }) {
  const insights = [];

  if (stockAllocation.length === 0) {
    insights.push({
      level: "info",
      title: "100% Cash Position",
      detail: "You currently hold no equities. Place simulated trades to unlock allocation and concentration analysis.",
    });
    return insights;
  }

  const topStock = stockAllocation[0];
  if (topStock && topStock.weightPercent > 35) {
    insights.push({
      level: "warning",
      title: `High Single-Stock Concentration (${topStock.symbol})`,
      detail: `${topStock.symbol} accounts for ${topStock.weightPercent}% of your equity holdings. Spreading positions below 30% reduces single-stock risk.`,
    });
  } else if (stockAllocation.length >= 3) {
    insights.push({
      level: "good",
      title: "Balanced Equity Weighting",
      detail: `Your largest holding (${topStock.symbol}) is ${topStock.weightPercent}% of invested equity, keeping single-stock risk controlled.`,
    });
  }

  const topSector = sectorAllocation[0];
  if (topSector && topSector.weightPercent > 50 && sectorAllocation.length > 1) {
    insights.push({
      level: "warning",
      title: `Sector Skew Toward ${topSector.sector}`,
      detail: `${topSector.weightPercent}% of your equity portfolio is in ${topSector.sector}. Adding uncorrelated sectors improves diversification.`,
    });
  } else if (sectorAllocation.length >= 3) {
    insights.push({
      level: "good",
      title: `Multi-Sector Exposure (${sectorAllocation.length} Sectors)`,
      detail: `Your equity portfolio spans ${sectorAllocation.length} distinct sectors.`,
    });
  } else if (sectorAllocation.length === 1) {
    insights.push({
      level: "warning",
      title: "Single-Sector Exposure",
      detail: `All equity holdings are currently concentrated in ${topSector.sector}.`,
    });
  }

  if (totalAccountValuePaise > 0 && cashRatioPercent > 75) {
    insights.push({
      level: "info",
      title: "High Cash Reserve",
      detail: `${cashRatioPercent}% of your virtual capital remains uninvested in cash.`,
    });
  }

  return insights;
}

async function getPortfolioAnalytics(userId) {
  const [wallet, holdings] = await Promise.all([
    ensureWalletInitialized(userId),
    HoldingsModel.find({ userId }).sort({ name: 1 }),
  ]);

  const val = computeValuation(wallet, holdings);

  // Ensure at least one baseline snapshot exists
  let snapshots = await PortfolioSnapshotModel.find({ userId })
    .sort({ recordedAt: -1, _id: -1 })
    .limit(90);
  snapshots.reverse();

  if (snapshots.length === 0) {
    const initialSnap = await recordPortfolioSnapshot(userId);
    snapshots = [initialSnap];
  }

  const stockAllocation = val.stockRows
    .map((row) => ({
      ...row,
      weightPercent:
        val.holdingsValuePaise > 0
          ? Number(((row.currentValuePaise / val.holdingsValuePaise) * 100).toFixed(2))
          : 0,
    }))
    .sort((a, b) => b.weightPercent - a.weightPercent);

  const sectorMap = new Map();
  for (const row of stockAllocation) {
    const existing = sectorMap.get(row.sector) || {
      sector: row.sector,
      investedPaise: 0,
      currentValuePaise: 0,
      stockCount: 0,
    };
    existing.investedPaise += row.investedPaise;
    existing.currentValuePaise += row.currentValuePaise;
    existing.stockCount += 1;
    sectorMap.set(row.sector, existing);
  }

  const sectorAllocation = Array.from(sectorMap.values())
    .map((sec) => {
      const pnlPaise = sec.currentValuePaise - sec.investedPaise;
      return {
        sector: sec.sector,
        stockCount: sec.stockCount,
        invested: toRupees(sec.investedPaise),
        currentValue: toRupees(sec.currentValuePaise),
        pnl: toRupees(pnlPaise),
        pnlPercent:
          sec.investedPaise > 0
            ? Number(((pnlPaise / sec.investedPaise) * 100).toFixed(2))
            : 0,
        weightPercent:
          val.holdingsValuePaise > 0
            ? Number(((sec.currentValuePaise / val.holdingsValuePaise) * 100).toFixed(2))
            : 0,
      };
    })
    .sort((a, b) => b.weightPercent - a.weightPercent);

  const byPerformance = [...stockAllocation].sort(
    (a, b) => b.unrealizedPnlPercent - a.unrealizedPnlPercent
  );
  const bestPerformer = byPerformance.length > 0 ? byPerformance[0] : null;
  const worstPerformer =
    byPerformance.length > 0 ? byPerformance[byPerformance.length - 1] : null;

  // Herfindahl-Hirschman Index (0..10000) measures concentration
  const hhi = Math.round(
    stockAllocation.reduce((acc, s) => acc + s.weightPercent * s.weightPercent, 0)
  );
  const top1 = stockAllocation[0]?.weightPercent || 0;
  const top3 = Number(
    stockAllocation
      .slice(0, 3)
      .reduce((acc, s) => acc + s.weightPercent, 0)
      .toFixed(2)
  );
  let riskLevel = "Low";
  if (stockAllocation.length === 0) riskLevel = "None";
  else if (top1 > 45 || hhi > 3500) riskLevel = "High";
  else if (top1 > 25 || hhi > 2000) riskLevel = "Moderate";

  const availablePaise = Math.max(0, wallet.balancePaise - wallet.reservedPaise);
  const unrealizedPnlPercent =
    val.investedPaise > 0
      ? Number(((val.unrealizedPnlPaise / val.investedPaise) * 100).toFixed(2))
      : 0;
  const totalPnlPaise = val.unrealizedPnlPaise + val.realizedPnlPaise;
  const overallReturnPercent = Number(
    (((val.totalAccountValuePaise - INITIAL_VIRTUAL_BALANCE_PAISE) / INITIAL_VIRTUAL_BALANCE_PAISE) * 100).toFixed(2)
  );
  const dayPnlPercent =
    val.prevHoldingsValuePaise > 0
      ? Number(((val.dayPnlPaise / val.prevHoldingsValuePaise) * 100).toFixed(2))
      : 0;
  const cashRatioPercent =
    val.totalAccountValuePaise > 0
      ? Number(((val.cashBalancePaise / val.totalAccountValuePaise) * 100).toFixed(2))
      : 100;

  const history = snapshots.map((snap) => ({
    recordedAt: snap.recordedAt,
    label: new Date(snap.recordedAt).toLocaleString("en-IN", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }),
    totalAccountValue: toRupees(snap.totalAccountValuePaise),
    holdingsValue: toRupees(snap.holdingsValuePaise),
    invested: toRupees(snap.investedPaise),
    cashBalance: toRupees(snap.cashBalancePaise),
    returnPercent: Number(
      (((snap.totalAccountValuePaise - INITIAL_VIRTUAL_BALANCE_PAISE) / INITIAL_VIRTUAL_BALANCE_PAISE) * 100).toFixed(2)
    ),
  }));

  const benchmark = marketDataService.getBenchmarkHistory(14);
  const benchmarkComparison = {
    benchmarkName: "NIFTY 50 (Demo Feed)",
    isDemoData: true,
    portfolioReturnPercent: overallReturnPercent,
    benchmarkReturnPercent: benchmark.totalReturnPercent,
    alphaPercent: Number((overallReturnPercent - benchmark.totalReturnPercent).toFixed(2)),
    series: benchmark.series,
  };

  return {
    summary: {
      startingCapital: toRupees(INITIAL_VIRTUAL_BALANCE_PAISE),
      cashBalance: toRupees(val.cashBalancePaise),
      reservedMargin: toRupees(wallet.reservedPaise),
      availableCash: toRupees(availablePaise),
      totalInvested: toRupees(val.investedPaise),
      holdingsCurrentValue: toRupees(val.holdingsValuePaise),
      totalAccountValue: toRupees(val.totalAccountValuePaise),
      unrealizedPnl: toRupees(val.unrealizedPnlPaise),
      unrealizedPnlPercent,
      realizedPnl: toRupees(val.realizedPnlPaise),
      totalPnl: toRupees(totalPnlPaise),
      overallReturnPercent,
      dayPnl: toRupees(val.dayPnlPaise),
      dayPnlPercent,
      cashRatioPercent,
      holdingsCount: stockAllocation.length,
      sectorCount: sectorAllocation.length,
    },
    stockAllocation,
    sectorAllocation,
    bestPerformer,
    worstPerformer,
    concentration: {
      topStockSymbol: stockAllocation[0]?.symbol || null,
      topStockWeightPercent: top1,
      top3WeightPercent: top3,
      topSector: sectorAllocation[0]?.sector || null,
      topSectorWeightPercent: sectorAllocation[0]?.weightPercent || 0,
      herfindahlIndex: hhi,
      riskLevel,
    },
    diversificationInsights: buildInsights({
      stockAllocation,
      sectorAllocation,
      cashRatioPercent,
      totalAccountValuePaise: val.totalAccountValuePaise,
    }),
    history,
    benchmarkComparison,
  };
}

module.exports = {
  recordPortfolioSnapshot,
  getPortfolioAnalytics,
};
