import React, { useState, useEffect } from 'react';
import { FileText, Calendar, Video, UploadCloud, CheckCircle, Award, AlertCircle, RefreshCw } from 'lucide-react';
import { ActiveTask } from '../types';
import { formatDate } from '../utils';

interface TaskCenterProps {
  userName: string;
  onPointsUpdate: (newPoints: number) => void;
  currentTheme?: string;
}

export default function TaskCenter({ userName, onPointsUpdate, currentTheme }: TaskCenterProps) {
  const [task, setTask] = useState<ActiveTask | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const isLight = currentTheme === 'SPE Cyber Blue';

  useEffect(() => {
    fetchTask();
  }, []);

  const fetchTask = () => {
    setLoading(true);
    fetch('/api/task')
      .then((res) => res.json())
      .then((data) => setTask(data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = async () => {
    if (!file) return;
    setSubmitting(true);

    try {
      const response = await fetch('/api/me/submit-task', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-name': userName,
        },
        body: JSON.stringify({ fileName: file.name })
      });

      if (!response.ok) throw new Error('Submission failed');

      const data = await response.json();
      setSuccess(true);
      onPointsUpdate(data.points);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <RefreshCw className="w-6 h-6 text-sky-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 font-sans">
      {/* Active task details card */}
      <div className="lg:col-span-2 space-y-6">
        <div className={`p-6 relative overflow-hidden transition-all ${
          isLight ? 'bento-card-light' : 'bento-card-dark bg-slate-950/40 shadow-xl'
        }`}>
          {!isLight && <div className="absolute right-0 top-0 w-32 h-32 bg-sky-500/5 rounded-full blur-2xl" />}

          {task ? (
            <div className="space-y-4">
              <span className={`px-2.5 py-1 text-[10px] uppercase font-bold tracking-widest rounded-full border ${
                isLight ? 'bg-indigo-50 text-indigo-750 border-indigo-200' : 'bg-sky-500/10 text-sky-400 border border-sky-500/20'
              }`}>
                ⭐ Active Campaign Task
              </span>
              <h2 className={`text-xl font-black tracking-tight ${isLight ? 'text-slate-900' : 'text-white'}`}>{task.title}</h2>
              
              <div className={`flex flex-wrap items-center gap-4 text-xs py-2 border-y ${
                isLight ? 'text-slate-500 border-slate-105' : 'text-slate-400 border-slate-900'
              }`}>
                <div className="flex items-center gap-1.5 font-bold">
                  <Calendar className="w-4 h-4 text-slate-400" />
                  <span>Deadline Date: <span className={isLight ? 'text-indigo-600' : 'text-sky-400'}>{formatDate(task.deadline)}</span></span>
                </div>
              </div>

              <div className={`text-xs leading-relaxed p-4 border-r-4 rounded-xl text-right font-sans font-medium whitespace-pre-wrap ${
                isLight ? 'bg-slate-50 border-indigo-600 text-slate-850' : 'bg-slate-900/60 border-sky-600 text-slate-300'
              }`} dir="rtl">
                {task.description}
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-500">No general tasks are published yet by chapter management.</p>
          )}
        </div>

        {/* Task Materials & Video embeds */}
        {task?.video_url && (
          <div className={`p-6 transition-all ${isLight ? 'bento-card-light' : 'bento-card-dark bg-slate-950/40'}`}>
            <h3 className={`text-sm font-black flex items-center gap-2 mb-4 ${isLight ? 'text-slate-900' : 'text-slate-100'}`}>
              <Video className="w-4.5 h-4.5 text-rose-500" /> Tactical Video Guides & Materials
            </h3>

            <p className={`text-xs mb-4 leading-relaxed ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
              Watch this learning resources curated by chapter management to help you source high-interest leads, design email proposals, and negotiate sponsorship bundles properly.
            </p>

            <div className={`p-4 rounded-2xl border flex flex-col sm:flex-row items-center justify-between gap-4 ${
              isLight ? 'bg-slate-50 border-slate-205/60' : 'bg-slate-900 border-slate-850'
            }`}>
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-rose-500 ${isLight ? 'bg-rose-50' : 'bg-rose-950/50'}`}>
                  🎥
                </div>
                <div>
                  <span className={`text-xs font-black block ${isLight ? 'text-slate-900' : 'text-slate-200'}`}>Sponsorship Cold Pitch 101</span>
                  <span className="text-[10px] text-slate-450 font-medium">Essential strategy video framework</span>
                </div>
              </div>
              <a 
                href={task.video_url} 
                target="_blank" 
                rel="noreferrer" 
                className={`px-4 py-2 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow ${
                  isLight ? 'bg-indigo-650 hover:bg-indigo-700 shadow-indigo-650/10' : 'bg-rose-600 hover:bg-rose-500 shadow-rose-900/40'
                }`}
              >
                <span>Watch Materials</span>
              </a>
            </div>
          </div>
        )}
      </div>

      {/* Deliverables file uploading ledger */}
      <div className={`p-6 flex flex-col justify-between transition-all ${
        isLight ? 'bento-card-light' : 'bento-card-dark bg-slate-950/40 shadow-xl'
      }`}>
        <div className="space-y-4">
          <div className={`flex items-center gap-2 pb-3 border-b ${isLight ? 'border-slate-150' : 'border-slate-900'}`}>
            <UploadCloud className={`w-5 h-5 ${isLight ? 'text-indigo-600' : 'text-sky-400'}`} />
            <h3 className={`text-sm font-black ${isLight ? 'text-slate-900' : 'text-slate-100'}`}>Submit Deliverables</h3>
          </div>

          <p className={`text-[11px] leading-relaxed ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
            Upload your campaign lead lists (XLSX, XLS) or proposal decks (PDF) to the central management folder. Successfully submission triggers automatic points recognition.
          </p>

          {/* Uploader UI supporting drag and drop */}
          {!success ? (
            <div 
              onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; }}
              onDrop={handleFileDrop}
              className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all ${
                file 
                  ? (isLight ? 'border-emerald-600 bg-emerald-50/50' : 'border-emerald-600 bg-emerald-950/10') 
                  : (isLight ? 'border-slate-200 bg-slate-50/60 hover:bg-slate-100/50 hover:border-slate-350' : 'border-slate-850 bg-slate-900/40 hover:border-slate-750')
              }`}
            >
              <input
                type="file"
                id="task-file-uploader"
                onChange={handleFileChange}
                accept=".xlsx,.xls,.pdf,.doc,.docx"
                className="hidden"
              />
              
              <label 
                htmlFor="task-file-uploader"
                className="cursor-pointer flex flex-col items-center justify-center gap-2.5"
              >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-1 ${isLight ? 'bg-indigo-50 text-indigo-650' : 'bg-slate-800 text-slate-400'}`}>
                  📁
                </div>
                {file ? (
                  <div className="space-y-1">
                    <span className={`text-xs font-bold block truncate max-w-[180px] ${isLight ? 'text-emerald-705' : 'text-emerald-400'}`}>
                      {file.name}
                    </span>
                    <span className={`text-[10px] block p-1 rounded font-bold ${isLight ? 'bg-white border border-slate-200/80 text-slate-600' : 'bg-slate-950 border border-slate-900 text-slate-400'}`}>
                      {(file.size / 1024).toFixed(1)} KB
                    </span>
                  </div>
                ) : (
                  <div>
                    <span className={`text-xs font-black block mb-0.5 ${isLight ? 'text-indigo-650 hover:underline' : 'text-sky-400 hover:underline'}`}>
                      Click to choose file
                    </span>
                    <span className={`text-[10px] block ${isLight ? 'text-slate-400' : 'text-slate-500'}`}>
                      or drag & drop here (PDF, XLSX)
                    </span>
                  </div>
                )}
              </label>
            </div>
          ) : (
            <div className={`p-4 rounded-xl text-center space-y-2 border ${
              isLight ? 'bg-emerald-50 border-emerald-200 text-emerald-950' : 'bg-emerald-950/30 border-emerald-900/40'
            }`}>
              <CheckCircle className="w-10 h-10 text-emerald-555 mx-auto animate-bounce" />
              <h4 className={`text-xs font-black ${isLight ? 'text-emerald-900' : 'text-emerald-200'}`}>Files Synchronized with Hub!</h4>
              <p className={`text-[10px] ${isLight ? 'text-slate-550' : 'text-slate-400'}`}>Your deliverable has been committed. +150 Activity XP credited to your profile ledger.</p>
            </div>
          )}
        </div>

        {!success && (
          <button
            onClick={handleSubmit}
            disabled={!file || submitting}
            className={`w-full mt-6 py-2.5 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-1.5 transition-all disabled:opacity-50 ${
              isLight ? 'bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-605/10' : 'bg-sky-600 hover:bg-sky-500 shadow'
            }`}
          >
            {submitting ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Award className="w-3.5 h-3.5" />
            )}
            <span>Verify & Submit Deliverable</span>
          </button>
        )}
      </div>
    </div>
  );
}
