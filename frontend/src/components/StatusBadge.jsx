import React from 'react';

export default function StatusBadge({ status }) {
  const normalized = (status || '').toLowerCase();

  const styles = {
    present: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    completed: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    evaluated: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    scheduled: 'bg-amber-100 text-amber-800 border-amber-200',
    submitted: 'bg-orange-100 text-orange-800 border-orange-200',
    pending: 'bg-slate-100 text-slate-700 border-slate-200',
    absent: 'bg-rose-100 text-rose-800 border-rose-200',
    cancelled: 'bg-rose-100 text-rose-800 border-rose-200'
  };

  const labels = {
    present: 'Present',
    completed: 'Completed',
    evaluated: 'Evaluated',
    scheduled: 'Scheduled',
    submitted: 'Submitted',
    pending: 'Pending',
    absent: 'Absent',
    cancelled: 'Cancelled'
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${styles[normalized] || 'bg-slate-100 text-slate-800 border-slate-200'}`}>
      <span className="w-1.5 h-1.5 rounded-full mr-1.5 bg-current opacity-75"></span>
      {labels[normalized] || status}
    </span>
  );
}