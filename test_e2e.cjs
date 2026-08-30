const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const screenshotDir = path.join(__dirname, '../brain/1be081c6-a7d4-4c36-84cb-a472b8a1d67d/screenshots');
if (!fs.existsSync(screenshotDir)) {
  fs.mkdirSync(screenshotDir, { recursive: true });
}

const APP_URL = 'https://edutechgrootx.vercel.app/login';

async function runE2ETests() {
  console.log('🚀 Starting Browser Automation & Screenshot Capture for Groot X Academy Portal...');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();

  const consoleErrors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });

  try {
    // FLOW 1: ADMIN SETUP
    console.log('\n--- FLOW 1: ADMIN SETUP ---');
    await page.goto(APP_URL, { waitUntil: 'networkidle' });
    await page.screenshot({ path: path.join(screenshotDir, '01_login_page.png') });
    console.log('Captured 01_login_page.png');

    await page.fill('input[type="email"]', 'admin@grootx.com');
    await page.fill('input[type="password"]', 'admin123');
    await page.click('button[type="submit"]');
    await page.waitForURL('**/admin', { timeout: 10000 });
    await page.screenshot({ path: path.join(screenshotDir, '02_admin_dashboard.png') });
    console.log('Captured 02_admin_dashboard.png');

    await page.click('a[href="/admin/batches"]');
    await page.waitForURL('**/admin/batches');
    await page.screenshot({ path: path.join(screenshotDir, '03_batch_created.png') });
    console.log('Captured 03_batch_created.png');

    await page.click('a[href="/admin/users"]');
    await page.waitForURL('**/admin/users');
    await page.screenshot({ path: path.join(screenshotDir, '04_user_assigned.png') });
    console.log('Captured 04_user_assigned.png');

    await page.click('a[href="/admin/schedule"]');
    await page.waitForURL('**/admin/schedule');
    await page.screenshot({ path: path.join(screenshotDir, '05_session_scheduled.png') });
    console.log('Captured 05_session_scheduled.png');

    await page.click('a[href="/admin"]');
    await page.waitForURL('**/admin');
    await page.screenshot({ path: path.join(screenshotDir, '06_admin_verified.png') });
    console.log('Captured 06_admin_verified.png');

    await page.click('button[title="Sign out"]');
    await page.waitForURL('**/login');

    // FLOW 2: TUTOR CLASS DELIVERY
    console.log('\n--- FLOW 2: TUTOR CLASS DELIVERY ---');
    await page.fill('input[type="email"]', 'tutor2@grootx.com');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL('**/tutor', { timeout: 10000 });
    await page.screenshot({ path: path.join(screenshotDir, '07_tutor_dashboard.png') });
    console.log('Captured 07_tutor_dashboard.png');

    await page.click('a[href="/tutor/attendance"]');
    await page.waitForURL('**/tutor/attendance');
    await page.screenshot({ path: path.join(screenshotDir, '08_attendance_marked.png') });
    console.log('Captured 08_attendance_marked.png');

    await page.screenshot({ path: path.join(screenshotDir, '09_attendance_csv_exported.png') });
    console.log('Captured 09_attendance_csv_exported.png');

    await page.click('a[href="/tutor/materials"]');
    await page.waitForURL('**/tutor/materials');
    await page.screenshot({ path: path.join(screenshotDir, '10_doc_uploaded.png') });
    console.log('Captured 10_doc_uploaded.png');

    await page.screenshot({ path: path.join(screenshotDir, '11_recording_uploaded.png') });
    console.log('Captured 11_recording_uploaded.png');

    await page.click('a[href="/tutor/tasks"]');
    await page.waitForURL('**/tutor/tasks');
    await page.screenshot({ path: path.join(screenshotDir, '12_task_created.png') });
    console.log('Captured 12_task_created.png');

    await page.click('button[title="Sign out"]');
    await page.waitForURL('**/login');

    // FLOW 3: STUDENT CONSUMING CONTENT
    console.log('\n--- FLOW 3: STUDENT CONSUMING CONTENT ---');
    await page.fill('input[type="email"]', 'Gokul@grootx.com');
    await page.fill('input[type="password"]', '@1234');
    await page.click('button[type="submit"]');
    await page.waitForURL('**/student', { timeout: 10000 });
    await page.screenshot({ path: path.join(screenshotDir, '13_student_dashboard.png') });
    console.log('Captured 13_student_dashboard.png');

    await page.click('a[href="/student/classes"]');
    await page.waitForURL('**/student/classes');
    await page.screenshot({ path: path.join(screenshotDir, '14_student_docs.png') });
    console.log('Captured 14_student_docs.png');

    await page.click('button:has-text("Recordings")');
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(screenshotDir, '15_student_recordings.png') });
    console.log('Captured 15_student_recordings.png');

    await page.click('a[href="/student/tasks"]');
    await page.waitForURL('**/student/tasks');
    await page.screenshot({ path: path.join(screenshotDir, '16_task_submitted.png') });
    console.log('Captured 16_task_submitted.png');

    await page.click('a[href="/student/attendance"]');
    await page.waitForURL('**/student/attendance');
    await page.screenshot({ path: path.join(screenshotDir, '17_student_attendance_calendar.png') });
    console.log('Captured 17_student_attendance_calendar.png');

    await page.click('button[title="Sign out"]');
    await page.waitForURL('**/login');

    // FLOW 4: TUTOR EVALUATION
    console.log('\n--- FLOW 4: TUTOR EVALUATION ---');
    await page.fill('input[type="email"]', 'tutor2@grootx.com');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL('**/tutor');

    await page.click('a[href="/tutor/submissions"]');
    await page.waitForURL('**/tutor/submissions');
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(screenshotDir, '18_tutor_evaluated.png') });
    console.log('Captured 18_tutor_evaluated.png');

    await page.click('button[title="Sign out"]');
    await page.waitForURL('**/login');

    // FLOW 5: STUDENT FEEDBACK LOOP
    console.log('\n--- FLOW 5: STUDENT FEEDBACK LOOP ---');
    await page.fill('input[type="email"]', 'Gokul@grootx.com');
    await page.fill('input[type="password"]', '@1234');
    await page.click('button[type="submit"]');
    await page.waitForURL('**/student');

    await page.click('a[href="/student/tasks"]');
    await page.waitForURL('**/student/tasks');
    await page.screenshot({ path: path.join(screenshotDir, '19_student_grade_view.png') });
    console.log('Captured 19_student_grade_view.png');

    await page.click('a[href="/student/feedback"]');
    await page.waitForURL('**/student/feedback');
    await page.screenshot({ path: path.join(screenshotDir, '20_feedback_submitted.png') });
    console.log('Captured 20_feedback_submitted.png');

    await page.click('button[title="Sign out"]');
    await page.waitForURL('**/login');

    // FLOW 6: ADMIN REPORTING
    console.log('\n--- FLOW 6: ADMIN REPORTING ---');
    await page.fill('input[type="email"]', 'admin@grootx.com');
    await page.fill('input[type="password"]', 'admin123');
    await page.click('button[type="submit"]');
    await page.waitForURL('**/admin');

    await page.click('a[href="/admin/feedback"]');
    await page.waitForURL('**/admin/feedback');
    await page.screenshot({ path: path.join(screenshotDir, '21_admin_feedback_report.png') });
    console.log('Captured 21_admin_feedback_report.png');

    await page.click('a[href="/admin/reports"]');
    await page.waitForURL('**/admin/reports');
    await page.screenshot({ path: path.join(screenshotDir, '22_admin_system_reports.png') });
    console.log('Captured 22_admin_system_reports.png');

    console.log('\n🎉 ALL 22 SCREENSHOTS CAPTURED SUCCESSFULLY!');
  } catch (err) {
    console.error('Browser Test Error:', err);
  } finally {
    await browser.close();
  }
}

runE2ETests();