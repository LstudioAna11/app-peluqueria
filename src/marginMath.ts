// 360studio: simulation, not accounting records.
export function parseMarginNumber(value: string): number | null {
  const normalized = value.trim().replace(',', '.');
  if (!/^\d{1,7}(?:\.\d{1,4})?$/.test(normalized)) return null;
  const n = Number(normalized);
  return Number.isFinite(n) && n >= 0 ? n : null;
}
export function estimateMargin(price: number, materials: number, extras: number, minutes: number | null, hourly: number | null) {
  if (![price, materials, extras].every(v => Number.isFinite(v) && v >= 0) || price <= 0) return null;
  if (minutes !== null && (!Number.isFinite(minutes) || minutes <= 0 || minutes > 1440)) return null;
  if (hourly !== null && (!Number.isFinite(hourly) || hourly < 0)) return null;
  const contribution = price - materials - extras;
  return { contribution, percentage: contribution / price * 100,
    perHour: minutes === null ? null : contribution * 60 / minutes,
    afterHourly: minutes === null || hourly === null ? null : contribution - hourly * minutes / 60 };
}
