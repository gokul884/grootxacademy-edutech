const fs = require('fs');
const path = require('path');
const routesDir = path.join(__dirname, 'routes');

// --- 1. ADMIN.JS ---
const adminCode = `const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { run, get, all } = require('../db');
const { verifyToken, requireRole } = require('../middleware/auth');

router.use(verifyToken, requireRole('admin'));

// GET /api/admin/batches
router.get('/batches', async (req, res) => {
  try {
    const batches = await all(
      "SELECT b.*, u.name as tutor_name, u.email as tutor_email, " +
      "(SELECT COUNT(*) FROM users WHERE batch_id = b.id AND role = 'student') as student_count, " +
      "(SELECT COUNT(*) FROM class_sessions WHERE batch_id = b.id) as session_count " +
      "FROM batches b " +
      "LEFT JOIN users u ON b.tutor_id = u.id " +
      "ORDER BY b.id DESC"
    );
    res.json(batches);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch batches' });
  }
});

// POST /api/admin/batches
router.post('/batches', async (req, res) => {
  try {
    const { course_name, start_date, end_date, tutor_id } = req.body;
    if (!course_name || !start_date || !end_date) {
      return res.status(400).json({ error: 'Course name, start date, and end date are required' });
    }
    const result = await run(
      'INSERT INTO batches (course_name, start_date, end_date, tutor_id) VALUES (?, ?, ?, ?)',
      [course_name, start_date, end_date, tutor_id || null]
    );
    const newBatch = await get(
      'SELECT b.*, u.name as tutor_name FROM batches b LEFT JOIN users u ON b.tutor_id = u.id WHERE b.id = ?',
      [result.id]
    );
    res.status(201).json(newBatch);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create batch' });
  }
});

// PUT /api/admin/batches/:id
router.put('/batches/:id', async (req, res) => {
  try {
    const { course_name, start_date, end_date, tutor_id } = req.body;
    await run(
      'UPDATE batches SET course_name = ?, start_date = ?, end_date = ?, tutor_id = ? WHERE id = ?',
      [course_name, start_date, end_date, tutor_id || null, req.params.id]
    );
    const updated = await get(
      'SELECT b.*, u.name as tutor_name FROM batches b LEFT JOIN users u ON b.tutor_id = u.id WHERE b.id = ?',
      [req.params.id]
    );
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update batch' });
  }
});

// DELETE /api/admin/batches/:id
router.delete('/batches/:id', async (req, res) => {
  try {
    await run('DELETE FROM batches WHERE id = ?', [req.params.id]);
    res.json({ message: 'Batch deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete batch' });
  }
});

// GET /api/admin/users
router.get('/users', async (req, res) => {
  try {
    const { role } = req.query;
    let query =
      "SELECT u.id, u.name, u.email, u.role, u.batch_id, u.created_at, b.course_name as batch_name " +
      "FROM users u " +
      "LEFT JOIN batches b ON u.batch_id = b.id";
    const params = [];
    if (role) {
      query += ' WHERE u.role = ?';
      params.push(role);
    }
    query += ' ORDER BY u.id DESC';

    const users = await all(query, params);
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// POST /api/admin/users
router.post('/users', async (req, res) => {
  try {
    const { name, email, password, role, batch_id } = req.body;
    if (!name || !email || !password || !role) {
      return res.status(400).json({ error: 'Name, email, password, and role are required' });
    }

    const existing = await get('SELECT id FROM users WHERE email = ?', [email]);
    if (existing) {
      return res.status(400).json({ error: 'User with this email already exists' });
    }

    const passHash = await bcrypt.hash(password, 10);
    const result = await run(
      'INSERT INTO users (name, email, password, role, batch_id) VALUES (?, ?, ?, ?, ?)',
      [name, email, passHash, role, role === 'student' ? (batch_id || null) : null]
    );

    const newUser = await get(
      'SELECT u.id, u.name, u.email, u.role, u.batch_id, b.course_name as batch_name FROM users u LEFT JOIN batches b ON u.batch_id = b.id WHERE u.id = ?',
      [result.id]
    );
    res.status(201).json(newUser);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create user' });
  }
});

// PUT /api/admin/users/:id
router.put('/users/:id', async (req, res) => {
  try {
    const { name, email, password, role, batch_id } = req.body;
    if (password && password.trim() !== '') {
      const passHash = await bcrypt.hash(password, 10);
      await run(
        'UPDATE users SET name = ?, email = ?, password = ?, role = ?, batch_id = ? WHERE id = ?',
        [name, email, passHash, role, role === 'student' ? (batch_id || null) : null, req.params.id]
      );
    } else {
      await run(
        'UPDATE users SET name = ?, email = ?, role = ?, batch_id = ? WHERE id = ?',
        [name, email, role, role === 'student' ? (batch_id || null) : null, req.params.id]
      );
    }
    const updated = await get(
      'SELECT u.id, u.name, u.email, u.role, u.batch_id, b.course_name as batch_name FROM users u LEFT JOIN batches b ON u.batch_id = b.id WHERE u.id = ?',
      [req.params.id]
    );
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update user' });
  }
});

// DELETE /api/admin/users/:id
router.delete('/users/:id', async (req, res) => {
  try {
    await run('DELETE FROM users WHERE id = ?', [req.params.id]);
    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

// GET /api/admin/sessions
router.get('/sessions', async (req, res) => {
  try {
    const { batch_id } = req.query;
    let query =
      "SELECT cs.*, b.course_name, u.name as tutor_name " +
      "FROM class_sessions cs " +
      "JOIN batches b ON cs.batch_id = b.id " +
      "LEFT JOIN users u ON b.tutor_id = u.id";
    const params = [];
    if (batch_id) {
      query += ' WHERE cs.batch_id = ?';
      params.push(batch_id);
    }
    query += ' ORDER BY cs.date ASC, cs.time ASC';

    const sessions = await all(query, params);
    res.json(sessions);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch sessions' });
  }
});

// POST /api/admin/sessions
router.post('/sessions', async (req, res) => {
  try {
    const { batch_id, date, time, title, status } = req.body;
    if (!batch_id || !date || !time) {
      return res.status(400).json({ error: 'Batch ID, date, and time are required' });
    }
    const result = await run(
      'INSERT INTO class_sessions (batch_id, date, time, title, status) VALUES (?, ?, ?, ?, ?)',
      [batch_id, date, time, title || 'Class Session', status || 'scheduled']
    );
    const newSession = await get('SELECT cs.*, b.course_name FROM class_sessions cs JOIN batches b ON cs.batch_id = b.id WHERE cs.id = ?', [result.id]);
    res.status(201).json(newSession);
  } catch (err) {
    res.status(500).json({ error: 'Failed to schedule class session' });
  }
});

// PUT /api/admin/sessions/:id
router.put('/sessions/:id', async (req, res) => {
  try {
    const { date, time, title, status } = req.body;
    await run(
      'UPDATE class_sessions SET date = ?, time = ?, title = ?, status = ? WHERE id = ?',
      [date, time, title, status, req.params.id]
    );
    const updated = await get('SELECT cs.*, b.course_name FROM class_sessions cs JOIN batches b ON cs.batch_id = b.id WHERE cs.id = ?', [req.params.id]);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update session' });
  }
});

// DELETE /api/admin/sessions/:id
router.delete('/sessions/:id', async (req, res) => {
  try {
    await run('DELETE FROM class_sessions WHERE id = ?', [req.params.id]);
    res.json({ message: 'Session deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete session' });
  }
});

// GET /api/admin/feedback
router.get('/feedback', async (req, res) => {
  try {
    const feedbackList = await all(
      "SELECT f.*, u.name as student_name, u.email as student_email, b.course_name " +
      "FROM feedback f " +
      "JOIN users u ON f.student_id = u.id " +
      "JOIN batches b ON f.batch_id = b.id " +
      "ORDER BY f.created_at DESC"
    );

    const batchStats = await all(
      "SELECT f.batch_id, b.course_name, " +
      "COUNT(*) as total_feedback, " +
      "AVG(f.q1_rating) as avg_q1, " +
      "AVG(f.q2_rating) as avg_q2, " +
      "AVG(f.q3_rating) as avg_q3, " +
      "AVG(f.q4_rating) as avg_q4, " +
      "AVG(f.q5_rating) as avg_q5, " +
      "AVG((f.q1_rating + f.q2_rating + f.q3_rating + f.q4_rating + f.q5_rating) / 5.0) as overall_avg " +
      "FROM feedback f " +
      "JOIN batches b ON f.batch_id = b.id " +
      "GROUP BY f.batch_id"
    );

    res.json({
      feedback: feedbackList,
      batchStats
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch feedback reports' });
  }
});

module.exports = router;`;

fs.writeFileSync(path.join(routesDir, 'admin.js'), adminCode);
console.log('routes/admin.js written successfully.');