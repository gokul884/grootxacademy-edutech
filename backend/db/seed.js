const bcrypt = require('bcryptjs');
const { initDb, run, get, all } = require('./index');

async function seed() {
  console.log('Initializing database schema...');
  await initDb();

  console.log('Seeding initial data...');
  const passHash = await bcrypt.hash('password123', 10);
  const adminPass = await bcrypt.hash('admin123', 10);

  // Clear existing data in reverse order of dependencies
  await run('DELETE FROM feedback');
  await run('DELETE FROM submissions');
  await run('DELETE FROM tasks');
  await run('DELETE FROM materials');
  await run('DELETE FROM attendance');
  await run('DELETE FROM class_sessions');
  await run('DELETE FROM users');
  await run('DELETE FROM batches');

  // 1. Create Admin
  const adminResult = await run(
    'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
    ['System Admin', 'admin@grootx.com', adminPass, 'admin']
  );

  // 2. Create Tutors
  const tutor1 = await run(
    'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
    ['Prof. Alex Vance', 'tutor1@grootx.com', passHash, 'tutor']
  );
  const tutor2 = await run(
    'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
    ['Dr. Sarah Jenkins', 'tutor2@grootx.com', passHash, 'tutor']
  );

  // 3. Create Batches
  const batch1 = await run(
    'INSERT INTO batches (course_name, start_date, end_date, tutor_id) VALUES (?, ?, ?, ?)',
    ['Full Stack Web Development (FSWD-101)', '2026-08-01', '2026-11-30', tutor1.id]
  );
  const batch2 = await run(
    'INSERT INTO batches (course_name, start_date, end_date, tutor_id) VALUES (?, ?, ?, ?)',
    ['Data Science & AI Mastery (DS-201)', '2026-08-15', '2026-12-15', tutor2.id]
  );

  // 4. Create Students and assign to batches
  const student1 = await run(
    'INSERT INTO users (name, email, password, role, batch_id) VALUES (?, ?, ?, ?, ?)',
    ['Rohan Sharma', 'student1@grootx.com', passHash, 'student', batch1.id]
  );
  const student2 = await run(
    'INSERT INTO users (name, email, password, role, batch_id) VALUES (?, ?, ?, ?, ?)',
    ['Priya Patel', 'student2@grootx.com', passHash, 'student', batch1.id]
  );
  const student3 = await run(
    'INSERT INTO users (name, email, password, role, batch_id) VALUES (?, ?, ?, ?, ?)',
    ['Ananya Rao', 'student3@grootx.com', passHash, 'student', batch2.id]
  );
  const student4 = await run(
    'INSERT INTO users (name, email, password, role, batch_id) VALUES (?, ?, ?, ?, ?)',
    ['Dev Kumar', 'student4@grootx.com', passHash, 'student', batch2.id]
  );

  // 5. Create Class Sessions
  const s1 = await run(
    'INSERT INTO class_sessions (batch_id, date, time, title, status) VALUES (?, ?, ?, ?, ?)',
    [batch1.id, '2026-08-10', '10:00 AM', 'Session 1: HTML5 & Modern CSS Layouts', 'completed']
  );
  const s2 = await run(
    'INSERT INTO class_sessions (batch_id, date, time, title, status) VALUES (?, ?, ?, ?, ?)',
    [batch1.id, '2026-08-17', '10:00 AM', 'Session 2: JavaScript ES6+ & Async/Await', 'completed']
  );
  const s3 = await run(
    'INSERT INTO class_sessions (batch_id, date, time, title, status) VALUES (?, ?, ?, ?, ?)',
    [batch1.id, '2026-08-24', '10:00 AM', 'Session 3: React Fundamentals & Hooks', 'completed']
  );
  const s4 = await run(
    'INSERT INTO class_sessions (batch_id, date, time, title, status) VALUES (?, ?, ?, ?, ?)',
    [batch1.id, '2026-08-31', '10:00 AM', 'Session 4: Node.js & Express REST APIs', 'scheduled']
  );

  // Sessions for Batch 2
  const s5 = await run(
    'INSERT INTO class_sessions (batch_id, date, time, title, status) VALUES (?, ?, ?, ?, ?)',
    [batch2.id, '2026-08-18', '02:00 PM', 'Session 1: Python Basics & NumPy', 'completed']
  );
  const s6 = await run(
    'INSERT INTO class_sessions (batch_id, date, time, title, status) VALUES (?, ?, ?, ?, ?)',
    [batch2.id, '2026-08-25', '02:00 PM', 'Session 2: Pandas & Data Wrangling', 'completed']
  );

  // 6. Attendance
  await run('INSERT INTO attendance (session_id, student_id, status) VALUES (?, ?, ?)', [s1.id, student1.id, 'present']);
  await run('INSERT INTO attendance (session_id, student_id, status) VALUES (?, ?, ?)', [s1.id, student2.id, 'present']);

  await run('INSERT INTO attendance (session_id, student_id, status) VALUES (?, ?, ?)', [s2.id, student1.id, 'present']);
  await run('INSERT INTO attendance (session_id, student_id, status) VALUES (?, ?, ?)', [s2.id, student2.id, 'absent']);

  await run('INSERT INTO attendance (session_id, student_id, status) VALUES (?, ?, ?)', [s3.id, student1.id, 'present']);
  await run('INSERT INTO attendance (session_id, student_id, status) VALUES (?, ?, ?)', [s3.id, student2.id, 'present']);

  await run('INSERT INTO attendance (session_id, student_id, status) VALUES (?, ?, ?)', [s5.id, student3.id, 'present']);
  await run('INSERT INTO attendance (session_id, student_id, status) VALUES (?, ?, ?)', [s5.id, student4.id, 'present']);

  // 7. Materials
  await run(
    'INSERT INTO materials (session_id, type, file_url, title) VALUES (?, ?, ?, ?)',
    [s1.id, 'document', '/uploads/html5_css_cheatsheet.pdf', 'HTML5 & Flexbox Guide.pdf']
  );
  await run(
    'INSERT INTO materials (session_id, type, file_url, title) VALUES (?, ?, ?, ?)',
    [s1.id, 'recording', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'Session 1 Video Recording']
  );
  await run(
    'INSERT INTO materials (session_id, type, file_url, title) VALUES (?, ?, ?, ?)',
    [s2.id, 'document', '/uploads/js_async_guide.pdf', 'Promises & Async Programming Reference']
  );
  await run(
    'INSERT INTO materials (session_id, type, file_url, title) VALUES (?, ?, ?, ?)',
    [s3.id, 'document', '/uploads/react_hooks_cheatsheet.pdf', 'React Custom Hooks & State Best Practices']
  );
  await run(
    'INSERT INTO materials (session_id, type, file_url, title) VALUES (?, ?, ?, ?)',
    [s3.id, 'recording', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'Session 3 Live Lecture Replay']
  );

  // 8. Tasks
  const task1 = await run(
    'INSERT INTO tasks (batch_id, tutor_id, title, description, due_date, attachment_url) VALUES (?, ?, ?, ?, ?, ?)',
    [batch1.id, tutor1.id, 'Task 1: Responsive Landing Page', 'Build a fully responsive portfolio page using HTML5 and CSS Flexbox/Grid.', '2026-08-20', '/uploads/task1_spec.pdf']
  );
  const task2 = await run(
    'INSERT INTO tasks (batch_id, tutor_id, title, description, due_date, attachment_url) VALUES (?, ?, ?, ?, ?, ?)',
    [batch1.id, tutor1.id, 'Task 2: Interactive React Dashboard', 'Build a React dashboard component using hooks and Tailwind CSS.', '2026-09-05', null]
  );

  // 9. Submissions
  await run(
    'INSERT INTO submissions (task_id, student_id, file_url, status, score, tutor_feedback) VALUES (?, ?, ?, ?, ?, ?)',
    [task1.id, student1.id, '/uploads/rohan_portfolio.zip', 'evaluated', 95, 'Excellent semantic HTML and responsive layout! Clean CSS structure.']
  );
  await run(
    'INSERT INTO submissions (task_id, student_id, file_url, status) VALUES (?, ?, ?, ?)',
    [task1.id, student2.id, '/uploads/priya_landing_page.zip', 'submitted']
  );

  // 10. Feedback
  await run(
    'INSERT INTO feedback (student_id, batch_id, q1_rating, q2_rating, q3_rating, q4_rating, q5_rating, comment) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [
      student1.id,
      batch1.id,
      5,
      5,
      4,
      5,
      5,
      'The course structure and hands-on projects were fantastic! Prof. Alex Vance explains complex React concepts effortlessly.'
    ]
  );

  console.log('Seeding completed successfully!');
}

seed().catch(console.error);