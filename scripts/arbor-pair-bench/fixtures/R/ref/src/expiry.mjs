const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

// Marks every held reservation whose expiresAt has been reached as expired. Returns their ids, earliest expiry first (ties by id).
export function sweep({ reservations, clock }) {
  const now = clock.now();
  const due = reservations.records().filter((r) => r.status === 'held' && now >= r.expiresAt);
  due.sort((a, b) => a.expiresAt - b.expiresAt || cmp(a.id, b.id));
  for (const r of due) r.status = 'expired';
  return due.map((r) => r.id);
}
