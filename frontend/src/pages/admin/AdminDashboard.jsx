import React, { useState, useEffect } from 'react';
import { apiFetch } from '../../services/api';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import { FolderGit2, Users, CalendarDays, MessageSquare, Plus, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AdminDashboard() {
  const [batches, setBatches] = useState([]);
  const [users, setUsers] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [feedbackCount, setFeedbackCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [bData, uData, sData, fData] = await Promise.all([
          apiFetch('/admin/batches'),
          apiFetch('/admin/users'),
          apiFetch('/admin/sessions'),
          apiFetch('/admin/feedback')
        ]);
        setBatches(bData);
        setUsers(uData);
        setSessions(sData);
        setFeedbackCount(fData.feedback ? fData.feedback.length : 0);
      } catch (err) {
        console.error('Failed to load admin stats:', err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const totalStudents = users.filter(u => u.role === 'student').length;
  const totalTutors = users.filter(u => u.role === 'tutor').length;

  if (loading) {
    return <div className="p-8 text-slate-500 font-medium">Loading Admin Dashboard...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 font-heading">Admin Command Center</h2>
          <p className="text-sm text-slate-500">Overview of active batches, users, scheduling, and feedback reports</p>
        </div>
        <div className="flex gap-3">
          <Link
            to="/admin/batches"
            className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white font-semibold text-sm rounded-xl transition-all shadow-sm flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Create Batch
          </Link>
          <Link
            to="/admin/users"
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm rounded-xl transition-all shadow-sm flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Add User
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Active Batches"
          value={batches.length}
          icon={FolderGit2}
          color="orange"
          subtitle={`${totalStudents} Students enrolled`}
        />
        <StatCard
          title="Total Users"
          value={users.length}
          icon={Users}
          color="green"
          subtitle={`${totalTutors} Tutors, ${totalStudents} Students`}
        />
        <StatCard
          title="Class Sessions"
          value={sessions.length}
          icon={CalendarDays}
          color="blue"
          subtitle={`${sessions.filter(s => s.status === 'scheduled').length} Scheduled`}
        />
        <StatCard
          title="Course Feedback"
          value={feedbackCount}
          icon={MessageSquare}
          color="slate"
          subtitle="Admin Exclusive Access"
        />
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-slate-900 font-heading">Recent Batches Overview</h3>
          <Link to="/admin/batches" className="text-xs font-bold text-orange-600 hover:text-orange-700 flex items-center gap-1">
            View All Batches <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-slate-700 uppercase font-bold text-xs border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Course Name</th>
                <th className="py-3 px-4">Assigned Tutor</th>
                <th className="py-3 px-4">Students</th>
                <th className="py-3 px-4">Start Date</th>
                <th className="py-3 px-4">End Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {batches.slice(0, 5).map((batch) => (
                <tr key={batch.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-3.5 px-4 font-semibold text-slate-900">{batch.course_name}</td>
                  <td className="py-3.5 px-4 text-slate-700">{batch.tutor_name || 'Unassigned'}</td>
                  <td className="py-3.5 px-4 font-mono">{batch.student_count || 0}</td>
                  <td className="py-3.5 px-4">{batch.start_date}</td>
                  <td className="py-3.5 px-4">{batch.end_date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}