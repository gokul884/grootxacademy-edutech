import React, { useState, useEffect } from 'react';
import { apiFetch, getFileUrl } from '../../services/api';
import Modal from '../../components/Modal';
import StatusBadge from '../../components/StatusBadge';
import { FileCheck, ExternalLink, Award, MessageSquare } from 'lucide-react';

export default function SubmissionReview() {
  const [tasks, setTasks] = useState([]);
  const [selectedTaskId, setSelectedTaskId] = useState('');
  const [taskData, setTaskData] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [gradingSub, setGradingSub] = useState(null);
  const [score, setScore] = useState('');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    const loadTasks = async () => {
      try {
        const data = await apiFetch('/tutor/tasks');
        setTasks(data);
        if (data.length > 0) setSelectedTaskId(data[0].id);
      } catch (err) {
        console.error(err);
      }
    };
    loadTasks();
  }, []);

  useEffect(() => {
    if (!selectedTaskId) return;

    const loadSubmissions = async () => {
      setLoading(true);
      try {
        const res = await apiFetch(`/tutor/tasks/${selectedTaskId}/submissions`);
        setTaskData(res.task);
        setSubmissions(res.submissions);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadSubmissions();
  }, [selectedTaskId]);

  const handleOpenGradeModal = (sub) => {
    setGradingSub(sub);
    setScore(sub.score !== null ? sub.score : '90');
    setFeedback(sub.tutor_feedback || '');
    setIsModalOpen(true);
  };

  const handleSaveEvaluation = async (e) => {
    e.preventDefault();
    try {
      await apiFetch(`/tutor/submissions/${gradingSub.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          score: parseInt(score),
          tutor_feedback: feedback
        })
      });

      setIsModalOpen(false);
      const res = await apiFetch(`/tutor/tasks/${selectedTaskId}/submissions`);
      setSubmissions(res.submissions);
    } catch (err) {
      alert(err.message || 'Failed to submit evaluation');
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 font-heading">Submission Review & Grading</h2>
        <p className="text-xs sm:text-sm text-slate-500">Evaluate student project submissions, assign scores, and provide written feedback</p>
      </div>

      <div className="bg-white p-3.5 sm:p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3">
        <label className="text-xs font-bold text-slate-600 uppercase tracking-wider shrink-0">Select Task:</label>
        <select
          value={selectedTaskId}
          onChange={(e) => setSelectedTaskId(e.target.value)}
          className="w-full sm:w-auto px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-base sm:text-sm font-semibold outline-none focus:border-orange-500 min-h-[44px]"
        >
          {tasks.map((t) => (
            <option key={t.id} value={t.id}>{t.course_name} — {t.title}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="p-8 text-slate-500 font-medium text-center">Loading task submissions...</div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          {/* Desktop Table View */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 text-slate-700 uppercase font-bold text-xs border-b border-slate-200">
                <tr>
                  <th className="py-3.5 px-4">Student Name</th>
                  <th className="py-3.5 px-4">Submitted File</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Score</th>
                  <th className="py-3.5 px-4">Tutor Feedback</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {submissions.map((sub) => (
                  <tr key={sub.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      {sub.student_name}
                      <span className="block text-xs text-slate-400 font-normal">{sub.student_email}</span>
                    </td>
                    <td className="py-3.5 px-4">
                      <a
                        href={getFileUrl(sub.file_url)}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs font-bold text-orange-600 hover:underline inline-flex items-center gap-1 min-h-[40px] px-2 py-1 bg-orange-50 rounded-lg"
                      >
                        Download File <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={sub.status} />
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold">
                      {sub.score !== null ? `${sub.score} / 100` : '—'}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600 max-w-xs truncate">
                      {sub.tutor_feedback || '—'}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => handleOpenGradeModal(sub)}
                        className="px-3.5 py-2 bg-orange-600 hover:bg-orange-700 text-white font-semibold text-xs rounded-xl transition-colors min-h-[40px]"
                      >
                        {sub.status === 'evaluated' ? 'Edit Grade' : 'Evaluate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Submissions Cards */}
          <div className="md:hidden divide-y divide-slate-100 p-3 space-y-3">
            {submissions.map((sub) => (
              <div key={sub.id} className="p-4 bg-slate-50/70 rounded-xl border border-slate-200 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">{sub.student_name}</h4>
                    <p className="text-xs text-slate-500 font-mono truncate">{sub.student_email}</p>
                  </div>
                  <StatusBadge status={sub.status} />
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 text-xs">
                  <a
                    href={getFileUrl(sub.file_url)}
                    target="_blank"
                    rel="noreferrer"
                    className="font-bold text-orange-600 hover:underline inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 bg-white border border-orange-200 rounded-xl"
                  >
                    Download File <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <span className="font-mono font-bold text-sm text-slate-900">
                    {sub.score !== null ? `${sub.score} / 100` : 'Not Graded'}
                  </span>
                </div>

                {sub.tutor_feedback && (
                  <p className="text-xs text-slate-600 bg-white p-2.5 rounded-lg border border-slate-200 italic">
                    "{sub.tutor_feedback}"
                  </p>
                )}

                <button
                  onClick={() => handleOpenGradeModal(sub)}
                  className="w-full py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs rounded-xl transition-colors shadow-xs min-h-[44px] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Award className="w-4 h-4" /> {sub.status === 'evaluated' ? 'Edit Grade & Feedback' : 'Evaluate Submission'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Grade & Feedback Evaluation"
      >
        {gradingSub && (
          <form onSubmit={handleSaveEvaluation} className="space-y-4">
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs space-y-1">
              <p><strong>Student:</strong> {gradingSub.student_name}</p>
              <p><strong>Submitted:</strong> {gradingSub.submitted_at}</p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Score (0 to 100)</label>
              <input
                type="number"
                inputMode="numeric"
                required
                min="0"
                max="100"
                value={score}
                onChange={(e) => setScore(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-300 focus:border-orange-500 rounded-xl text-base sm:text-sm font-mono font-bold outline-none min-h-[44px]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Written Tutor Feedback</label>
              <textarea
                rows="3"
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="Great job! Excellent component structure..."
                className="w-full px-4 py-3 bg-slate-50 border border-slate-300 focus:border-orange-500 rounded-xl text-base sm:text-sm font-medium outline-none min-h-[80px]"
              ></textarea>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-xl min-h-[44px]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-semibold text-sm rounded-xl shadow-sm min-h-[44px]"
              >
                Save Evaluation
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}