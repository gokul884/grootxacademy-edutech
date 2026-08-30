import React, { useState, useEffect } from 'react';
import { apiFetch } from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import { CalendarCheck, CheckCircle2, XCircle, Clock } from 'lucide-react';

export default function AttendanceCalendar() {
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadAttendance = async () => {
      try {
        const res = await apiFetch('/student/attendance');
        setAttendance(res.attendance || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadAttendance();
  }, []);

  if (loading) return <div className="p-8 text-slate-500 font-medium text-center">Loading attendance records...</div>;

  const completed = attendance.filter(a => a.session_status === 'completed');
  const presentCount = completed.filter(a => a.student_status === 'present').length;
  const pct = completed.length > 0 ? Math.round((presentCount / completed.length) * 100) : 100;

  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 font-heading">Attendance History & Calendar</h2>
        <p className="text-xs sm:text-sm text-slate-500">Track your overall session attendance and historical records</p>
      </div>

      <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 bg-orange-100 text-orange-600 rounded-xl shrink-0">
            <CalendarCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Overall Rate</p>
            <p className="text-2xl font-bold font-mono text-slate-900">{pct}% Attended</p>
          </div>
        </div>

        <div className="text-left sm:text-right text-xs font-medium text-slate-500 font-mono">
          <span className="text-emerald-700 font-bold">{presentCount} Present</span> / {completed.length} Completed Sessions
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-slate-700 uppercase font-bold text-xs border-b border-slate-200">
              <tr>
                <th className="py-3.5 px-4">Class Session Title</th>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4">Time</th>
                <th className="py-3.5 px-4">Session Status</th>
                <th className="py-3.5 px-4 text-right">My Attendance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {attendance.map((a) => (
                <tr key={a.session_id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-slate-900">{a.title}</td>
                  <td className="py-3.5 px-4 font-mono">{a.date}</td>
                  <td className="py-3.5 px-4 font-mono text-slate-400">{a.time}</td>
                  <td className="py-3.5 px-4">
                    <StatusBadge status={a.session_status} />
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    {a.session_status === 'completed' ? (
                      a.student_status === 'present' ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Present
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-full border border-rose-200">
                          <XCircle className="w-3.5 h-3.5" /> Absent
                        </span>
                      )
                    ) : (
                      <span className="text-xs text-slate-400 font-normal">Upcoming</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden divide-y divide-slate-100 p-3 space-y-3">
          {attendance.map((a) => (
            <div key={a.session_id} className="p-3.5 bg-slate-50/70 rounded-xl border border-slate-200 space-y-2.5">
              <div className="flex items-start justify-between">
                <h4 className="font-bold text-slate-900 text-sm">{a.title}</h4>
                <StatusBadge status={a.session_status} />
              </div>

              <div className="flex items-center justify-between text-xs font-mono text-slate-500 pt-1">
                <span>{a.date} at {a.time}</span>
                {a.session_status === 'completed' ? (
                  a.student_status === 'present' ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Present
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-full border border-rose-200">
                      <XCircle className="w-3.5 h-3.5" /> Absent
                    </span>
                  )
                ) : (
                  <span className="text-xs text-slate-400 flex items-center gap-1 font-sans">
                    <Clock className="w-3.5 h-3.5" /> Upcoming
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}