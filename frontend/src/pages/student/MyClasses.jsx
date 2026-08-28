import React, { useState, useEffect } from 'react';
import { apiFetch } from '../../services/api';
import SegmentedToggle from '../../components/SegmentedToggle';
import StatusBadge from '../../components/StatusBadge';
import { GraduationCap, FileText, Video, ExternalLink } from 'lucide-react';

export default function MyClasses() {
  const [sessions, setSessions] = useState([]);
  const [activeTab, setActiveTab] = useState('document');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadClasses = async () => {
      try {
        const res = await apiFetch('/student/classes');
        setSessions(res.sessions || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadClasses();
  }, []);

  if (loading) return <div className="p-8 text-slate-500 font-medium">Loading classes & materials...</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 font-heading">My Classes & Materials</h2>
          <p className="text-sm text-slate-500">Access class recordings, slide decks, and downloadable documents</p>
        </div>
        <SegmentedToggle activeTab={activeTab} onChange={setActiveTab} />
      </div>

      <div className="space-y-4">
        {sessions.map((s) => {
          const filteredMaterials = (s.materials || []).filter((m) => m.type === activeTab);
          return (
            <div key={s.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 pb-3 gap-2">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 font-heading">{s.title}</h3>
                  <p className="text-xs text-slate-500 font-mono">{s.date} at {s.time}</p>
                </div>
                <StatusBadge status={s.status} />
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
                  Attached {activeTab === 'document' ? 'Documents & Notes' : 'Video Recordings'}
                </h4>
                {filteredMaterials.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">No {activeTab}s uploaded for this session yet.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {filteredMaterials.map((m) => (
                      <div key={m.id} className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                        <div className="flex items-center gap-3 overflow-hidden">
                          <div className="p-2 bg-orange-100 text-orange-700 rounded-lg shrink-0">
                            {m.type === 'document' ? <FileText className="w-4 h-4" /> : <Video className="w-4 h-4" />}
                          </div>
                          <span className="text-sm font-semibold text-slate-800 truncate">{m.title}</span>
                        </div>
                        <a
                          href={m.file_url.startsWith('http') ? m.file_url : `http://localhost:5000${m.file_url}`}
                          target="_blank"
                          rel="noreferrer"
                          className="px-3 py-1.5 bg-white border border-orange-200 text-orange-600 hover:bg-orange-50 font-bold text-xs rounded-lg transition-colors shrink-0 flex items-center gap-1"
                        >
                          View <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}