import React from 'react';

export default function StatCard({ title, value, icon: Icon, color = 'orange', subtitle }) {
  const colorStyles = {
    orange: 'bg-orange-50 text-orange-600 border-orange-200',
    green: 'bg-emerald-50 text-emerald-600 border-emerald-200',
    blue: 'bg-blue-50 text-blue-600 border-blue-200',
    slate: 'bg-slate-100 text-slate-700 border-slate-200'
  };

  return (
    <div className="bg-white rounded-xl p-4 sm:p-5 border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-2 sm:mb-3">
        <span className="text-xs sm:text-sm font-medium text-slate-500 truncate mr-2">{title}</span>
        {Icon && (
          <div className={`p-2 sm:p-2.5 rounded-lg border shrink-0 ${colorStyles[color] || colorStyles.orange}`}>
            <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
        )}
      </div>
      <div className="flex items-baseline gap-2 overflow-hidden">
        <span className="text-2xl sm:text-3xl font-bold font-mono text-slate-900 tracking-tight truncate">{value}</span>
      </div>
      {subtitle && <p className="text-[11px] sm:text-xs text-slate-500 mt-1 truncate">{subtitle}</p>}
    </div>
  );
}