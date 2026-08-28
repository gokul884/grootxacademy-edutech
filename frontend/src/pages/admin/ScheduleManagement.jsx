import React, { useState, useEffect } from 'react';
import { apiFetch } from '../../services/api';
import Modal from '../../components/Modal';
import StatusBadge from '../../components/StatusBadge';
import { CalendarDays, Plus, Edit2, Trash2 } from 'lucide-react';

export default function ScheduleManagement() {
  const [sessions, setSessions] = useState([]);
  const [batches, setBatches] = useState([]);
  const [selectedBatch, setSelectedBatch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSession, setEditingSession] = useState(null);

  const [batchId, setBatchId] = useState('');
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [status, setStatus] = useState('scheduled');

  const loadData = async () => {
    try {
      const url = selectedBatch ? `/admin/sessions?batch_id=${selectedBatch}` : '/admin/sessions';
      const [sData, bData] = await Promise.all([
        apiFetch(url),
        apiFetch('/admin/batches')
      ]);
      setSessions(sData);
      setBatches(bData);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedBatch]);

  const handleOpenModal = (session = null) => {
    if (session) {
      setEditingSession(session);
      setBatchId(session.batch_id);
      setTitle(session.title || '');
      setDate(session.date);
      setTime(session.time);
      setStatus(session.status);
    } else {
      setEditingSession(null);
      setBatchId(selectedBatch || (batches[0]?.id || ''));
      setTitle('');
      setDate('');
      setTime('10:00 AM');
      setStatus('scheduled');
    }
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        batch_id: parseInt(batchId),
        title: title || 'Class Session',
        date,
        time,
        status
      };

      if (editingSession) {
        await apiFetch(`/admin/sessions/${editingSession.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload)
        });
      } else {
        await apiFetch('/admin/sessions', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
      }
      setIsModalOpen(false);
      loadData();
    } catch (err) {
      alert(err.message || 'Failed to save session');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this class session?')) {
      try {
        await apiFetch(`/admin/sessions/${id}`, { method: 'DELETE' });
        loadData();
      } catch (err) {
        alert('Failed to delete session');
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 font-heading">Schedule Class Sessions</h2>
          <p className="text-sm text-slate-500">Plan and schedule live sessions for all active course batches</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white font-semibold text-sm rounded-xl transition-all shadow-sm flex items-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Schedule New Session
        </button>
      </div>

      <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-slate-200">
        <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Filter by Batch:</label>
        <select
          value={selectedBatch}
          onChange={(e) => setSelectedBatch(e.target.value)}
          className="px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm font-semibold outline-none focus:border-orange-500"
        >
          <option value="">All Batches</option>
          {batches.map((b) => (
            <option key={b.id} value={b.id}>{b.course_name}</option>
          ))}
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-slate-700 uppercase font-bold text-xs border-b border-slate-200">
              <tr>
                <th className="py-3.5 px-4">Session Title</th>
                <th className="py-3.5 px-4">Batch Course</th>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4">Time</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {sessions.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-slate-900">{s.title}</td>
                  <td className="py-3.5 px-4 text-slate-700">{s.course_name}</td>
                  <td className="py-3.5 px-4 font-mono">{s.date}</td>
                  <td className="py-3.5 px-4 font-mono text-slate-500">{s.time}</td>
                  <td className="py-3.5 px-4">
                    <StatusBadge status={s.status} />
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        onClick={() => handleOpenModal(s)}
                        className="p-1.5 text-slate-400 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(s.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingSession ? 'Edit Class Session' : 'Schedule Class Session'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Select Batch</label>
            <select
              required
              disabled={!!editingSession}
              value={batchId}
              onChange={(e) => setBatchId(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 focus:border-orange-500 rounded-xl text-sm font-medium outline-none disabled:opacity-60"
            >
              <option value="">-- Choose Batch --</option>
              {batches.map((b) => (
                <option key={b.id} value={b.id}>{b.course_name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Session Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Session 1: React Fundamentals & Hooks"
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 focus:border-orange-500 rounded-xl text-sm font-medium outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Date</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 focus:border-orange-500 rounded-xl text-sm font-medium outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Time</label>
              <input
                type="text"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                placeholder="10:00 AM"
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 focus:border-orange-500 rounded-xl text-sm font-medium outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Session Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 focus:border-orange-500 rounded-xl text-sm font-medium outline-none"
            >
              <option value="scheduled">Scheduled</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white font-semibold text-sm rounded-xl shadow-sm"
            >
              {editingSession ? 'Save Changes' : 'Schedule Session'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}