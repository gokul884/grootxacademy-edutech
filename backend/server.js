const express = require('express');
const cors = require('cors');
const path = require('path');
const { initDb } = require('./db');

const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const tutorRoutes = require('./routes/tutor');
const studentRoutes = require('./routes/student');
const reportsRoutes = require('./routes/reports');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/tutor', tutorRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/reports', reportsRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', app: 'Groot X Academy Portal API', timestamp: new Date() });
});

// Initialize database schema and start server
initDb()
  .then(() => {
    app.listen(PORT, () => {
      console.log('Groot X Academy Portal Backend running on http://localhost:' + PORT);
    });
  })
  .catch((err) => {
    console.error('Failed to initialize database:', err);
  });