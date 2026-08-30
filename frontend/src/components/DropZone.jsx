import React, { useRef } from 'react';
import { UploadCloud, File, X } from 'lucide-react';

export default function DropZone({ selectedFile, onFileSelect, onClear, accept = '*', label = 'Upload Document or Recording' }) {
  const fileInputRef = useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      onFileSelect(e.target.files[0]);
    }
  };

  return (
    <div className="w-full">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept={accept}
        className="hidden"
      />
      {!selectedFile ? (
        <div
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-slate-300 hover:border-orange-500 bg-slate-50 hover:bg-orange-50/40 rounded-xl p-5 sm:p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2.5 group min-h-[140px]"
        >
          <div className="p-3 bg-white group-hover:bg-orange-100 text-slate-500 group-hover:text-orange-600 rounded-full shadow-sm border border-slate-200 transition-colors">
            <UploadCloud className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-700 group-hover:text-orange-600">
              Tap to select file from phone / PC
            </p>
            <p className="text-xs text-slate-400 mt-1">{label}</p>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between p-3.5 sm:p-4 bg-orange-50 border border-orange-200 rounded-xl">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="p-2 bg-orange-100 text-orange-700 rounded-lg shrink-0">
              <File className="w-5 h-5" />
            </div>
            <div className="truncate">
              <p className="text-sm font-medium text-slate-800 truncate">{selectedFile.name}</p>
              <p className="text-xs text-slate-500">{(selectedFile.size / 1024).toFixed(1)} KB</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClear}
            className="p-2 min-w-[44px] min-h-[44px] text-slate-400 hover:text-rose-600 rounded-xl hover:bg-white transition-colors flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
}