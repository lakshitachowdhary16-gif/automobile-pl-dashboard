export const formatCrore = (value: number) =>
  `₹${Math.round(value).toLocaleString('en-IN')} Cr`;

export const formatPercent = (value: number, digits = 1) => `${value.toFixed(digits)}%`;

export const formatSignedPercent = (value: number, digits = 1) =>
  `${value >= 0 ? '+' : ''}${value.toFixed(digits)}%`;

export const formatBps = (value: number) => `${value >= 0 ? '+' : ''}${Math.round(value)} bps`;

export const formatCurrencyUnit = (value: number) => `₹${Math.round(value).toLocaleString('en-IN')}`;

export const variancePct = (next: number, base: number) => {
  if (!Number.isFinite(base) || Math.abs(base) < 0.0001) return 0;
  return ((next - base) / Math.abs(base)) * 100;
};
