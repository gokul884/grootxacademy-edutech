import React, { useState, useEffect } from 'react';
import { apiFetch } from '../../services/api';
import Modal from '../../components/Modal';
import DropZone from '../../components/DropZone';
import { FileText, Plus, Calendar, Paperclip, Users, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function TaskManager() {
  const [tasks, setTasks] = useState([]);
  const [batches, setBatches] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [batchId, setBatchId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [attachment, setAttachment] = useState(null);

  const loadData = async () => {
    try {
      const [tRes, bRes] = await Promise.all([
        apiFetch('/tutor/tasks'),
        apiFetch('/tutor/batches')
      ]);
      setTasks(tRes);
      setBatches(bRes);
      if (bRes.length > 0) setBatchId(bRes[0].id);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append('batch_id', batchId);
      formData.append('title', title);
      formData.append('description', description);
      formData.append('due_date', dueDate);
      if (attachment) formData.append('attachment', attachment);

      await apiFetch('/tutor/tasks', {
        method: 'POST',
        body: formData
      });

      setIsModalOpen(false);
      setTitle('');
      setDescription('');
      setDueDate('');
      setAttachment(null);
      loadData();
    } catch (err) {
      alert(err.message || 'Failed to create task');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 font-heading">Task Assignments</h2>
          <p className="text-sm text-slate-500">Create coursework tasks, upload reference specs, and track student submissions</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white font-semibold text-sm rounded-xl transition-all shadow-sm flex items-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Create New Task
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {tasks.map((task) => (
          <div key={task.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4 hover:border-orange-300 transition-all flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between">
                <div>
                  <span className="px-2.5 py-0.5 bg-orange-100 text-orange-800 text-xs font-bold rounded-md">
                    {task.course_name}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 font-heading mt-2">{task.title}</h3>
                </div>
                <Link
                  to="/tutor/submissions"
                  className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-lg transition-colors shrink-0"
                >
                  Review Work
                </Link>
              </div>

              <p className="text-sm text-slate-600 mt-2 line-clamp-2">{task.description}</p>

              <div className="flex items-center gap-4 mt-4 text-xs font-medium text-slate-500">
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-orange-500" />
                  <span>Due: <strong className="text-slate-800 font-mono">{task.due_date}</strong></span>
                </div>
                {task.attachment_url && (
                  <a
                    href={`http://localhost:5000${task.attachment_url}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 text-orange-600 font-bold hover:underline"
                  >
                    <Paperclip className="w-3.5 h-3.5" /> Spec PDF
                  </a>
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-medium text-slate-600">
              <span>Submissions: <strong className="font-mono text-slate-900">{task.total_submissions} / {task.total_students}</strong></span>
              <span className="text-emerald-700 font-semibold">{task.evaluated_count} Evaluated</span>
            </div>
          </div>
        ))}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Create Coursework Task"
      >
        <form onSubmit={handleCreateTask} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Target Batch</label>
            <select
              required
              value={batchId}
              onChange={(e) => setBatchId(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 focus:border-orange-500 rounded-xl text-sm font-medium outline-none"
            >
              {batches.map((b) => (
                <option key={b.id} value={b.id}>{b.course_name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Task Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Task 2: Interactive React Dashboard"
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 focus:border-orange-500 rounded-xl text-sm font-medium outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Description / Requirements</label>
            <textarea
              rows="3"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide detailed instructions..."
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 focus:border-orange-500 rounded-xl text-sm font-medium outline-none"
            ></textarea>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Due Date</label>
            <input
              type="date"
              required
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 focus:border-orange-500 rounded-xl text-sm font-medium outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Attachment (Optional Spec PDF/ZIP)</label>
            <DropZone
              selectedFile={attachment}
              onFileSelect={setAttachment}
              onClear={() => setAttachment(null)}
              label="Upload reference files"
            />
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
              Create Task
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}