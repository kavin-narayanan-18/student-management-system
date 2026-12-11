/**
 * Error type for failures we expect and want to report to the client
 * (validation problems, missing records, duplicates...).
 * The central error handler turns these into clean JSON responses.
 */
class AppError extends Error {
  constructor(message, statusCode = 500, details = undefined) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.details = details; // optional: e.g. a { field: message } map
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;
