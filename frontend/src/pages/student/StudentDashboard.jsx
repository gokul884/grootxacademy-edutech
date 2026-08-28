import React, { useState, useEffect } from 'react';
import { apiFetch } from '../../services/api';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import { GraduationCap, CheckCircle2, CalendarDays, BookOpen, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function StudentDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const res = await apiFetch('/student/dashboard');
        setData(res);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, []);

  if (loading) return <div className="p-8 text-slate-500 font-medium">Loading Student Dashboard...</div>;

  if (!data?.has_batch) {
    return (
      <div className="p-8 bg-white rounded-2xl border border-slate-200 text-center space-y-3">
        <GraduationCap className="w-12 h-12 mx-auto text-orange-500" />
        <h2 className="text-xl font-bold text-slate-900 font-heading">Welcome to Groot X Academy!</h2>
        <p className="text-sm text-slate-500 max-w-md mx-auto">You are currently not enrolled in an active batch. Please contact your administrator.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 font-heading">Student Learning Hub</h2>
        <p className="text-sm text-slate-500">Track your attendance rate, task submissions, and class session materials for <strong className="text-slate-800">{data.batch_name}</strong></p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Attendance Rate"
          value={`${data.attendance_percentage}%`}
          icon={GraduationCap}
          color={data.attendance_percentage >= 80 ? 'green' : 'orange'}
          subtitle={`${data.present_count} / ${data.total_completed_sessions} Sessions Attended`}
        />
        <StatCard
          title="Task Completion"
          value={`${data.completed_tasks} / ${data.total_tasks}`}
          icon={CheckCircle2}
          color="orange"
          subtitle={`${data.total_tasks - data.completed_tasks} Pending Tasks`}
        />
        <StatCard
          title="Upcoming Classes"
          value={data.upcoming_sessions.length}
          icon={CalendarDays}
          color="blue"
          subtitle="Scheduled Live Sessions"
        />
        <StatCard
          title="Recent Materials"
          value={data.recent_materials.length}
          icon={BookOpen}
          color="slate"
          subtitle="Docs & Recordings"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-900 font-heading">Upcoming Class Sessions</h3>
            <Link to="/student/classes" className="text-xs font-bold text-orange-600 hover:underline">
              View All
            </Link>
          </div>
          <div className="space-y-3">
            {data.upcoming_sessions.map((s) => (
              <div key={s.id} className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">{s.title}</h4>
                  <p className="text-xs text-slate-500">Tutor: {s.tutor_name || 'Assigned Tutor'}</p>
                </div>
                <div className="text-right">
                  <span className="font-mono text-xs font-bold text-orange-600 block">{s.date}</span>
                  <span className="text-xs text-slate-400 font-mono">{s.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-900 font-heading">Recently Uploaded Materials</h3>
            <Link to="/student/classes" className="text-xs font-bold text-orange-600 hover:underline">
              Browse Portal
            </Link>
          </div>
          <div className="space-y-3">
            {data.recent_materials.map((m) => (
              <div key={m.id} className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">{m.title}</h4>
                  <p className="text-xs text-slate-500">{m.session_title}</p>
                </div>
                <span className="px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-xs font-bold capitalize text-slate-700">
                  {m.type}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}