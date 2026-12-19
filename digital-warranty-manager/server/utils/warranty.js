// All warranty maths is done on the server in UTC, using whole calendar days.
// Dates are stored as UTC midnight, so the result never depends on the server's time zone.

const DAY_MS = 24 * 60 * 60 * 1000;
export const EXPIRING_WINDOW_DAYS = 30;

export const startOfUtcDay = (date = new Date()) => {
  const d = new Date(date);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
};

// Adds calendar months and clamps to the last day of the target month.
// 31 Jan + 1 month = 28 Feb (29 Feb in a leap year), never 3 March.
export const addMonthsUtc = (date, months) => {
  const day = date.getUTCDate();
  const target = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + months, 1));
  const lastDay = new Date(
    Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)
  ).getUTCDate();
  target.setUTCDate(Math.min(day, lastDay));
  return target;
};

export const calculateExpiryDate = (purchaseDate, warrantyMonths) =>
  addMonthsUtc(startOfUtcDay(purchaseDate), warrantyMonths);

export const getDaysRemaining = (expiryDate, now = new Date()) =>
  Math.round((startOfUtcDay(expiryDate) - startOfUtcDay(now)) / DAY_MS);

// active: more than 30 days left | expiring: 0..30 days left (inclusive) | expired: past
export const getWarrantyStatus = (daysRemaining) => {
  if (daysRemaining < 0) return 'expired';
  if (daysRemaining <= EXPIRING_WINDOW_DAYS) return 'expiring';
  return 'active';
};

// Database ranges that match the status rules above (used for filtering and stats).
export const getStatusRanges = (now = new Date()) => {
  const today = startOfUtcDay(now);
  const windowEnd = new Date(today.getTime() + EXPIRING_WINDOW_DAYS * DAY_MS);
  return {
    today,
    windowEnd,
    active: { warrantyExpiryDate: { $gt: windowEnd } },
    expiring: { warrantyExpiryDate: { $gte: today, $lte: windowEnd } },
    expired: { warrantyExpiryDate: { $lt: today } },
  };
};
