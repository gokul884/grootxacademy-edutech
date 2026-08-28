const fs = require('fs');
const path = require('path');
const routesDir = path.join(__dirname, 'routes');

// --- TUTOR.JS ---
const tutorCode = `const express = require('express');
const router = express.Router();
const { run, get, all } = require('../db');
const { verifyToken, requireRole } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(verifyToken, requireRole('tutor', 'admin'));

// GET /api/tutor/batches
router.get('/batches', async (req, res) => {
  try {
    const batches = await all(
      "SELECT b.*, " +
      "(SELECT COUNT(*) FROM users WHERE batch_id = b.id AND role = 'student') as student_count, " +
      "(SELECT COUNT(*) FROM class_sessions WHERE batch_id = b.id) as session_count " +
      "FROM batches b " +
      "WHERE b.tutor_id = ? " +
      "ORDER BY b.id DESC",
      [req.user.id]
    );
    res.json(batches);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch tutor batches' });
  }
});

// GET /api/tutor/sessions
router.get('/sessions', async (req, res) => {
  try {
    const sessions = await all(
      "SELECT cs.*, b.course_name " +
      "FROM class_sessions cs " +
      "JOIN batches b ON cs.batch_id = b.id " +
      "WHERE b.tutor_id = ? " +
      "ORDER BY cs.date DESC, cs.time ASC",
      [req.user.id]
    );
    res.json(sessions);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch tutor sessions' });
  }
});

// GET /api/tutor/sessions/:sessionId/attendance
router.get('/sessions/:sessionId/attendance', async (req, res) => {
  try {
    const session = await get(
      'SELECT cs.*, b.course_name FROM class_sessions cs JOIN batches b ON cs.batch_id = b.id WHERE cs.id = ?',
      [req.params.sessionId]
    );
    if (!session) return res.status(404).json({ error: 'Session not found' });

    const students = await all(
      "SELECT u.id as student_id, u.name, u.email, " +
      "a.status as attendance_status " +
      "FROM users u " +
      "LEFT JOIN attendance a ON a.student_id = u.id AND a.session_id = ? " +
      "WHERE u.batch_id = ? AND u.role = 'student' " +
      "ORDER BY u.name ASC",
      [req.params.sessionId, session.batch_id]
    );

    res.json({ session, students });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch session attendance' });
  }
});

// POST /api/tutor/sessions/:sessionId/attendance
router.post('/sessions/:sessionId/attendance', async (req, res) => {
  try {
    const { records } = req.body;
    if (!Array.isArray(records)) {
      return res.status(400).json({ error: 'Records array is required' });
    }

    for (const item of records) {
      await run(
        "INSERT INTO attendance (session_id, student_id, status) " +
        "VALUES (?, ?, ?) " +
        "ON CONFLICT(session_id, student_id) DO UPDATE SET status = excluded.status",
        [req.params.sessionId, item.student_id, item.status]
      );
    }

    await run("UPDATE class_sessions SET status = 'completed' WHERE id = ?", [req.params.sessionId]);
    res.json({ message: 'Attendance updated successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to mark attendance' });
  }
});

// POST /api/tutor/materials
router.post('/materials', upload.single('file'), async (req, res) => {
  try {
    const { session_id, type, title, external_url } = req.body;
    if (!session_id || !type || !title) {
      return res.status(400).json({ error: 'Session ID, type, and title are required' });
    }

    let file_url = external_url || '';
    if (req.file) {
      file_url = '/uploads/' + req.file.filename;
    }

    if (!file_url) {
      return res.status(400).json({ error: 'File upload or external URL is required' });
    }

    const result = await run(
      'INSERT INTO materials (session_id, type, file_url, title) VALUES (?, ?, ?, ?)',
      [session_id, type, file_url, title]
    );

    const newMaterial = await get(
      'SELECT m.*, cs.title as session_title FROM materials m JOIN class_sessions cs ON m.session_id = cs.id WHERE m.id = ?',
      [result.id]
    );
    res.status(201).json(newMaterial);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to upload material' });
  }
});

// GET /api/tutor/materials
router.get('/materials', async (req, res) => {
  try {
    const materials = await all(
      "SELECT m.*, cs.title as session_title, cs.date as session_date, b.course_name " +
      "FROM materials m " +
      "JOIN class_sessions cs ON m.session_id = cs.id " +
      "JOIN batches b ON cs.batch_id = b.id " +
      "WHERE b.tutor_id = ? " +
      "ORDER BY m.id DESC",
      [req.user.id]
    );
    res.json(materials);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch materials' });
  }
});

// DELETE /api/tutor/materials/:id
router.delete('/materials/:id', async (req, res) => {
  try {
    await run('DELETE FROM materials WHERE id = ?', [req.params.id]);
    res.json({ message: 'Material deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete material' });
  }
});

// POST /api/tutor/tasks
router.post('/tasks', upload.single('attachment'), async (req, res) => {
  try {
    const { batch_id, title, description, due_date } = req.body;
    if (!batch_id || !title || !due_date) {
      return res.status(400).json({ error: 'Batch ID, title, and due date are required' });
    }

    let attachment_url = null;
    if (req.file) {
      attachment_url = '/uploads/' + req.file.filename;
    }

    const result = await run(
      'INSERT INTO tasks (batch_id, tutor_id, title, description, due_date, attachment_url) VALUES (?, ?, ?, ?, ?, ?)',
      [batch_id, req.user.id, title, description || '', due_date, attachment_url]
    );

    const newTask = await get(
      'SELECT t.*, b.course_name FROM tasks t JOIN batches b ON t.batch_id = b.id WHERE t.id = ?',
      [result.id]
    );
    res.status(201).json(newTask);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create task' });
  }
});

// GET /api/tutor/tasks
router.get('/tasks', async (req, res) => {
  try {
    const tasks = await all(
      "SELECT t.*, b.course_name, " +
      "(SELECT COUNT(*) FROM submissions WHERE task_id = t.id) as total_submissions, " +
      "(SELECT COUNT(*) FROM submissions WHERE task_id = t.id AND status = 'evaluated') as evaluated_count, " +
      "(SELECT COUNT(*) FROM users WHERE batch_id = t.batch_id AND role = 'student') as total_students " +
      "FROM tasks t " +
      "JOIN batches b ON t.batch_id = b.id " +
      "WHERE t.tutor_id = ? " +
      "ORDER BY t.id DESC",
      [req.user.id]
    );
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});

// GET /api/tutor/tasks/:taskId/submissions
router.get('/tasks/:taskId/submissions', async (req, res) => {
  try {
    const task = await get(
      'SELECT t.*, b.course_name FROM tasks t JOIN batches b ON t.batch_id = b.id WHERE t.id = ?',
      [req.params.taskId]
    );
    if (!task) return res.status(404).json({ error: 'Task not found' });

    const submissions = await all(
      "SELECT s.*, u.name as student_name, u.email as student_email " +
      "FROM submissions s " +
      "JOIN users u ON s.student_id = u.id " +
      "WHERE s.task_id = ? " +
      "ORDER BY s.submitted_at DESC",
      [req.params.taskId]
    );

    res.json({ task, submissions });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch task submissions' });
  }
});

// PUT /api/tutor/submissions/:submissionId
router.put('/submissions/:submissionId', async (req, res) => {
  try {
    const { score, tutor_feedback } = req.body;
    if (score === undefined || score === null) {
      return res.status(400).json({ error: 'Score is required' });
    }

    await run(
      "UPDATE submissions SET score = ?, tutor_feedback = ?, status = 'evaluated' WHERE id = ?",
      [score, tutor_feedback || '', req.params.submissionId]
    );

    const updated = await get(
      "SELECT s.*, u.name as student_name FROM submissions s JOIN users u ON s.student_id = u.id WHERE s.id = ?",
      [req.params.submissionId]
    );

    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Failed to evaluate submission' });
  }
});

module.exports = router;`;

// --- STUDENT.JS ---
const studentCode = `const express = require('express');
const router = express.Router();
const { run, get, all } = require('../db');
const { verifyToken, requireRole } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(verifyToken, requireRole('student'));

// GET /api/student/dashboard
router.get('/dashboard', async (req, res) => {
  try {
    const studentId = req.user.id;
    const batchId = req.user.batch_id;

    if (!batchId) {
      return res.json({
        has_batch: false,
        attendance_percentage: 0,
        completed_tasks: 0,
        total_tasks: 0,
        upcoming_sessions: [],
        recent_materials: []
      });
    }

    const batch = await get('SELECT * FROM batches WHERE id = ?', [batchId]);

    const completedSessions = await all(
      'SELECT id FROM class_sessions WHERE batch_id = ? AND status = "completed"',
      [batchId]
    );
    const totalCompleted = completedSessions.length;

    let presentCount = 0;
    if (totalCompleted > 0) {
      const sessionIds = completedSessions.map(s => s.id).join(',');
      const presences = await get(
        "SELECT COUNT(*) as count FROM attendance WHERE student_id = ? AND status = 'present' AND session_id IN (" + sessionIds + ")",
        [studentId]
      );
      presentCount = presences ? presences.count : 0;
    }

    const attendancePct = totalCompleted > 0 ? Math.round((presentCount / totalCompleted) * 100) : 100;

    const totalTasksRow = await get('SELECT COUNT(*) as count FROM tasks WHERE batch_id = ?', [batchId]);
    const totalTasks = totalTasksRow ? totalTasksRow.count : 0;

    const submittedTasksRow = await get(
      'SELECT COUNT(*) as count FROM submissions s JOIN tasks t ON s.task_id = t.id WHERE s.student_id = ? AND t.batch_id = ?',
      [studentId, batchId]
    );
    const completedTasks = submittedTasksRow ? submittedTasksRow.count : 0;

    const upcomingSessions = await all(
      'SELECT cs.*, u.name as tutor_name FROM class_sessions cs JOIN batches b ON cs.batch_id = b.id LEFT JOIN users u ON b.tutor_id = u.id WHERE cs.batch_id = ? AND cs.status = "scheduled" ORDER BY cs.date ASC, cs.time ASC LIMIT 5',
      [batchId]
    );

    const recentMaterials = await all(
      'SELECT m.*, cs.title as session_title FROM materials m JOIN class_sessions cs ON m.session_id = cs.id WHERE cs.batch_id = ? ORDER BY m.created_at DESC LIMIT 5',
      [batchId]
    );

    res.json({
      has_batch: true,
      batch_name: batch ? batch.course_name : '',
      attendance_percentage: attendancePct,
      present_count: presentCount,
      total_completed_sessions: totalCompleted,
      completed_tasks: completedTasks,
      total_tasks: totalTasks,
      upcoming_sessions: upcomingSessions,
      recent_materials: recentMaterials
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch student dashboard data' });
  }
});

// GET /api/student/classes
router.get('/classes', async (req, res) => {
  try {
    const batchId = req.user.batch_id;
    if (!batchId) return res.json({ sessions: [] });

    const sessions = await all(
      'SELECT * FROM class_sessions WHERE batch_id = ? ORDER BY date DESC, time ASC',
      [batchId]
    );

    const materials = await all(
      "SELECT m.*, cs.id as session_id FROM materials m JOIN class_sessions cs ON m.session_id = cs.id WHERE cs.batch_id = ?",
      [batchId]
    );

    const sessionsWithMaterials = sessions.map(session => ({
      ...session,
      materials: materials.filter(m => m.session_id === session.id)
    }));

    res.json({ sessions: sessionsWithMaterials });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch student classes' });
  }
});

// GET /api/student/tasks
router.get('/tasks', async (req, res) => {
  try {
    const studentId = req.user.id;
    const batchId = req.user.batch_id;
    if (!batchId) return res.json([]);

    const tasks = await all(
      "SELECT t.*, u.name as tutor_name, " +
      "s.id as submission_id, s.file_url as submission_file, s.submitted_at, " +
      "s.status as submission_status, s.score, s.tutor_feedback " +
      "FROM tasks t " +
      "JOIN batches b ON t.batch_id = b.id " +
      "LEFT JOIN users u ON t.tutor_id = u.id " +
      "LEFT JOIN submissions s ON s.task_id = t.id AND s.student_id = ? " +
      "WHERE t.batch_id = ? " +
      "ORDER BY t.due_date ASC",
      [studentId, batchId]
    );

    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch student tasks' });
  }
});

// POST /api/student/tasks/:taskId/submit
router.post('/tasks/:taskId/submit', upload.single('file'), async (req, res) => {
  try {
    const studentId = req.user.id;
    const taskId = req.params.taskId;

    if (!req.file) {
      return res.status(400).json({ error: 'Submission file is required' });
    }

    const file_url = '/uploads/' + req.file.filename;

    await run(
      "INSERT INTO submissions (task_id, student_id, file_url, submitted_at, status) " +
      "VALUES (?, ?, ?, CURRENT_TIMESTAMP, 'submitted') " +
      "ON CONFLICT(task_id, student_id) DO UPDATE SET " +
      "file_url = excluded.file_url, " +
      "submitted_at = CURRENT_TIMESTAMP, " +
      "status = 'submitted'",
      [taskId, studentId, file_url]
    );

    const updatedSubmission = await get(
      'SELECT * FROM submissions WHERE task_id = ? AND student_id = ?',
      [taskId, studentId]
    );

    res.json({
      message: 'Assignment submitted successfully',
      submission: updatedSubmission
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to submit task' });
  }
});

// GET /api/student/attendance
router.get('/attendance', async (req, res) => {
  try {
    const studentId = req.user.id;
    const batchId = req.user.batch_id;
    if (!batchId) return res.json({ attendance: [] });

    const records = await all(
      "SELECT cs.id as session_id, cs.date, cs.time, cs.title, cs.status as session_status, " +
      "a.status as student_status " +
      "FROM class_sessions cs " +
      "LEFT JOIN attendance a ON a.session_id = cs.id AND a.student_id = ? " +
      "WHERE cs.batch_id = ? " +
      "ORDER BY cs.date DESC",
      [studentId, batchId]
    );

    res.json({ attendance: records });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch attendance history' });
  }
});

// POST /api/student/feedback
router.post('/feedback', async (req, res) => {
  try {
    const studentId = req.user.id;
    const batchId = req.user.batch_id;
    const { q1_rating, q2_rating, q3_rating, q4_rating, q5_rating, comment } = req.body;

    if (!batchId) {
      return res.status(400).json({ error: 'Student is not assigned to any batch' });
    }

    const ratings = [q1_rating, q2_rating, q3_rating, q4_rating, q5_rating];
    for (const r of ratings) {
      if (!r || r < 1 || r > 5) {
        return res.status(400).json({ error: 'All 5 rating questions must be rated between 1 and 5 stars' });
      }
    }

    await run(
      "INSERT INTO feedback (student_id, batch_id, q1_rating, q2_rating, q3_rating, q4_rating, q5_rating, comment) " +
      "VALUES (?, ?, ?, ?, ?, ?, ?, ?) " +
      "ON CONFLICT(student_id, batch_id) DO UPDATE SET " +
      "q1_rating = excluded.q1_rating, " +
      "q2_rating = excluded.q2_rating, " +
      "q3_rating = excluded.q3_rating, " +
      "q4_rating = excluded.q4_rating, " +
      "q5_rating = excluded.q5_rating, " +
      "comment = excluded.comment, " +
      "created_at = CURRENT_TIMESTAMP",
      [studentId, batchId, q1_rating, q2_rating, q3_rating, q4_rating, q5_rating, comment || '']
    );

    res.json({ message: 'Feedback submitted successfully. Thank you!' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to submit feedback' });
  }
});

// GET /api/student/feedback/status
router.get('/feedback/status', async (req, res) => {
  try {
    const studentId = req.user.id;
    const batchId = req.user.batch_id;
    if (!batchId) return res.json({ submitted: false, feedback: null });

    const fb = await get('SELECT * FROM feedback WHERE student_id = ? AND batch_id = ?', [studentId, batchId]);
    res.json({
      submitted: !!fb,
      feedback: fb
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to check feedback status' });
  }
});

module.exports = router;`;

// Write both files
fs.writeFileSync(path.join(routesDir, 'tutor.js'), tutorCode);
fs.writeFileSync(path.join(routesDir, 'student.js'), studentCode);
console.log('tutor.js and student.js written cleanly.');