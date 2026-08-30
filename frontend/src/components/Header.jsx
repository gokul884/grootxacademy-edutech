import React from 'react';
import { useAuth } from '../context/AuthContext';
import { LogOut, Shield, BookOpen, GraduationCap, Menu, X } from 'lucide-react';

export default function Header({ isMobileMenuOpen, setIsMobileMenuOpen }) {
  const { user, logout } = useAuth();

  const roleBadges = {
    admin: { label: 'Admin', style: 'bg-purple-100 text-purple-800 border-purple-200', icon: Shield },
    tutor: { label: 'Tutor', style: 'bg-emerald-100 text-emerald-800 border-emerald-200', icon: BookOpen },
    student: { label: 'Student', style: 'bg-orange-100 text-orange-800 border-orange-200', icon: GraduationCap }
  };

  const currentRole = roleBadges[user?.role] || roleBadges.student;
  const RoleIcon = currentRole.icon;

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30 shadow-xs">
      <div className="flex items-center gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          aria-label="Toggle navigation menu"
          className="md:hidden p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 min-w-[44px] min-h-[44px] flex items-center justify-center transition-colors"
        >
          {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>

        <div className="w-9 h-9 rounded-xl bg-orange-600 flex items-center justify-center text-white font-bold text-lg font-heading shadow-md shadow-orange-500/20 shrink-0">
          X
        </div>
        <div>
          <h1 className="text-base sm:text-lg font-bold text-slate-900 leading-none">GROOT X ACADEMY</h1>
          <p className="text-[10px] sm:text-xs text-slate-400 font-medium">Learning Portal</p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        {user?.batch_name && (
          <span className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1 bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold border border-slate-200 truncate max-w-[200px]">
            Batch: {user.batch_name}
          </span>
        )}

        <div className="flex items-center gap-2 sm:gap-3 pl-2 sm:pl-4 border-l border-slate-200">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-semibold text-slate-900 leading-tight">{user?.name}</p>
            <p className="text-xs text-slate-400 truncate max-w-[150px]">{user?.email}</p>
          </div>

          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border ${currentRole.style}`}>
            <RoleIcon className="w-3.5 h-3.5" />
            <span className="hidden xs:inline">{currentRole.label}</span>
          </span>

          <button
            onClick={logout}
            title="Sign out"
            aria-label="Sign out"
            className="p-2 text-slate-400 hover:text-rose-600 rounded-xl hover:bg-rose-50 transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
}