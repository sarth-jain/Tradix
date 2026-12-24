/**
 * Monetary utilities using integer paise (1 INR = 100 paise)
 * to prevent floating-point rounding errors in wallet & P&L math.
 */

function toPaise(rupees) {
  const num = Number(rupees);
  if (!Number.isFinite(num)) {
    throw new Error("Invalid monetary amount.");
  }
  return Math.round(num * 100);
}

function toRupees(paise) {
  const num = Number(paise);
  if (!Number.isFinite(num)) {
    return 0;
  }
  return Number((num / 100).toFixed(2));
}

module.exports = {
  toPaise,
  toRupees,
};
