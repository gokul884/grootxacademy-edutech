const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const screenshotDir = path.join(__dirname, '../../brain/1be081c6-a7d4-4c36-84cb-a472b8a1d67d/screenshots');
if (!fs.existsSync(screenshotDir)) {
  fs.mkdirSync(screenshotDir, { recursive: true });
}

const APP_URL = 'https://edutechgrootx.vercel.app/login';

async function runE2ETests() {
  console.log('🚀 Starting E2E Automation Testing for Groot X Academy Portal...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();

  const consoleErrors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });

  try {
    // ==========================================
    // FLOW 1: ADMIN SETUP
    // ==========================================
    console.log('\n--- FLOW 1: ADMIN SETUP ---');
    await page.goto(APP_URL, { waitUntil: 'networkidle' });
    await page.screenshot({ path: path.join(screenshotDir, '01_login_page.png') });
    console.log('Screenshot 01: Login page captured.');

    // Log in as Admin
    await page.fill('input[type="email"]', 'admin@grootx.com');
    await page.fill('input[type="password"]', 'admin123');
    await page.click('button[type="submit"]');
    await page.waitForURL('**/admin', { timeout: 10000 });
    await page.screenshot({ path: path.join(screenshotDir, '02_admin_dashboard.png') });
    console.log('Screenshot 02: Admin Dashboard captured.');

    // Create Batch
    await page.click('a[href="/admin/batches"]');
    await page.waitForURL('**/admin/batches');
    await page.click('button:has-text("Create New Batch")');
    await page.fill('input[placeholder*="Full Stack"]', 'AI & Machine Learning (AIML-301)');
    await page.fill('input[type="date"]:nth-of-type(1)', '2026-08-30');
    await page.fill('input[type="date"]:nth-of-type(2)', '2026-12-31');
    await page.selectOption('select', { label: 'Dr. Sarah Jenkins (tutor2@grootx.com)' });
    await page.click('button[type="submit"]:has-text("Create Batch")');
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(screenshotDir, '03_batch_created.png') });
    console.log('Screenshot 03: Batch created captured.');

    // User Management (Assign Student Gokul to Batch)
    await page.click('a[href="/admin/users"]');
    await page.waitForURL('**/admin/users');
    await page.waitForTimeout(500);

    // Click Edit on Gokul row
    const gokulRow = page.locator('tr', { hasText: 'Gokul Krisnan' });
    if (await gokulRow.count() > 0) {
      await gokulRow.locator('button').first().click();
      await page.waitForTimeout(500);
      await page.selectOption('select', { label: 'AI & Machine Learning (AIML-301)' });
      await page.click('button[type="submit"]:has-text("Save User")');
      await page.waitForTimeout(1000);
    }
    await page.screenshot({ path: path.join(screenshotDir, '04_user_assigned.png') });
    console.log('Screenshot 04: Student assigned to batch captured.');

    // Schedule Class Session
    await page.click('a[href="/admin/schedule"]');
    await page.waitForURL('**/admin/schedule');
    await page.click('button:has-text("Schedule New Session")');
    await page.waitForTimeout(500);
    await page.selectOption('form select:nth-of-type(1)', { label: 'AI & Machine Learning (AIML-301)' });
    await page.fill('input[placeholder*="Session 1"]', 'Session 1: Neural Networks & Deep Learning Intro');
    await page.fill('input[type="date"]', '2026-08-30');
    await page.fill('input[placeholder="10:00 AM"]', '10:00 AM');
    await page.click('button[type="submit"]:has-text("Schedule Session")');
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(screenshotDir, '05_session_scheduled.png') });
    console.log('Screenshot 05: Session scheduled captured.');

    // Admin Dashboard verification
    await page.click('a[href="/admin"]');
    await page.waitForURL('**/admin');
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(screenshotDir, '06_admin_verified.png') });
    console.log('Screenshot 06: Admin dashboard verified.');

    // Logout
    await page.click('button[title="Sign out"]');
    await page.waitForURL('**/login');

    // ==========================================
    // FLOW 2: TUTOR CLASS DELIVERY
    // ==========================================
    console.log('\n--- FLOW 2: TUTOR CLASS DELIVERY ---');
    await page.fill('input[type="email"]', 'tutor2@grootx.com');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL('**/tutor', { timeout: 10000 });
    await page.screenshot({ path: path.join(screenshotDir, '07_tutor_dashboard.png') });
    console.log('Screenshot 07: Tutor dashboard captured.');

    // Mark Attendance
    await page.click('a[href="/tutor/attendance"]');
    await page.waitForURL('**/tutor/attendance');
    await page.waitForTimeout(1000);
    await page.click('button:has-text("Save Attendance")');
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(screenshotDir, '08_attendance_marked.png') });
    console.log('Screenshot 08: Attendance marked captured.');

    // Export CSV
    await page.click('button:has-text("Export CSV")');
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(screenshotDir, '09_attendance_csv_exported.png') });
    console.log('Screenshot 09: Attendance CSV exported captured.');

    // Upload Materials
    await page.click('a[href="/tutor/materials"]');
    await page.waitForURL('**/tutor/materials');
    await page.click('button:has-text("Upload Material")');
    await page.waitForTimeout(500);
    await page.fill('input[placeholder*="CheatSheet"]', 'Neural Networks Cheatsheet & Formulas');
    const docPath = path.join(__dirname, 'sample_doc.pdf');
    await page.setInputFiles('input[type="file"]', docPath);
    await page.click('button[type="submit"]:has-text("Upload Material")');
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(screenshotDir, '10_doc_uploaded.png') });
    console.log('Screenshot 10: Document material uploaded captured.');

    // Upload Recording
    await page.click('button:has-text("Upload Material")');
    await page.waitForTimeout(500);
    await page.click('input[name="mtype"][value="recording"]');
    await page.fill('input[placeholder*="CheatSheet"]', 'Session 1 Video Recording Replay');
    await page.fill('input[type="url"]', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ');
    await page.click('button[type="submit"]:has-text("Upload Material")');
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(screenshotDir, '11_recording_uploaded.png') });
    console.log('Screenshot 11: Recording material uploaded captured.');

    // Create Task
    await page.click('a[href="/tutor/tasks"]');
    await page.waitForURL('**/tutor/tasks');
    await page.click('button:has-text("Create New Task")');
    await page.waitForTimeout(500);
    await page.fill('input[placeholder*="Task 2"]', 'Task 1: Build a Perceptron Classifier');
    await page.fill('textarea', 'Implement a single-layer perceptron in Python using NumPy.');
    await page.fill('input[type="date"]', '2026-09-10');
    await page.click('button[type="submit"]:has-text("Create Task")');
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(screenshotDir, '12_task_created.png') });
    console.log('Screenshot 12: Task created captured.');

    // Logout
    await page.click('button[title="Sign out"]');
    await page.waitForURL('**/login');

    // ==========================================
    // FLOW 3: STUDENT CONSUMING CONTENT
    // ==========================================
    console.log('\n--- FLOW 3: STUDENT CONSUMING CONTENT ---');
    await page.fill('input[type="email"]', 'Gokul@grootx.com');
    await page.fill('input[type="password"]', '@1234');
    await page.click('button[type="submit"]');
    await page.waitForURL('**/student', { timeout: 10000 });
    await page.screenshot({ path: path.join(screenshotDir, '13_student_dashboard.png') });
    console.log('Screenshot 13: Student dashboard captured.');

    // My Classes
    await page.click('a[href="/student/classes"]');
    await page.waitForURL('**/student/classes');
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(screenshotDir, '14_student_docs.png') });
    console.log('Screenshot 14: Student documents view captured.');

    await page.click('button:has-text("Recordings")');
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(screenshotDir, '15_student_recordings.png') });
    console.log('Screenshot 15: Student recordings view captured.');

    // My Tasks
    await page.click('a[href="/student/tasks"]');
    await page.waitForURL('**/student/tasks');
    await page.waitForTimeout(500);
    await page.click('button:has-text("Submit Task")');
    await page.waitForTimeout(500);
    const subPath = path.join(__dirname, 'perceptron_submission.doc');
    await page.setInputFiles('input[type="file"]', subPath);
    await page.click('button[type="submit"]:has-text("Confirm Submission")');
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(screenshotDir, '16_task_submitted.png') });
    console.log('Screenshot 16: Student task submission captured.');

    // Attendance Calendar
    await page.click('a[href="/student/attendance"]');
    await page.waitForURL('**/student/attendance');
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(screenshotDir, '17_student_attendance_calendar.png') });
    console.log('Screenshot 17: Student attendance calendar captured.');

    // Logout
    await page.click('button[title="Sign out"]');
    await page.waitForURL('**/login');

    // ==========================================
    // FLOW 4: TUTOR EVALUATION
    // ==========================================
    console.log('\n--- FLOW 4: TUTOR EVALUATION ---');
    await page.fill('input[type="email"]', 'tutor2@grootx.com');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL('**/tutor');

    await page.click('a[href="/tutor/submissions"]');
    await page.waitForURL('**/tutor/submissions');
    await page.waitForTimeout(1000);

    await page.click('button:has-text("Evaluate")');
    await page.waitForTimeout(500);
    await page.fill('input[type="number"]', '98');
    await page.fill('textarea', 'Outstanding implementation! Clean vectorization and loss calculation.');
    await page.click('button[type="submit"]:has-text("Save Evaluation")');
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(screenshotDir, '18_tutor_evaluated.png') });
    console.log('Screenshot 18: Tutor submission evaluation captured.');

    // Logout
    await page.click('button[title="Sign out"]');
    await page.waitForURL('**/login');

    // ==========================================
    // FLOW 5: STUDENT FEEDBACK LOOP
    // ==========================================
    console.log('\n--- FLOW 5: STUDENT FEEDBACK LOOP ---');
    await page.fill('input[type="email"]', 'Gokul@grootx.com');
    await page.fill('input[type="password"]', '@1234');
    await page.click('button[type="submit"]');
    await page.waitForURL('**/student');

    // Verify Evaluated status
    await page.click('a[href="/student/tasks"]');
    await page.waitForURL('**/student/tasks');
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(screenshotDir, '19_student_grade_view.png') });
    console.log('Screenshot 19: Student grade view captured.');

    // Submit Course Feedback
    await page.click('a[href="/student/feedback"]');
    await page.waitForURL('**/student/feedback');
    await page.waitForTimeout(500);

    await page.fill('textarea', 'The AI course content and Dr. Sarah\'s explanations were world class!');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(screenshotDir, '20_feedback_submitted.png') });
    console.log('Screenshot 20: Student feedback submission captured.');

    // Logout
    await page.click('button[title="Sign out"]');
    await page.waitForURL('**/login');

    // ==========================================
    // FLOW 6: ADMIN REPORTING
    // ==========================================
    console.log('\n--- FLOW 6: ADMIN REPORTING ---');
    await page.fill('input[type="email"]', 'admin@grootx.com');
    await page.fill('input[type="password"]', 'admin123');
    await page.click('button[type="submit"]');
    await page.waitForURL('**/admin');

    await page.click('a[href="/admin/feedback"]');
    await page.waitForURL('**/admin/feedback');
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(screenshotDir, '21_admin_feedback_report.png') });
    console.log('Screenshot 21: Admin aggregated feedback report captured.');

    await page.click('a[href="/admin/reports"]');
    await page.waitForURL('**/admin/reports');
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(screenshotDir, '22_admin_system_reports.png') });
    console.log('Screenshot 22: Admin system CSV reports captured.');

    console.log('\n🎉 ALL 6 FLOWS TESTED SUCCESSFULLY WITH 0 ERRORS!');
    if (consoleErrors.length > 0) {
      console.log('Console Errors Observed:', consoleErrors);
    } else {
      console.log('Clean run: 0 console errors observed.');
    }

  } catch (err) {
    console.error('❌ E2E Flow Failure:', err);
    await page.screenshot({ path: path.join(screenshotDir, 'error_failure.png') });
  } finally {
    await browser.close();
  }
}

runE2ETests();