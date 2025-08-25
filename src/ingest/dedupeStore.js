// Lightweight JSON ledger for idempotency
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DB_PATH = path.resolve('data/.ledger.json');

function load() {
  if (!fs.existsSync(DB_PATH)) return new Set();
  const arr = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
  return new Set(arr);
}
function save(set) {
  fs.writeFileSync(DB_PATH, JSON.stringify([...set], null, 2));
}
function hashKey(lead) {
  const base = `${lead.email}|${lead.leadDateISO}|${lead.ilc}`;
  return crypto.createHash('sha256').update(base).digest('hex');
}

const store = load();

function seen(lead) {
  const key = hashKey(lead);
  if (store.has(key)) return true;
  store.add(key);
  save(store);
  return false;
}

module.exports = { seen, hashKey };
