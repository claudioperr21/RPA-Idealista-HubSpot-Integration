class IntegrationError extends Error {
  constructor(message, meta = {}) { super(message); this.meta = meta; }
}
module.exports = { IntegrationError };
