const express = require('express');
const controller = require('../controllers/studentController');
const validateStudent = require('../middleware/validateStudent');

const router = express.Router();

router.get('/', controller.getStudents);
// Must be declared before '/:id' or "departments" would be treated as an id.
router.get('/departments', controller.getDepartments);
router.get('/:id', controller.getStudentById);
router.post('/', validateStudent, controller.createStudent);
router.put('/:id', validateStudent, controller.updateStudent);
router.delete('/:id', controller.deleteStudent);

module.exports = router;
