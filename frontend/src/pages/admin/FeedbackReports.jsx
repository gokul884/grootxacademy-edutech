import React, { useState, useEffect } from 'react';
import { apiFetch } from '../../services/api';
import StarRating from '../../components/StarRating';
import { MessageSquare, Shield, Award, User } from 'lucide-react';

export default function FeedbackReports() {
  const [data, setData] = useState({ feedback: [], batchStats: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadFeedback = async () => {
      try {
        const res = await apiFetch('/admin/feedback');
        setData(res);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadFeedback();
  }, []);

  if (loading) return <div className="p-8 text-slate-500 font-medium">Loading feedback reports...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-xs font-bold border border-purple-200 mb-2">
            <Shield className="w-3.5 h-3.5" /> Admin Exclusive Access
          </div>
          <h2 className="text-2xl font-bold text-slate-900 font-heading">Course Feedback Reports</h2>
          <p className="text-sm text-slate-500">Student evaluation ratings and qualitative feedback across batches (Hidden from Tutors)</p>
        </div>
      </div>

      {data.batchStats.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {data.batchStats.map((stat) => (
            <div key={stat.batch_id} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
              <div className="flex items-start justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 font-heading">{stat.course_name}</h3>
                  <p className="text-xs text-slate-500">{stat.total_feedback} Feedback Submissions</p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold font-mono text-orange-600">
                    {Number(stat.overall_avg).toFixed(1)} / 5.0
                  </div>
                  <StarRating value={Math.round(stat.overall_avg)} readOnly size="sm" />
                </div>
              </div>

              <div className="space-y-2 text-xs font-medium text-slate-600">
                <div className="flex justify-between items-center">
                  <span>Q1: Course Content & Curriculum Quality</span>
                  <span className="font-mono font-bold text-slate-900">{Number(stat.avg_q1).toFixed(1)}★</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Q2: Tutor Explanation & Clarity</span>
                  <span className="font-mono font-bold text-slate-900">{Number(stat.avg_q2).toFixed(1)}★</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Q3: Lab & Practical Assignments</span>
                  <span className="font-mono font-bold text-slate-900">{Number(stat.avg_q3).toFixed(1)}★</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Q4: LMS Platform Experience</span>
                  <span className="font-mono font-bold text-slate-900">{Number(stat.avg_q4).toFixed(1)}★</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Q5: Overall Course Satisfaction</span>
                  <span className="font-mono font-bold text-slate-900">{Number(stat.avg_q5).toFixed(1)}★</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
        <h3 className="text-lg font-bold text-slate-900 font-heading">Individual Student Comments & Feedback</h3>
        <div className="space-y-3">
          {data.feedback.map((item) => {
            const avg = ((item.q1_rating + item.q2_rating + item.q3_rating + item.q4_rating + item.q5_rating) / 5.0).toFixed(1);
            return (
              <div key={item.id} className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-orange-100 text-orange-700 rounded-lg">
                      <User className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">{item.student_name}</p>
                      <p className="text-xs text-slate-400">{item.course_name} • {item.created_at}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-orange-600">{avg}★</span>
                    <StarRating value={Math.round(avg)} readOnly size="sm" />
                  </div>
                </div>

                {item.comment && (
                  <p className="text-sm text-slate-700 italic bg-white p-3 rounded-lg border border-slate-200/60 mt-2">
                    "{item.comment}"
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}