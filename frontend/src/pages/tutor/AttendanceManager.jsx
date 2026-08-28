import React, { useState, useEffect } from 'react';
import { apiFetch, downloadReport } from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import { CheckSquare, Save, Download, Check, X } from 'lucide-react';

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
      // Refresh session list status
      const updatedSessions = await apiFetch('/tutor/sessions');
      setSessions(updatedSessions);
    } catch (err) {
      alert(err.message || 'Failed to save attendance');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 font-heading">Session Attendance Marking</h2>
          <p className="text-sm text-slate-500">Mark student attendance per class session and export attendance reports</p>
        </div>
        <button
          onClick={() => downloadReport(`/reports/attendance/csv`, 'attendance_report.csv')}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm rounded-xl transition-all shadow-sm flex items-center gap-2 cursor-pointer"
        >
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <label className="text-xs font-bold text-slate-600 uppercase tracking-wider shrink-0">Select Class Session:</label>
          <select
            value={selectedSessionId}
            onChange={(e) => setSelectedSessionId(e.target.value)}
            className="w-full sm:w-auto px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm font-semibold outline-none focus:border-orange-500"
          >
            {sessions.map((s) => (
              <option key={s.id} value={s.id}>
                {s.course_name} — {s.title} ({s.date})
              </option>
            ))}
          </select>
        </div>

        {sessionInfo && (
          <div className="flex items-center gap-3">
            <StatusBadge status={sessionInfo.status} />
            <button
              onClick={handleSaveAttendance}
              disabled={saving || loading}
              className="px-5 py-2 bg-orange-600 hover:bg-orange-700 text-white font-bold text-sm rounded-xl transition-all shadow-sm flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Attendance'}
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <div className="p-8 text-slate-500 font-medium">Loading session student list...</div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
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
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                              currentStatus === 'present'
                                ? 'bg-emerald-600 text-white shadow-xs'
                                : 'text-slate-500 hover:text-slate-900'
                            }`}
                          >
                            <Check className="w-3.5 h-3.5" /> Present
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(s.student_id, 'absent')}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                              currentStatus === 'absent'
                                ? 'bg-rose-600 text-white shadow-xs'
                                : 'text-slate-500 hover:text-slate-900'
                            }`}
                          >
                            <X className="w-3.5 h-3.5" /> Absent
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}