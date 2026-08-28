const fs = require('fs');
const path = require('path');

const reportsCode = `const express = require('express');
const router = express.Router();
const { all } = require('../db');
const { verifyToken, requireRole } = require('../middleware/auth');

// GET /api/reports/attendance/csv
router.get('/attendance/csv', verifyToken, requireRole('admin', 'tutor'), async (req, res) => {
  try {
    const { batch_id } = req.query;
    let query =
      "SELECT b.course_name as batch_name, cs.title as session_title, cs.date as session_date, " +
      "u.name as student_name, u.email as student_email, COALESCE(a.status, 'absent/unmarked') as status " +
      "FROM class_sessions cs " +
      "JOIN batches b ON cs.batch_id = b.id " +
      "JOIN users u ON u.batch_id = b.id AND u.role = 'student' " +
      "LEFT JOIN attendance a ON a.session_id = cs.id AND a.student_id = u.id";
    const params = [];
    if (batch_id) {
      query += ' WHERE cs.batch_id = ?';
      params.push(batch_id);
    }
    query += ' ORDER BY b.course_name ASC, cs.date DESC, u.name ASC';

    const rows = await all(query, params);

    const escapeCsv = (val) => {
      if (val === null || val === undefined) return '""';
      const str = String(val).replace(/"/g, '""');
      return '"' + str + '"';
    };

    let csvContent = 'Batch Name,Session Title,Session Date,Student Name,Student Email,Status\\n';
    rows.forEach(r => {
      csvContent += escapeCsv(r.batch_name) + ',' + escapeCsv(r.session_title) + ',' + escapeCsv(r.session_date) + ',' + escapeCsv(r.student_name) + ',' + escapeCsv(r.student_email) + ',' + escapeCsv(r.status) + '\\n';
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="attendance_report.csv"');
    res.send(csvContent);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to generate attendance CSV report' });
  }
});

// GET /api/reports/tasks/csv
router.get('/tasks/csv', verifyToken, requireRole('admin', 'tutor'), async (req, res) => {
  try {
    const { batch_id } = req.query;
    let query =
      "SELECT b.course_name as batch_name, t.title as task_title, t.due_date, " +
      "u.name as student_name, u.email as student_email, " +
      "COALESCE(s.status, 'pending') as submission_status, " +
      "COALESCE(s.score, '') as score, " +
      "COALESCE(s.submitted_at, '') as submitted_at, " +
      "COALESCE(s.tutor_feedback, '') as tutor_feedback " +
      "FROM tasks t " +
      "JOIN batches b ON t.batch_id = b.id " +
      "JOIN users u ON u.batch_id = b.id AND u.role = 'student' " +
      "LEFT JOIN submissions s ON s.task_id = t.id AND s.student_id = u.id";
    const params = [];
    if (batch_id) {
      query += ' WHERE t.batch_id = ?';
      params.push(batch_id);
    }
    query += ' ORDER BY b.course_name ASC, t.title ASC, u.name ASC';

    const rows = await all(query, params);

    const escapeCsv = (val) => {
      if (val === null || val === undefined) return '""';
      const str = String(val).replace(/"/g, '""');
      return '"' + str + '"';
    };

    let csvContent = 'Batch Name,Task Title,Due Date,Student Name,Student Email,Status,Score,Submitted At,Tutor Feedback\\n';
    rows.forEach(r => {
      csvContent += escapeCsv(r.batch_name) + ',' + escapeCsv(r.task_title) + ',' + escapeCsv(r.due_date) + ',' + escapeCsv(r.student_name) + ',' + escapeCsv(r.student_email) + ',' + escapeCsv(r.submission_status) + ',' + escapeCsv(r.score) + ',' + escapeCsv(r.submitted_at) + ',' + escapeCsv(r.tutor_feedback) + '\\n';
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="tasks_submission_report.csv"');
    res.send(csvContent);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to generate task CSV report' });
  }
});

module.exports = router;`;

fs.writeFileSync(path.join(__dirname, 'routes', 'reports.js'), reportsCode);
console.log('routes/reports.js written cleanly.');