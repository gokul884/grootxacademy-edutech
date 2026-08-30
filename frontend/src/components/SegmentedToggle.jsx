import React from 'react';
import { FileText, Video } from 'lucide-react';

export default function SegmentedToggle({ activeTab, onChange }) {
  return (
    <div className="flex p-1 bg-slate-100 rounded-xl border border-slate-200 shadow-inner w-full sm:w-auto">
      <button
        type="button"
        onClick={() => onChange('document')}
        className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-3 sm:px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-lg transition-all min-h-[44px] ${
          activeTab === 'document'
            ? 'bg-white text-orange-600 shadow-sm border border-slate-200 font-bold'
            : 'text-slate-600 hover:text-slate-900'
        }`}
      >
        <FileText className="w-4 h-4 shrink-0" />
        <span>Documents</span>
      </button>
      <button
        type="button"
        onClick={() => onChange('recording')}
        className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-3 sm:px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-lg transition-all min-h-[44px] ${
          activeTab === 'recording'
            ? 'bg-white text-orange-600 shadow-sm border border-slate-200 font-bold'
            : 'text-slate-600 hover:text-slate-900'
        }`}
      >
        <Video className="w-4 h-4 shrink-0" />
        <span>Recordings</span>
      </button>
    </div>
  );
}