const express = require('express');
const logger = require('./middleware/logger');
const studentRoutes = require('./routes/studentRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Built-in middleware to parse JSON request bodies
app.use(express.json());

// Custom Logger Middleware
app.use(logger);

// Root route for quick health / API verification
app.get('/', (req, res) => {
  res.status(200).json({
    message: 'Welcome to Student Management REST API',
    endpoints: {
      getAllStudents: 'GET /students',
      getStudentById: 'GET /students/:id',
      createStudent: 'POST /students',
      updateStudent: 'PUT /students/:id',
      deleteStudent: 'DELETE /students/:id'
    }
  });
});

// Modular routing for student endpoints
app.use('/students', studentRoutes);

// 404 Route Handler for undefined routes
app.use((req, res, next) => {
  res.status(404).json({
    message: 'Route not found'
  });
});

// Centralized Error Handling Middleware (500)
app.use((err, req, res, next) => {
  console.error('Server Error:', err.stack || err.message);
  res.status(500).json({
    message: 'Internal Server Error',
    error: err.message
  });
});

// Start Express server only when run directly
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
}

module.exports = app;
