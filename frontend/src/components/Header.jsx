import React from 'react';
import { useAuth } from '../context/AuthContext';
import { LogOut, User, Shield, GraduationCap, BookOpen } from 'lucide-react';

export default function Header() {
  const { user, logout } = useAuth();

  const roleBadges = {
    admin: { label: 'Admin', style: 'bg-purple-100 text-purple-800 border-purple-200', icon: Shield },
    tutor: { label: 'Tutor', style: 'bg-emerald-100 text-emerald-800 border-emerald-200', icon: BookOpen },
    student: { label: 'Student', style: 'bg-orange-100 text-orange-800 border-orange-200', icon: GraduationCap }
  };

  const currentRole = roleBadges[user?.role] || roleBadges.student;
  const RoleIcon = currentRole.icon;

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-30 shadow-xs">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-orange-600 flex items-center justify-center text-white font-bold text-lg font-heading shadow-md shadow-orange-500/20">
          X
        </div>
        <div>
          <h1 className="text-lg font-bold text-slate-900 leading-none">GROOT X ACADEMY</h1>
          <p className="text-xs text-slate-400 font-medium">Learning Portal</p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {user?.batch_name && (
          <span className="hidden md:inline-flex items-center gap-1.5 px-3 py-1 bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold border border-slate-200">
            Batch: {user.batch_name}
          </span>
        )}

        <div className="flex items-center gap-3 pl-4 border-l border-slate-200">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-semibold text-slate-900 leading-tight">{user?.name}</p>
            <p className="text-xs text-slate-400">{user?.email}</p>
          </div>

          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border ${currentRole.style}`}>
            <RoleIcon className="w-3.5 h-3.5" />
            {currentRole.label}
          </span>

          <button
            onClick={logout}
            title="Sign out"
            className="p-2 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors ml-1"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
}