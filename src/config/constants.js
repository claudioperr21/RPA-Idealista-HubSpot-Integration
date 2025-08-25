module.exports = {
  ILC_MADRID: process.env.ILC_MADRID,
  ILC_BARCELONA: process.env.ILC_BARCELONA,
  RETRY_ATTEMPTS: Number(process.env.RETRY_ATTEMPTS || 3),
  CONCURRENCY: Number(process.env.CONCURRENCY || 3)
};
