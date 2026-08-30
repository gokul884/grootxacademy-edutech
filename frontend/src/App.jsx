import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Login from './pages/Login';

// Admin screens
import AdminDashboard from './pages/admin/AdminDashboard';
import BatchManagement from './pages/admin/BatchManagement';
import UserManagement from './pages/admin/UserManagement';
import ScheduleManagement from './pages/admin/ScheduleManagement';
import FeedbackReports from './pages/admin/FeedbackReports';
import SystemReports from './pages/admin/SystemReports';

// Tutor screens
import TutorDashboard from './pages/tutor/TutorDashboard';
import AttendanceManager from './pages/tutor/AttendanceManager';
import MaterialManager from './pages/tutor/MaterialManager';
import TaskManager from './pages/tutor/TaskManager';
import SubmissionReview from './pages/tutor/SubmissionReview';

// Student screens
import StudentDashboard from './pages/student/StudentDashboard';
import MyClasses from './pages/student/MyClasses';
import MyTasks from './pages/student/MyTasks';
import AttendanceCalendar from './pages/student/AttendanceCalendar';
import CourseFeedback from './pages/student/CourseFeedback';

function Layout() {
  const { user, loading } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white font-bold">
        Loading Groot X Academy Portal...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col overflow-x-hidden">
      <Header isMobileMenuOpen={isMobileMenuOpen} setIsMobileMenuOpen={setIsMobileMenuOpen} />
      <div className="flex flex-1 relative">
        <Sidebar isMobileMenuOpen={isMobileMenuOpen} setIsMobileMenuOpen={setIsMobileMenuOpen} />
        <main className="flex-1 p-3 sm:p-6 pb-20 md:pb-6 overflow-y-auto max-w-7xl w-full mx-auto min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function RoleGuard({ allowedRoles }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;

  if (!allowedRoles.includes(user.role)) {
    if (user.role === 'admin') return <Navigate to="/admin" replace />;
    if (user.role === 'tutor') return <Navigate to="/tutor" replace />;
    return <Navigate to="/student" replace />;
  }

  return <Outlet />;
}

function RootRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'admin') return <Navigate to="/admin" replace />;
  if (user.role === 'tutor') return <Navigate to="/tutor" replace />;
  return <Navigate to="/student" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route element={<Layout />}>
            <Route path="/" element={<RootRedirect />} />

            {/* Admin Routes */}
            <Route element={<RoleGuard allowedRoles={['admin']} />}>
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/batches" element={<BatchManagement />} />
              <Route path="/admin/users" element={<UserManagement />} />
              <Route path="/admin/schedule" element={<ScheduleManagement />} />
              <Route path="/admin/feedback" element={<FeedbackReports />} />
              <Route path="/admin/reports" element={<SystemReports />} />
            </Route>

            {/* Tutor Routes */}
            <Route element={<RoleGuard allowedRoles={['tutor', 'admin']} />}>
              <Route path="/tutor" element={<TutorDashboard />} />
              <Route path="/tutor/attendance" element={<AttendanceManager />} />
              <Route path="/tutor/materials" element={<MaterialManager />} />
              <Route path="/tutor/tasks" element={<TaskManager />} />
              <Route path="/tutor/submissions" element={<SubmissionReview />} />
            </Route>

            {/* Student Routes */}
            <Route element={<RoleGuard allowedRoles={['student']} />}>
              <Route path="/student" element={<StudentDashboard />} />
              <Route path="/student/classes" element={<MyClasses />} />
              <Route path="/student/tasks" element={<MyTasks />} />
              <Route path="/student/attendance" element={<AttendanceCalendar />} />
              <Route path="/student/feedback" element={<CourseFeedback />} />
            </Route>
          </Route>

          <Route path="*" element={<RootRedirect />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}