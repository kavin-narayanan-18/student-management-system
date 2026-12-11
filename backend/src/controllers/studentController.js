/**
 * Student controller: all database access for the /api/students resource.
 * Every query is parameterised (`?` placeholders) so user input can never
 * alter the SQL statement.
 */
const { pool } = require('../config/db');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const COLUMNS = 'id, roll_number, full_name, email, phone, department, year_of_study, created_at, updated_at';

/** Parse the :id route parameter or throw a 400. */
function parseId(raw) {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) throw new AppError('Student id must be a positive integer', 400);
  return id;
}

/** Escape LIKE wildcards so a search for "100%" matches literally. */
const escapeLike = (text) => text.replace(/[\\%_]/g, '\\$&');

async function findById(id) {
  const [rows] = await pool.execute(`SELECT ${COLUMNS} FROM students WHERE id = ?`, [id]);
  return rows[0] || null;
}

// GET /api/students?search=&department=
exports.getStudents = asyncHandler(async (req, res) => {
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
  const department = typeof req.query.department === 'string' ? req.query.department.trim() : '';

  const conditions = [];
  const params = [];

  if (search) {
    const term = `%${escapeLike(search)}%`;
    conditions.push('(full_name LIKE ? OR email LIKE ? OR roll_number LIKE ?)');
    params.push(term, term, term);
  }
  if (department) {
    conditions.push('department = ?');
    params.push(department);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const [rows] = await pool.execute(
    `SELECT ${COLUMNS} FROM students ${where} ORDER BY created_at DESC, id DESC`,
    params
  );

  res.json({ success: true, count: rows.length, data: rows });
});

// GET /api/students/departments  -> distinct list used by the frontend filter
exports.getDepartments = asyncHandler(async (req, res) => {
  const [rows] = await pool.execute('SELECT DISTINCT department FROM students ORDER BY department ASC');
  res.json({ success: true, data: rows.map((row) => row.department) });
});

// GET /api/students/:id
exports.getStudentById = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  const student = await findById(id);
  if (!student) throw new AppError(`Student with id ${id} not found`, 404);
  res.json({ success: true, data: student });
});

// POST /api/students
exports.createStudent = asyncHandler(async (req, res) => {
  const s = req.studentData;
  // Duplicate email / roll number raise ER_DUP_ENTRY, mapped to 409 by errorHandler.
  const [result] = await pool.execute(
    `INSERT INTO students (roll_number, full_name, email, phone, department, year_of_study)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [s.roll_number, s.full_name, s.email, s.phone, s.department, s.year_of_study]
  );

  const student = await findById(result.insertId);
  res.status(201).json({ success: true, message: 'Student created successfully', data: student });
});

// PUT /api/students/:id
exports.updateStudent = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  const s = req.studentData;

  const [result] = await pool.execute(
    `UPDATE students
        SET roll_number = ?, full_name = ?, email = ?, phone = ?, department = ?, year_of_study = ?
      WHERE id = ?`,
    [s.roll_number, s.full_name, s.email, s.phone, s.department, s.year_of_study, id]
  );

  // `affectedRows` counts matched rows, so it is 0 only when the id does not exist.
  if (result.affectedRows === 0) throw new AppError(`Student with id ${id} not found`, 404);

  const student = await findById(id);
  res.json({ success: true, message: 'Student updated successfully', data: student });
});

// DELETE /api/students/:id
exports.deleteStudent = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  const [result] = await pool.execute('DELETE FROM students WHERE id = ?', [id]);
  if (result.affectedRows === 0) throw new AppError(`Student with id ${id} not found`, 404);
  res.json({ success: true, message: 'Student deleted successfully' });
});
