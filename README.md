# 🚀 Groot X Academy Portal LMS

Full-Stack Learning Management System (LMS) web application called **Groot X Academy Portal** with three role-based portals: **Admin**, **Tutor**, and **Student**.

---

## 🌟 Key Features & Role Portals

### 🛡️ Admin Portal
- **Batch Management**: Create, edit, delete course batches, and assign designated tutors.
- **User Management**: Manage Student, Tutor, and Admin accounts with role filters and batch assignments.
- **Schedule Sessions**: Plan and schedule live class sessions with date/time pickers.
- **Feedback Reports (Admin Exclusive!)**: View aggregated 5-star rating analytics and qualitative student comments across course metrics. Hidden from Tutors.
- **System CSV Export**: One-click download for Attendance reports and Task Submissions reports.

### 👨‍🏫 Tutor Portal
- **Tutor Console**: Dashboard tracking assigned batches, class sessions, and pending evaluations.
- **Attendance Manager**: Interactive student checklist with Present/Absent toggle switches, batch saving, and CSV export.
- **Session Materials Upload**: Tag PDF documents or MP4/YouTube recordings to specific class sessions with Segmented Toggle filters (`Documents` vs `Recordings`).
- **Task Assignments**: Create coursework assignments with due dates and reference spec attachment uploads.
- **Submission Review & Grading**: Evaluate student project submissions, download student work files, assign numerical scores (0-100), and write feedback comments.

### 🎓 Student Portal
- **Student Learning Hub**: Real-time progress metrics including Attendance % (JetBrains Mono font), Completed Tasks count, upcoming class countdown, and recent materials feed.
- **My Classes & Materials**: Class sessions browser with Segmented Toggle filter for `Documents` vs `Recordings` and direct file access.
- **My Tasks**: Task assignment list with status badges (`Pending`, `Submitted`, `Evaluated`), drag-and-drop file upload submission, and grade/feedback viewer.
- **Attendance Calendar**: Attendance record history with Present (emerald) / Absent (rose) status badges.
- **Course Feedback**: 5-question 1-to-5 star rating form with comment field.

---

## 🛠️ Tech Stack

- **Frontend**: React, Vite, Tailwind CSS, Lucide React, Space Grotesk / Inter / JetBrains Mono fonts.
- **Backend**: Node.js, Express REST API, Multer file upload handling, JWT session auth.
- **Database**: SQLite3 with foreign keys enabled, indexed queries, and seed data.

---

## 🚀 Getting Started

### 1. Prerequisites
- Node.js (v18+) & npm

### 2. Backend Setup
```bash
cd backend
npm install
node db/seed.js   # Seed initial database
npm start         # Starts Express server on http://localhost:5000
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev       # Starts Vite dev server on http://localhost:5173
```

---

## 🔑 Quick Demo Login Credentials

| Role | Email | Password |
|---|---|---|
| 👑 Admin | `admin@grootx.com` | `admin123` |
| 👨‍🏫 Tutor 1 | `tutor1@grootx.com` | `password123` |
| 👨‍🏫 Tutor 2 | `tutor2@grootx.com` | `password123` |
| 🎓 Student 1 | `student1@grootx.com` | `password123` |
| 🎓 Student 2 | `student2@grootx.com` | `password123` |