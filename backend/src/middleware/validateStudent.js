/**
 * Request-body validation for creating / updating a student.
 * On success it places a clean, trimmed payload on `req.studentData`.
 * On failure it responds with 400 and a { field: message } map so the
 * frontend can show each message next to the right input.
 */
const AppError = require('../utils/AppError');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\+?[0-9\s\-()]{7,20}$/;
const ROLL_REGEX = /^[A-Za-z0-9\-_/]+$/;

const isBlank = (value) => value === undefined || value === null || String(value).trim() === '';

function validateStudent(req, res, next) {
  const body = req.body || {};
  const errors = {};

  // ----- roll_number (required) -----
  const rollNumber = isBlank(body.roll_number) ? '' : String(body.roll_number).trim();
  if (!rollNumber) errors.roll_number = 'Roll number is required';
  else if (rollNumber.length > 30) errors.roll_number = 'Roll number must be 30 characters or fewer';
  else if (!ROLL_REGEX.test(rollNumber)) {
    errors.roll_number = 'Roll number may contain only letters, digits, -, _ and /';
  }

  // ----- full_name (required) -----
  const fullName = isBlank(body.full_name) ? '' : String(body.full_name).trim();
  if (!fullName) errors.full_name = 'Full name is required';
  else if (fullName.length < 2) errors.full_name = 'Full name must be at least 2 characters';
  else if (fullName.length > 100) errors.full_name = 'Full name must be 100 characters or fewer';

  // ----- email (required, stored lower-case so uniqueness is case-insensitive) -----
  const email = isBlank(body.email) ? '' : String(body.email).trim().toLowerCase();
  if (!email) errors.email = 'Email is required';
  else if (email.length > 150) errors.email = 'Email must be 150 characters or fewer';
  else if (!EMAIL_REGEX.test(email)) errors.email = 'Enter a valid email address';

  // ----- phone (optional) -----
  let phone = null;
  if (!isBlank(body.phone)) {
    phone = String(body.phone).trim();
    if (!PHONE_REGEX.test(phone)) errors.phone = 'Enter a valid phone number (7-20 digits)';
  }

  // ----- department (required) -----
  const department = isBlank(body.department) ? '' : String(body.department).trim();
  if (!department) errors.department = 'Department is required';
  else if (department.length > 100) errors.department = 'Department must be 100 characters or fewer';

  // ----- year_of_study (required integer 1-6) -----
  const year = Number(body.year_of_study);
  if (isBlank(body.year_of_study)) errors.year_of_study = 'Year of study is required';
  else if (!Number.isInteger(year) || year < 1 || year > 6) {
    errors.year_of_study = 'Year of study must be a whole number between 1 and 6';
  }

  if (Object.keys(errors).length > 0) {
    return next(new AppError('Validation failed', 400, errors));
  }

  req.studentData = {
    roll_number: rollNumber,
    full_name: fullName,
    email,
    phone,
    department,
    year_of_study: year,
  };
  return next();
}

module.exports = validateStudent;
