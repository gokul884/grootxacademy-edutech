import React, { useState, useEffect } from 'react';
import { apiFetch, downloadReport } from '../../services/api';
import { FileSpreadsheet, Download, CheckCircle, FileText } from 'lucide-react';

export default function SystemReports() {
  const [batches, setBatches] = useState([]);
  const [selectedBatch, setSelectedBatch] = useState('');

  useEffect(() => {
    const loadBatches = async () => {
      try {
        const bData = await apiFetch('/admin/batches');
        setBatches(bData);
      } catch (err) {
        console.error(err);
      }
    };
    loadBatches();
  }, []);

  const handleDownloadAttendance = () => {
    const endpoint = selectedBatch
      ? `/reports/attendance/csv?batch_id=${selectedBatch}`
      : '/reports/attendance/csv';
    downloadReport(endpoint, 'attendance_report.csv');
  };

  const handleDownloadTasks = () => {
    const endpoint = selectedBatch
      ? `/reports/tasks/csv?batch_id=${selectedBatch}`
      : '/reports/tasks/csv';
    downloadReport(endpoint, 'task_submissions_report.csv');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 font-heading">System CSV Reports Export</h2>
        <p className="text-sm text-slate-500">Generate and export raw attendance records and task submission metrics to CSV files</p>
      </div>

      <div className="bg-white p-4 rounded-xl border border-slate-200 max-w-md flex items-center justify-between gap-4">
        <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Target Batch:</label>
        <select
          value={selectedBatch}
          onChange={(e) => setSelectedBatch(e.target.value)}
          className="flex-1 px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm font-semibold outline-none focus:border-orange-500"
        >
          <option value="">All Batches Combined</option>
          {batches.map((b) => (
            <option key={b.id} value={b.id}>{b.course_name}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4 hover:border-emerald-300 transition-all">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl w-fit border border-emerald-200">
            <CheckCircle className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 font-heading">Attendance CSV Export</h3>
            <p className="text-xs text-slate-500 mt-1">
              Exports full attendance status per student, per class session, including batch course name, student email, session title, and date.
            </p>
          </div>
          <button
            onClick={handleDownloadAttendance}
            className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-sm transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" /> Download Attendance CSV
          </button>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4 hover:border-orange-300 transition-all">
          <div className="p-3 bg-orange-50 text-orange-600 rounded-xl w-fit border border-orange-200">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 font-heading">Task Submissions CSV Export</h3>
            <p className="text-xs text-slate-500 mt-1">
              Exports task assignment submissions, student names, submission timestamps, evaluated scores, and tutor written feedback.
            </p>
          </div>
          <button
            onClick={handleDownloadTasks}
            className="w-full py-2.5 px-4 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl text-sm transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" /> Download Task Submissions CSV
          </button>
        </div>
      </div>
    </div>
  );
}