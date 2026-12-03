const express = require('express');
const router = express.Router();
let students = require('../data/students');

// 1. GET /students - Get all students
router.get('/', (req, res) => {
  res.status(200).json(students);
});

// 2. GET /students/:id - Get student by ID
router.get('/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);

  // Validate ID format
  if (isNaN(id)) {
    return res.status(400).json({ message: 'Invalid student ID. ID must be a number.' });
  }

  const student = students.find((s) => s.id === id);

  if (!student) {
    return res.status(404).json({ message: 'Student not found' });
  }

  res.status(200).json(student);
});

// 3. POST /students - Create a new student
router.post('/', (req, res) => {
  const { name, course } = req.body || {};

  // Validate required fields
  if (!name || !course || typeof name !== 'string' || typeof course !== 'string' || !name.trim() || !course.trim()) {
    return res.status(400).json({
      message: 'Invalid input. Both "name" and "course" are required.'
    });
  }

  // Generate unique auto-incrementing ID
  const newId = students.length > 0 ? Math.max(...students.map((s) => s.id)) + 1 : 1;

  const newStudent = {
    id: newId,
    name: name.trim(),
    course: course.trim()
  };

  students.push(newStudent);

  res.status(201).json({
    message: 'New Student Created',
    student: newStudent
  });
});

// 4. PUT /students/:id - Update student by ID
router.put('/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);

  // Validate ID format
  if (isNaN(id)) {
    return res.status(400).json({ message: 'Invalid student ID. ID must be a number.' });
  }

  const studentIndex = students.findIndex((s) => s.id === id);

  if (studentIndex === -1) {
    return res.status(404).json({ message: 'Student not found' });
  }

  const { name, course } = req.body || {};

  // Validate that at least one field is provided for update
  const hasValidName = name && typeof name === 'string' && name.trim().length > 0;
  const hasValidCourse = course && typeof course === 'string' && course.trim().length > 0;

  if (!hasValidName && !hasValidCourse) {
    return res.status(400).json({
      message: 'Invalid input. Please provide a valid "name" or "course" to update.'
    });
  }

  if (hasValidName) {
    students[studentIndex].name = name.trim();
  }
  if (hasValidCourse) {
    students[studentIndex].course = course.trim();
  }

  res.status(200).json({
    message: 'Student updated successfully',
    student: students[studentIndex]
  });
});

// 5. DELETE /students/:id - Delete student by ID
router.delete('/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);

  // Validate ID format
  if (isNaN(id)) {
    return res.status(400).json({ message: 'Invalid student ID. ID must be a number.' });
  }

  const studentIndex = students.findIndex((s) => s.id === id);

  if (studentIndex === -1) {
    return res.status(404).json({ message: 'Student not found' });
  }

  const [deletedStudent] = students.splice(studentIndex, 1);

  res.status(200).json({
    message: 'Student deleted successfully',
    student: deletedStudent
  });
});

module.exports = router;
