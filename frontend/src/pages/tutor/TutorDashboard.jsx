import React, { useState, useEffect } from 'react';
import { apiFetch } from '../../services/api';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import { FolderGit2, CalendarDays, FileText, CheckSquare } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function TutorDashboard() {
  const [batches, setBatches] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [bData, sData, tData] = await Promise.all([
          apiFetch('/tutor/batches'),
          apiFetch('/tutor/sessions'),
          apiFetch('/tutor/tasks')
        ]);
        setBatches(bData);
        setSessions(sData);
        setTasks(tData);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const totalStudents = batches.reduce((acc, b) => acc + (b.student_count || 0), 0);
  const pendingEvaluations = tasks.reduce((acc, t) => acc + ((t.total_submissions || 0) - (t.evaluated_count || 0)), 0);

  if (loading) return <div className="p-8 text-slate-500 font-medium">Loading Tutor Dashboard...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 font-heading">Tutor Console</h2>
        <p className="text-sm text-slate-500">Manage assigned batches, mark session attendance, upload materials, and review student work</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Assigned Batches"
          value={batches.length}
          icon={FolderGit2}
          color="orange"
          subtitle={`${totalStudents} Total Students`}
        />
        <StatCard
          title="Class Sessions"
          value={sessions.length}
          icon={CalendarDays}
          color="green"
          subtitle={`${sessions.filter(s => s.status === 'completed').length} Completed`}
        />
        <StatCard
          title="Active Tasks"
          value={tasks.length}
          icon={FileText}
          color="blue"
          subtitle="Assigned Assignments"
        />
        <StatCard
          title="Pending Evaluations"
          value={pendingEvaluations}
          icon={CheckSquare}
          color="slate"
          subtitle="Submissions awaiting grade"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <h3 className="text-lg font-bold text-slate-900 font-heading">My Assigned Batches</h3>
          <div className="space-y-3">
            {batches.map((b) => (
              <div key={b.id} className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-900">{b.course_name}</h4>
                  <p className="text-xs text-slate-500">{b.start_date} — {b.end_date}</p>
                </div>
                <div className="text-right font-mono text-xs text-slate-600">
                  <span className="font-bold text-orange-600">{b.student_count || 0}</span> Students enrolled
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <h3 className="text-lg font-bold text-slate-900 font-heading">Upcoming & Recent Sessions</h3>
          <div className="space-y-3">
            {sessions.slice(0, 4).map((s) => (
              <div key={s.id} className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">{s.title}</h4>
                  <p className="text-xs text-slate-500 font-mono">{s.date} at {s.time}</p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={s.status} />
                  <Link
                    to="/tutor/attendance"
                    className="text-xs font-bold text-orange-600 hover:bg-orange-50 px-2 py-1 rounded-lg border border-orange-200"
                  >
                    Attendance
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}