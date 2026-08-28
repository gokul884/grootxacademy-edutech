import React from 'react';
import { FileText, Video } from 'lucide-react';

export default function SegmentedToggle({ activeTab, onChange }) {
  return (
    <div className="inline-flex p-1 bg-slate-100 rounded-xl border border-slate-200 shadow-inner">
      <button
        type="button"
        onClick={() => onChange('document')}
        className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-all ${
          activeTab === 'document'
            ? 'bg-white text-orange-600 shadow-sm border border-slate-200'
            : 'text-slate-600 hover:text-slate-900'
        }`}
      >
        <FileText className="w-4 h-4" />
        Documents
      </button>
      <button
        type="button"
        onClick={() => onChange('recording')}
        className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-all ${
          activeTab === 'recording'
            ? 'bg-white text-orange-600 shadow-sm border border-slate-200'
            : 'text-slate-600 hover:text-slate-900'
        }`}
      >
        <Video className="w-4 h-4" />
        Recordings
      </button>
    </div>
  );
}