import React, { useState, useEffect } from 'react';
import { apiFetch } from '../../services/api';
import Modal from '../../components/Modal';
import DropZone from '../../components/DropZone';
import SegmentedToggle from '../../components/SegmentedToggle';
import { Upload, Plus, Trash2, FileText, Video, ExternalLink } from 'lucide-react';

export default function MaterialManager() {
  const [materials, setMaterials] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [activeTab, setActiveTab] = useState('document');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [sessionId, setSessionId] = useState('');
  const [type, setType] = useState('document');
  const [title, setTitle] = useState('');
  const [file, setFile] = useState(null);
  const [externalUrl, setExternalUrl] = useState('');

  const loadData = async () => {
    try {
      const [mRes, sRes] = await Promise.all([
        apiFetch('/tutor/materials'),
        apiFetch('/tutor/sessions')
      ]);
      setMaterials(mRes);
      setSessions(sRes);
      if (sRes.length > 0) setSessionId(sRes[0].id);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenModal = () => {
    setTitle('');
    setFile(null);
    setExternalUrl('');
    setIsModalOpen(true);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append('session_id', sessionId);
      formData.append('type', type);
      formData.append('title', title);
      if (file) formData.append('file', file);
      if (externalUrl) formData.append('external_url', externalUrl);

      await apiFetch('/tutor/materials', {
        method: 'POST',
        body: formData
      });

      setIsModalOpen(false);
      loadData();
    } catch (err) {
      alert(err.message || 'Failed to upload material');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this material item?')) {
      try {
        await apiFetch(`/tutor/materials/${id}`, { method: 'DELETE' });
        loadData();
      } catch (err) {
        alert('Failed to delete material');
      }
    }
  };

  const filteredMaterials = materials.filter((m) => m.type === activeTab);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 font-heading">Session Materials Upload</h2>
          <p className="text-sm text-slate-500">Upload documents and recordings tagged to specific class sessions</p>
        </div>
        <button
          onClick={handleOpenModal}
          className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white font-semibold text-sm rounded-xl transition-all shadow-sm flex items-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Upload Material
        </button>
      </div>

      <div className="flex items-center justify-between">
        <SegmentedToggle activeTab={activeTab} onChange={setActiveTab} />
        <span className="text-xs font-semibold text-slate-500 font-mono">
          Showing {filteredMaterials.length} {activeTab}s
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredMaterials.map((m) => (
          <div key={m.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-3 hover:border-orange-300 transition-all flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between">
                <div className="p-2.5 bg-orange-50 text-orange-600 rounded-xl border border-orange-200">
                  {m.type === 'document' ? <FileText className="w-5 h-5" /> : <Video className="w-5 h-5" />}
                </div>
                <button
                  onClick={() => handleDelete(m.id)}
                  className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <h3 className="font-bold text-slate-900 mt-3">{m.title}</h3>
              <p className="text-xs text-slate-500 mt-1">{m.course_name} • {m.session_title}</p>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-400 font-mono">{m.session_date}</span>
              <a
                href={m.file_url.startsWith('http') ? m.file_url : `http://localhost:5000${m.file_url}`}
                target="_blank"
                rel="noreferrer"
                className="font-bold text-orange-600 hover:text-orange-700 flex items-center gap-1"
              >
                Access File <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        ))}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Upload Session Material"
      >
        <form onSubmit={handleUpload} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Tag to Class Session</label>
            <select
              required
              value={sessionId}
              onChange={(e) => setSessionId(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 focus:border-orange-500 rounded-xl text-sm font-medium outline-none"
            >
              {sessions.map((s) => (
                <option key={s.id} value={s.id}>{s.course_name} — {s.title}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Material Type</label>
            <div className="flex gap-3">
              <label className="flex-1 flex items-center justify-center gap-2 p-3 bg-slate-50 border border-slate-300 rounded-xl cursor-pointer font-semibold text-sm">
                <input
                  type="radio"
                  name="mtype"
                  value="document"
                  checked={type === 'document'}
                  onChange={() => setType('document')}
                />
                <FileText className="w-4 h-4 text-orange-600" /> Document
              </label>
              <label className="flex-1 flex items-center justify-center gap-2 p-3 bg-slate-50 border border-slate-300 rounded-xl cursor-pointer font-semibold text-sm">
                <input
                  type="radio"
                  name="mtype"
                  value="recording"
                  checked={type === 'recording'}
                  onChange={() => setType('recording')}
                />
                <Video className="w-4 h-4 text-emerald-600" /> Recording
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Session 1 CheatSheet & Code Snippets"
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 focus:border-orange-500 rounded-xl text-sm font-medium outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Upload File (PDF/ZIP/MP4)</label>
            <DropZone
              selectedFile={file}
              onFileSelect={setFile}
              onClear={() => setFile(null)}
              label="Select material file to attach"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Or External Video URL</label>
            <input
              type="url"
              value={externalUrl}
              onChange={(e) => setExternalUrl(e.target.value)}
              placeholder="https://youtube.com/watch?v=..."
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 focus:border-orange-500 rounded-xl text-sm font-medium outline-none"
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
              Upload Material
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}