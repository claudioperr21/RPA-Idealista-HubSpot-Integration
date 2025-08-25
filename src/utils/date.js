function toISO(input) {
  if (!input) return null;
  // Expect "dd/mm/yyyy hh:mm:ss" or "dd/mm/yyyy"
  const m = String(input).match(/^(\d{2})\/(\d{2})\/(\d{4})/);
  if (m) return `${m[3]}-${m[2]}-${m[1]}`;
  const d = new Date(input);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString().slice(0,10);
}
module.exports = { toISO };
