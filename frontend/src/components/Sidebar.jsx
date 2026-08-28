import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  FolderGit2,
  Users,
  CalendarDays,
  MessageSquare,
  FileSpreadsheet,
  CheckSquare,
  FileText,
  Upload,
  FileCheck,
  GraduationCap,
  CalendarCheck,
  Star
} from 'lucide-react';

export default function Sidebar() {
  const { user } = useAuth();
  const role = user?.role || 'student';

  const navConfigs = {
    admin: [
      { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
      { to: '/admin/batches', label: 'Batch Management', icon: FolderGit2 },
      { to: '/admin/users', label: 'User Management', icon: Users },
      { to: '/admin/schedule', label: 'Schedule Sessions', icon: CalendarDays },
      { to: '/admin/feedback', label: 'Feedback Reports', icon: MessageSquare },
      { to: '/admin/reports', label: 'System CSV Reports', icon: FileSpreadsheet }
    ],
    tutor: [
      { to: '/tutor', label: 'Dashboard', icon: LayoutDashboard, end: true },
      { to: '/tutor/attendance', label: 'Mark Attendance', icon: CheckSquare },
      { to: '/tutor/materials', label: 'Session Materials', icon: Upload },
      { to: '/tutor/tasks', label: 'Task Assignments', icon: FileText },
      { to: '/tutor/submissions', label: 'Review Submissions', icon: FileCheck }
    ],
    student: [
      { to: '/student', label: 'Dashboard', icon: LayoutDashboard, end: true },
      { to: '/student/classes', label: 'My Classes & Materials', icon: GraduationCap },
      { to: '/student/tasks', label: 'My Tasks', icon: FileText },
      { to: '/student/attendance', label: 'Attendance Calendar', icon: CalendarCheck },
      { to: '/student/feedback', label: 'Course Feedback', icon: Star }
    ]
  };

  const navItems = navConfigs[role] || navConfigs.student;

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 min-h-[calc(100vh-4rem)] flex flex-col justify-between p-4 shrink-0">
      <div className="space-y-1">
        <div className="px-3 py-2 text-xs font-bold text-slate-500 uppercase tracking-wider">
          {role.toUpperCase()} PORTAL
        </div>
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all ${
                    isActive
                      ? 'bg-orange-600 text-white font-semibold shadow-md shadow-orange-900/40'
                      : 'hover:bg-slate-800 text-slate-400 hover:text-white'
                  }`
                }
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700/50 text-xs text-slate-400">
        <p className="font-semibold text-slate-200 mb-0.5">Logged in as {user?.role}</p>
        <p className="truncate">{user?.email}</p>
      </div>
    </aside>
  );
}