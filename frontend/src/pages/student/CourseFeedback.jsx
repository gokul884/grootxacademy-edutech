import React, { useState, useEffect } from 'react';
import { apiFetch } from '../../services/api';
import StarRating from '../../components/StarRating';
import { Star, Send, CheckCircle2 } from 'lucide-react';

export default function CourseFeedback() {
  const [q1, setQ1] = useState(5);
  const [q2, setQ2] = useState(5);
  const [q3, setQ3] = useState(5);
  const [q4, setQ4] = useState(5);
  const [q5, setQ5] = useState(5);
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const res = await apiFetch('/student/feedback/status');
        if (res.submitted && res.feedback) {
          setSubmitted(true);
          setQ1(res.feedback.q1_rating);
          setQ2(res.feedback.q2_rating);
          setQ3(res.feedback.q3_rating);
          setQ4(res.feedback.q4_rating);
          setQ5(res.feedback.q5_rating);
          setComment(res.feedback.comment || '');
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    checkStatus();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      await apiFetch('/student/feedback', {
        method: 'POST',
        body: JSON.stringify({
          q1_rating: q1,
          q2_rating: q2,
          q3_rating: q3,
          q4_rating: q4,
          q5_rating: q5,
          comment
        })
      });

      setSubmitted(true);
      alert('Thank you! Your feedback has been submitted to the Admin team.');
    } catch (err) {
      alert(err.message || 'Failed to submit feedback');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="p-8 text-slate-500 font-medium text-center">Loading feedback status...</div>;

  return (
    <div className="max-w-2xl mx-auto space-y-4 sm:space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 font-heading">Course & Academy Feedback</h2>
        <p className="text-xs sm:text-sm text-slate-500">Rate your course experience across 5 core metrics (Evaluated by Admin)</p>
      </div>

      {submitted && (
        <div className="p-3.5 sm:p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl flex items-center gap-3 text-xs sm:text-sm">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span className="font-semibold">You have submitted your feedback. You can update your responses below anytime.</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-6 space-y-4 sm:space-y-6">
        <div className="space-y-3 sm:space-y-4">
          <div className="p-3.5 sm:p-4 bg-slate-50 border border-slate-100 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs sm:text-sm font-bold text-slate-900">1. Course Content & Curriculum Quality</p>
              <p className="text-[11px] sm:text-xs text-slate-500">Relevance, depth, and structure of taught topics</p>
            </div>
            <div className="w-full sm:w-auto flex justify-center">
              <StarRating value={q1} onChange={setQ1} size="md" />
            </div>
          </div>

          <div className="p-3.5 sm:p-4 bg-slate-50 border border-slate-100 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs sm:text-sm font-bold text-slate-900">2. Tutor Explanation & Support</p>
              <p className="text-[11px] sm:text-xs text-slate-500">Clarity of lectures and tutor doubt resolution</p>
            </div>
            <div className="w-full sm:w-auto flex justify-center">
              <StarRating value={q2} onChange={setQ2} size="md" />
            </div>
          </div>

          <div className="p-3.5 sm:p-4 bg-slate-50 border border-slate-100 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs sm:text-sm font-bold text-slate-900">3. Practical Projects & Tasks</p>
              <p className="text-[11px] sm:text-xs text-slate-500">Quality of assignments and hands-on coding work</p>
            </div>
            <div className="w-full sm:w-auto flex justify-center">
              <StarRating value={q3} onChange={setQ3} size="md" />
            </div>
          </div>

          <div className="p-3.5 sm:p-4 bg-slate-50 border border-slate-100 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs sm:text-sm font-bold text-slate-900">4. LMS Platform Experience</p>
              <p className="text-[11px] sm:text-xs text-slate-500">Ease of browsing materials, uploading tasks & schedule</p>
            </div>
            <div className="w-full sm:w-auto flex justify-center">
              <StarRating value={q4} onChange={setQ4} size="md" />
            </div>
          </div>

          <div className="p-3.5 sm:p-4 bg-slate-50 border border-slate-100 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs sm:text-sm font-bold text-slate-900">5. Overall Satisfaction</p>
              <p className="text-[11px] sm:text-xs text-slate-500">Would you recommend Groot X Academy?</p>
            </div>
            <div className="w-full sm:w-auto flex justify-center">
              <StarRating value={q5} onChange={setQ5} size="md" />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
            Additional Comments & Feedback (Optional)
          </label>
          <textarea
            rows="4"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share any thoughts or suggestions for improvement..."
            className="w-full px-4 py-3 bg-slate-50 border border-slate-300 focus:border-orange-500 rounded-xl text-base sm:text-sm font-medium outline-none min-h-[100px]"
          ></textarea>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3.5 px-4 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl text-sm transition-all shadow-md shadow-orange-600/30 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 min-h-[48px]"
        >
          <Send className="w-4 h-4" /> {submitting ? 'Submitting...' : submitted ? 'Update Feedback' : 'Submit Feedback'}
        </button>
      </form>
    </div>
  );
}