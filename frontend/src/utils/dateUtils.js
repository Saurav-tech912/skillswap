/**
 * Pure date/time helpers for slot scheduling, formatting, and overlap checks.
 */

export function addMinutes(isoOrDate, minutes) {
  const date = new Date(isoOrDate);
  return new Date(date.getTime() + minutes * 60 * 1000);
}

export function formatDateTime(iso) {
  if (!iso) return '—';
  const date = new Date(iso);
  return date.toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatShortDate(iso) {
  if (!iso) return '—';
  const date = new Date(iso);
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function formatTimeRange(startIso, endIso) {
  if (!startIso || !endIso) return '—';
  const opts = { hour: 'numeric', minute: '2-digit' };
  const start = new Date(startIso).toLocaleTimeString('en-US', opts);
  const end = new Date(endIso).toLocaleTimeString('en-US', opts);
  return `${start} – ${end}`;
}

export function formatTransactionDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

/**
 * Returns true if two [start, end) intervals overlap.
 * Adjacent intervals (endA === startB) do NOT overlap.
 */
export function intervalsOverlap(startA, endA, startB, endB) {
  const a0 = new Date(startA).getTime();
  const a1 = new Date(endA).getTime();
  const b0 = new Date(startB).getTime();
  const b1 = new Date(endB).getTime();
  return a0 < b1 && b0 < a1;
}

/**
 * Helper used in seed generation and date inputs: returns ISO string offset from reference date.
 */
export function offsetDateIso(baseDate, { days = 0, hours = 0, minutes = 0 } = {}) {
  const d = new Date(baseDate);
  d.setSeconds(0, 0);
  const totalMs = ((days * 24 + hours) * 60 + minutes) * 60 * 1000;
  return new Date(d.getTime() + totalMs).toISOString();
}

export function toLocalDateInputValue(date = new Date()) {
  const d = new Date(date);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
