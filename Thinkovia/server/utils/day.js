const TZ = 'Asia/Kolkata';

// Returns the date in India as "YYYY-MM-DD"
export const dayKey = (date = new Date()) =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);

// Given "2026-11-22", returns "2026-11-21"
export const previousDayKey = (key) => {
  const d = new Date(`${key}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
};