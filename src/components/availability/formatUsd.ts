export function formatUsdClient(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

export function computeDepositClient(price: number) {
  const totalDeposit20Pct = Math.round(price * 0.2);
  return {
    dueAtSigning: 5000,
    totalDeposit20Pct,
    additionalAfter15DayReview: totalDeposit20Pct - 5000,
    dueAtClosing80Pct: price - totalDeposit20Pct,
  };
}
