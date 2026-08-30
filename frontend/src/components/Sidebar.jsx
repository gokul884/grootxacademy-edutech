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
  Star,
  X
} from 'lucide-react';

export default function Sidebar({ isMobileMenuOpen, setIsMobileMenuOpen }) {
  const { user } = useAuth();
  const role = user?.role || 'student';

  const navConfigs = {
    admin: [
      { to: '/admin', label: 'Dashboard', shortLabel: 'Overview', icon: LayoutDashboard, end: true },
      { to: '/admin/batches', label: 'Batch Management', shortLabel: 'Batches', icon: FolderGit2 },
      { to: '/admin/users', label: 'User Management', shortLabel: 'Users', icon: Users },
      { to: '/admin/schedule', label: 'Schedule Sessions', shortLabel: 'Schedule', icon: CalendarDays },
      { to: '/admin/feedback', label: 'Feedback Reports', shortLabel: 'Feedback', icon: MessageSquare },
      { to: '/admin/reports', label: 'System Reports', shortLabel: 'Reports', icon: FileSpreadsheet }
    ],
    tutor: [
      { to: '/tutor', label: 'Dashboard', shortLabel: 'Overview', icon: LayoutDashboard, end: true },
      { to: '/tutor/attendance', label: 'Mark Attendance', shortLabel: 'Attendance', icon: CheckSquare },
      { to: '/tutor/materials', label: 'Session Materials', shortLabel: 'Materials', icon: Upload },
      { to: '/tutor/tasks', label: 'Task Assignments', shortLabel: 'Tasks', icon: FileText },
      { to: '/tutor/submissions', label: 'Review Submissions', shortLabel: 'Review', icon: FileCheck }
    ],
    student: [
      { to: '/student', label: 'Dashboard', shortLabel: 'Overview', icon: LayoutDashboard, end: true },
      { to: '/student/classes', label: 'My Classes & Materials', shortLabel: 'Classes', icon: GraduationCap },
      { to: '/student/tasks', label: 'My Tasks', shortLabel: 'Tasks', icon: FileText },
      { to: '/student/attendance', label: 'Attendance Calendar', shortLabel: 'Attendance', icon: CalendarCheck },
      { to: '/student/feedback', label: 'Course Feedback', shortLabel: 'Feedback', icon: Star }
    ]
  };

  const navItems = navConfigs[role] || navConfigs.student;

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 bg-slate-900 text-slate-300 min-h-[calc(100vh-4rem)] flex-col justify-between p-4 shrink-0 border-r border-slate-800">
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
                    `flex items-center gap-3 px-3.5 py-3 rounded-xl font-medium text-sm transition-all min-h-[44px] ${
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

      {/* Mobile Drawer Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-40 md:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <div className="relative w-4/5 max-w-xs bg-slate-900 text-slate-300 h-full p-4 flex flex-col justify-between shadow-2xl z-50 animate-in slide-in-from-left duration-200">
            <div className="space-y-4">
              <div className="flex items-center justify-between px-2 pb-2 border-b border-slate-800">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  {role.toUpperCase()} MENU
                </span>
                <button
                  type="button"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-2 text-slate-400 hover:text-white rounded-lg min-w-[44px] min-h-[44px] flex items-center justify-center"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="space-y-1.5">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-3.5 px-4 py-3 rounded-xl font-medium text-sm transition-all min-h-[44px] ${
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

            <div className="p-3.5 bg-slate-800/80 rounded-xl border border-slate-700/50 text-xs text-slate-400">
              <p className="font-semibold text-slate-200 mb-0.5">Logged in as {user?.role}</p>
              <p className="truncate">{user?.email}</p>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 bg-slate-900 border-t border-slate-800 flex items-center justify-around px-1 py-1 md:hidden shadow-lg min-h-[56px]">
        {navItems.slice(0, 5).map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center py-1 px-2 rounded-xl text-[10px] font-semibold transition-all min-h-[44px] flex-1 ${
                  isActive
                    ? 'text-orange-500 font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`
              }
            >
              <Icon className="w-5 h-5 mb-0.5" />
              <span className="truncate max-w-[64px] text-center">{item.shortLabel || item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </>
  );
}