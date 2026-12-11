/**
 * Centralised error handling: 404 for unknown routes and one place that
 * converts every thrown error into a consistent JSON response.
 */
const AppError = require('../utils/AppError');

/** Reached only when no route matched. */
function notFound(req, res, next) {
  next(new AppError(`Route ${req.method} ${req.originalUrl} not found`, 404));
}

/** Translate MySQL duplicate-key errors into a field-level 409 response. */
function fromDuplicateEntry(err) {
  const message = err.sqlMessage || '';
  if (message.includes('uq_students_email')) {
    return new AppError('A student with this email already exists', 409, {
      email: 'This email is already registered',
    });
  }
  if (message.includes('uq_students_roll_number')) {
    return new AppError('A student with this roll number already exists', 409, {
      roll_number: 'This roll number is already registered',
    });
  }
  return new AppError('Duplicate entry: email or roll number already exists', 409);
}

// Express recognises error middleware by its 4-argument signature.
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  let error = err;

  if (err.code === 'ER_DUP_ENTRY') error = fromDuplicateEntry(err);
  else if (err.type === 'entity.parse.failed') error = new AppError('Invalid JSON in request body', 400);
  else if (err.type === 'entity.too.large') error = new AppError('Request body is too large', 413);

  const statusCode = error.statusCode || 500;
  const isServerError = statusCode >= 500;

  if (isServerError) console.error(err); // log unexpected failures only

  const payload = {
    success: false,
    // Never leak internal error text to clients in production.
    message: isServerError && process.env.NODE_ENV === 'production'
      ? 'Internal server error'
      : error.message || 'Internal server error',
  };
  if (error.details) payload.errors = error.details;

  res.status(statusCode).json(payload);
}

module.exports = { notFound, errorHandler };
