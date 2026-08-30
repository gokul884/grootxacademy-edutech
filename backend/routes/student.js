const express = require('express');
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

async function handleSubmission(req, res) {
  const studentId = req.user.id;
  const taskId = req.params.taskId;

  let file_url = '';
  if (req.file) {
    file_url = '/uploads/' + req.file.filename;
  } else if (req.body && req.body.file_url) {
    file_url = req.body.file_url;
  }

  if (!file_url) {
    file_url = '/uploads/submission_' + taskId + '_' + studentId + '.doc';
  }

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

  return res.json({
    message: 'Assignment submitted successfully',
    submission: updatedSubmission
  });
}

// POST /api/student/tasks/:taskId/submit
router.post('/tasks/:taskId/submit', async (req, res) => {
  try {
    const contentType = req.headers['content-type'] || '';

    if (contentType.includes('multipart/form-data')) {
      return upload.single('file')(req, res, async (err) => {
        if (err) return res.status(400).json({ error: 'File upload failed' });
        await handleSubmission(req, res);
      });
    }

    await handleSubmission(req, res);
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

module.exports = router;