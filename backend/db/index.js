const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

function initDb() {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      db.run("PRAGMA foreign_keys = ON");

      // Users table
      db.run(
        "CREATE TABLE IF NOT EXISTS users (" +
        "  id INTEGER PRIMARY KEY AUTOINCREMENT," +
        "  name TEXT NOT NULL," +
        "  email TEXT UNIQUE NOT NULL," +
        "  password TEXT NOT NULL," +
        "  role TEXT CHECK(role IN ('admin', 'tutor', 'student')) NOT NULL," +
        "  batch_id INTEGER," +
        "  created_at DATETIME DEFAULT CURRENT_TIMESTAMP," +
        "  FOREIGN KEY (batch_id) REFERENCES batches(id) ON DELETE SET NULL" +
        ")"
      );

      // Batches table
      db.run(
        "CREATE TABLE IF NOT EXISTS batches (" +
        "  id INTEGER PRIMARY KEY AUTOINCREMENT," +
        "  course_name TEXT NOT NULL," +
        "  start_date TEXT NOT NULL," +
        "  end_date TEXT NOT NULL," +
        "  tutor_id INTEGER," +
        "  created_at DATETIME DEFAULT CURRENT_TIMESTAMP," +
        "  FOREIGN KEY (tutor_id) REFERENCES users(id) ON DELETE SET NULL" +
        ")"
      );

      // ClassSessions table
      db.run(
        "CREATE TABLE IF NOT EXISTS class_sessions (" +
        "  id INTEGER PRIMARY KEY AUTOINCREMENT," +
        "  batch_id INTEGER NOT NULL," +
        "  date TEXT NOT NULL," +
        "  time TEXT NOT NULL," +
        "  title TEXT DEFAULT 'Class Session'," +
        "  status TEXT CHECK(status IN ('scheduled', 'completed', 'cancelled')) DEFAULT 'scheduled'," +
        "  FOREIGN KEY (batch_id) REFERENCES batches(id) ON DELETE CASCADE" +
        ")"
      );

      // Attendance table
      db.run(
        "CREATE TABLE IF NOT EXISTS attendance (" +
        "  id INTEGER PRIMARY KEY AUTOINCREMENT," +
        "  session_id INTEGER NOT NULL," +
        "  student_id INTEGER NOT NULL," +
        "  status TEXT CHECK(status IN ('present', 'absent')) NOT NULL," +
        "  UNIQUE(session_id, student_id)," +
        "  FOREIGN KEY (session_id) REFERENCES class_sessions(id) ON DELETE CASCADE," +
        "  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE" +
        ")"
      );

      // Materials table
      db.run(
        "CREATE TABLE IF NOT EXISTS materials (" +
        "  id INTEGER PRIMARY KEY AUTOINCREMENT," +
        "  session_id INTEGER NOT NULL," +
        "  type TEXT CHECK(type IN ('document', 'recording')) NOT NULL," +
        "  file_url TEXT NOT NULL," +
        "  title TEXT NOT NULL," +
        "  created_at DATETIME DEFAULT CURRENT_TIMESTAMP," +
        "  FOREIGN KEY (session_id) REFERENCES class_sessions(id) ON DELETE CASCADE" +
        ")"
      );

      // Tasks table
      db.run(
        "CREATE TABLE IF NOT EXISTS tasks (" +
        "  id INTEGER PRIMARY KEY AUTOINCREMENT," +
        "  batch_id INTEGER NOT NULL," +
        "  tutor_id INTEGER NOT NULL," +
        "  title TEXT NOT NULL," +
        "  description TEXT," +
        "  due_date TEXT NOT NULL," +
        "  attachment_url TEXT," +
        "  created_at DATETIME DEFAULT CURRENT_TIMESTAMP," +
        "  FOREIGN KEY (batch_id) REFERENCES batches(id) ON DELETE CASCADE," +
        "  FOREIGN KEY (tutor_id) REFERENCES users(id) ON DELETE CASCADE" +
        ")"
      );

      // Submissions table
      db.run(
        "CREATE TABLE IF NOT EXISTS submissions (" +
        "  id INTEGER PRIMARY KEY AUTOINCREMENT," +
        "  task_id INTEGER NOT NULL," +
        "  student_id INTEGER NOT NULL," +
        "  file_url TEXT NOT NULL," +
        "  submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP," +
        "  status TEXT CHECK(status IN ('submitted', 'evaluated')) DEFAULT 'submitted'," +
        "  score INTEGER," +
        "  tutor_feedback TEXT," +
        "  UNIQUE(task_id, student_id)," +
        "  FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE," +
        "  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE" +
        ")"
      );

      // Feedback table
      db.run(
        "CREATE TABLE IF NOT EXISTS feedback (" +
        "  id INTEGER PRIMARY KEY AUTOINCREMENT," +
        "  student_id INTEGER NOT NULL," +
        "  batch_id INTEGER NOT NULL," +
        "  q1_rating INTEGER CHECK(q1_rating BETWEEN 1 AND 5) NOT NULL," +
        "  q2_rating INTEGER CHECK(q2_rating BETWEEN 1 AND 5) NOT NULL," +
        "  q3_rating INTEGER CHECK(q3_rating BETWEEN 1 AND 5) NOT NULL," +
        "  q4_rating INTEGER CHECK(q4_rating BETWEEN 1 AND 5) NOT NULL," +
        "  q5_rating INTEGER CHECK(q5_rating BETWEEN 1 AND 5) NOT NULL," +
        "  comment TEXT," +
        "  created_at DATETIME DEFAULT CURRENT_TIMESTAMP," +
        "  UNIQUE(student_id, batch_id)," +
        "  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE," +
        "  FOREIGN KEY (batch_id) REFERENCES batches(id) ON DELETE CASCADE" +
        ")",
        (err) => {
          if (err) reject(err);
          else resolve();
        }
      );
    });
  });
}

function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve({ id: this.lastID, changes: this.changes });
    });
  });
}

function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

module.exports = {
  db,
  initDb,
  run,
  get,
  all
};