/**
 * Wraps an async route handler so any rejected promise is forwarded to
 * Express' error middleware. Removes repetitive try/catch blocks.
 */
module.exports = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);
