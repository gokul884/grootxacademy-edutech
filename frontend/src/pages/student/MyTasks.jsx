import React, { useState, useEffect } from 'react';
import { apiFetch } from '../../services/api';
import Modal from '../../components/Modal';
import DropZone from '../../components/DropZone';
import StatusBadge from '../../components/StatusBadge';
import { FileText, Calendar, Upload, Award, ExternalLink, Paperclip, MessageSquare } from 'lucide-react';

export default function MyTasks() {
  const [tasks, setTasks] = useState([]);
  const [selectedTask, setSelectedTask] = useState(null);
  const [submissionFile, setSubmissionFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const loadTasks = async () => {
    try {
      const data = await apiFetch('/student/tasks');
      setTasks(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const handleOpenSubmitModal = (task) => {
    setSelectedTask(task);
    setSubmissionFile(null);
    setIsModalOpen(true);
  };

  const handleSubmitTask = async (e) => {
    e.preventDefault();
    if (!submissionFile) return alert('Please select a file to upload');

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('file', submissionFile);

      await apiFetch(`/student/tasks/${selectedTask.id}/submit`, {
        method: 'POST',
        body: formData
      });

      alert('Task submitted successfully!');
      setIsModalOpen(false);
      loadTasks();
    } catch (err) {
      alert(err.message || 'Failed to submit assignment');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 font-heading">My Coursework Tasks</h2>
        <p className="text-sm text-slate-500">Submit assignments, view evaluated grades, and read tutor feedback</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {tasks.map((t) => (
          <div key={t.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4 flex flex-col justify-between hover:border-orange-300 transition-all">
            <div>
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 font-heading">{t.title}</h3>
                  <p className="text-xs text-slate-400 mt-0.5">Assigned by {t.tutor_name}</p>
                </div>
                <StatusBadge status={t.submission_status || 'pending'} />
              </div>

              <p className="text-sm text-slate-600 mt-2">{t.description}</p>

              <div className="flex items-center justify-between mt-4 text-xs font-medium text-slate-500">
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-orange-500" />
                  <span>Due: <strong className="font-mono text-slate-800">{t.due_date}</strong></span>
                </div>
                {t.attachment_url && (
                  <a
                    href={`http://localhost:5000${t.attachment_url}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 text-orange-600 font-bold hover:underline"
                  >
                    <Paperclip className="w-3.5 h-3.5" /> Spec PDF
                  </a>
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100">
              {t.submission_status === 'evaluated' ? (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl space-y-1 text-xs">
                  <div className="flex items-center justify-between font-bold text-emerald-900">
                    <span className="flex items-center gap-1"><Award className="w-4 h-4 text-emerald-600" /> Evaluated Grade:</span>
                    <span className="font-mono text-sm">{t.score} / 100</span>
                  </div>
                  {t.tutor_feedback && (
                    <p className="text-slate-700 italic pt-1">"{t.tutor_feedback}"</p>
                  )}
                </div>
              ) : (
                <div className="flex items-center justify-between">
                  {t.submission_status === 'submitted' ? (
                    <span className="text-xs font-semibold text-orange-600">
                      Submitted on {t.submitted_at?.split('T')[0] || t.submitted_at}
                    </span>
                  ) : (
                    <span className="text-xs font-semibold text-rose-500">Awaiting Submission</span>
                  )}
                  <button
                    onClick={() => handleOpenSubmitModal(t)}
                    className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all cursor-pointer"
                  >
                    {t.submission_status === 'submitted' ? 'Resubmit Work' : 'Submit Task'}
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={`Submit Task: ${selectedTask?.title || ''}`}
      >
        <form onSubmit={handleSubmitTask} className="space-y-4">
          <p className="text-xs text-slate-500">Upload your completed project ZIP or document file.</p>

          <DropZone
            selectedFile={submissionFile}
            onFileSelect={setSubmissionFile}
            onClear={() => setSubmissionFile(null)}
            label="Select your submission file (ZIP/PDF/DOCX)"
          />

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
              disabled={submitting || !submissionFile}
              className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white font-semibold text-sm rounded-xl shadow-sm disabled:opacity-50"
            >
              {submitting ? 'Uploading...' : 'Confirm Submission'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}