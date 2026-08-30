import React, { useState, useEffect } from 'react';
import { apiFetch, downloadReport } from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import { CheckSquare, Save, Download, Check, X, Users } from 'lucide-react';

export default function AttendanceManager() {
  const [sessions, setSessions] = useState([]);
  const [selectedSessionId, setSelectedSessionId] = useState('');
  const [sessionInfo, setSessionInfo] = useState(null);
  const [students, setStudents] = useState([]);
  const [attendanceMap, setAttendanceMap] = useState({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadSessions = async () => {
      try {
        const data = await apiFetch('/tutor/sessions');
        setSessions(data);
        if (data.length > 0) {
          setSelectedSessionId(data[0].id);
        }
      } catch (err) {
        console.error(err);
      }
    };
    loadSessions();
  }, []);

  useEffect(() => {
    if (!selectedSessionId) return;

    const loadSessionAttendance = async () => {
      setLoading(true);
      try {
        const res = await apiFetch(`/tutor/sessions/${selectedSessionId}/attendance`);
        setSessionInfo(res.session);
        setStudents(res.students);

        const initialMap = {};
        res.students.forEach((s) => {
          initialMap[s.student_id] = s.attendance_status || 'present';
        });
        setAttendanceMap(initialMap);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadSessionAttendance();
  }, [selectedSessionId]);

  const handleToggleStatus = (studentId, status) => {
    setAttendanceMap((prev) => ({
      ...prev,
      [studentId]: status
    }));
  };

  const handleSaveAttendance = async () => {
    setSaving(true);
    try {
      const records = Object.keys(attendanceMap).map((student_id) => ({
        student_id: parseInt(student_id),
        status: attendanceMap[student_id]
      }));

      await apiFetch(`/tutor/sessions/${selectedSessionId}/attendance`, {
        method: 'POST',
        body: JSON.stringify({ records })
      });

      alert('Attendance recorded successfully!');
      const updatedSessions = await apiFetch('/tutor/sessions');
      setSessions(updatedSessions);
    } catch (err) {
      alert(err.message || 'Failed to save attendance');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 font-heading">Session Attendance Marking</h2>
          <p className="text-xs sm:text-sm text-slate-500">Mark student attendance per class session and export reports</p>
        </div>
        <button
          onClick={() => downloadReport(`/reports/attendance/csv`, 'attendance_report.csv')}
          className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs sm:text-sm rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer min-h-[44px] w-full sm:w-auto"
        >
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      {/* Sticky Filter & Action Header */}
      <div className="bg-white p-3.5 sm:p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sticky top-16 z-20 shadow-xs">
        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <label className="text-xs font-bold text-slate-600 uppercase tracking-wider shrink-0 hidden xs:inline">Session:</label>
          <select
            value={selectedSessionId}
            onChange={(e) => setSelectedSessionId(e.target.value)}
            className="w-full sm:w-auto px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-base sm:text-sm font-semibold outline-none focus:border-orange-500 min-h-[44px]"
          >
            {sessions.map((s) => (
              <option key={s.id} value={s.id}>
                {s.course_name} — {s.title} ({s.date})
              </option>
            ))}
          </select>
        </div>

        {sessionInfo && (
          <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
            <StatusBadge status={sessionInfo.status} />
            <button
              onClick={handleSaveAttendance}
              disabled={saving || loading}
              className="px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs sm:text-sm rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 min-h-[44px] flex-1 sm:flex-initial"
            >
              <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Attendance'}
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <div className="p-8 text-slate-500 font-medium text-center">Loading session student list...</div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          {/* Desktop Table View (hidden on mobile) */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 text-slate-700 uppercase font-bold text-xs border-b border-slate-200">
                <tr>
                  <th className="py-3.5 px-4">Student Name</th>
                  <th className="py-3.5 px-4">Email</th>
                  <th className="py-3.5 px-4 text-center">Attendance Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {students.map((s) => {
                  const currentStatus = attendanceMap[s.student_id] || 'present';
                  return (
                    <tr key={s.student_id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-slate-900">{s.name}</td>
                      <td className="py-3.5 px-4 text-slate-600">{s.email}</td>
                      <td className="py-3.5 px-4 text-center">
                        <div className="inline-flex p-1 bg-slate-100 border border-slate-200 rounded-xl">
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(s.student_id, 'present')}
                            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer min-h-[40px] ${
                              currentStatus === 'present'
                                ? 'bg-emerald-600 text-white shadow-xs'
                                : 'text-slate-500 hover:text-slate-900'
                            }`}
                          >
                            <Check className="w-4 h-4" /> Present
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(s.student_id, 'absent')}
                            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer min-h-[40px] ${
                              currentStatus === 'absent'
                                ? 'bg-rose-600 text-white shadow-xs'
                                : 'text-slate-500 hover:text-slate-900'
                            }`}
                          >
                            <X className="w-4 h-4" /> Absent
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card Roster (visible on mobile <768px) */}
          <div className="md:hidden divide-y divide-slate-100 p-2 space-y-3">
            {students.map((s) => {
              const currentStatus = attendanceMap[s.student_id] || 'present';
              return (
                <div key={s.student_id} className="p-3.5 bg-slate-50/70 rounded-xl border border-slate-200 space-y-3">
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">{s.name}</h4>
                    <p className="text-xs text-slate-500 font-mono truncate">{s.email}</p>
                  </div>
                  <div className="flex gap-2 p-1 bg-white border border-slate-200 rounded-xl">
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(s.student_id, 'present')}
                      className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer min-h-[44px] ${
                        currentStatus === 'present'
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <Check className="w-4 h-4" /> Present
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(s.student_id, 'absent')}
                      className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer min-h-[44px] ${
                        currentStatus === 'absent'
                          ? 'bg-rose-600 text-white shadow-xs'
                          : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <X className="w-4 h-4" /> Absent
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}