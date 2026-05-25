import React from 'react';
import { FileText, Image as ImageIcon, Sparkles, X } from 'lucide-react';

const Preview = ({ file, onRemove, onAnalyze }) => {
  if (!file) return null;

  // Format file size helper
  const formatBytes = (bytes, decimals = 2) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  };

  const isImage = file.type.startsWith('image/');
  const fileUrl = isImage ? URL.createObjectURL(file) : null;

  return (
    <div className="w-full max-w-2xl mx-auto bg-slate-900/60 border border-slate-800 rounded-3xl p-6 backdrop-blur-md relative overflow-hidden">
      {/* Top Header Controls */}
      <div className="flex items-center justify-between mb-5 relative z-10">
        <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">
          Selected File
        </h4>
        <button
          onClick={onRemove}
          className="p-2 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl border border-slate-700 transition-all duration-200"
          title="Remove file"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex flex-col md:flex-row gap-5 items-center relative z-10">
        {/* Thumbnail Preview Area */}
        <div className="w-full md:w-32 h-32 rounded-2xl bg-slate-800/80 border border-slate-700 flex items-center justify-center shrink-0 overflow-hidden shadow-inner relative group">
          {isImage ? (
            <img
              src={fileUrl}
              alt="Uploaded file preview"
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : file.type === 'application/pdf' ? (
            <div className="flex flex-col items-center gap-1.5 text-rose-400">
              <FileText className="w-12 h-12" />
              <span className="text-[10px] font-bold bg-rose-500/20 px-2 py-0.5 rounded-full border border-rose-500/20">PDF</span>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-1.5 text-indigo-400">
              <FileText className="w-12 h-12" />
              <span className="text-[10px] font-bold bg-indigo-500/20 px-2 py-0.5 rounded-full border border-indigo-500/20">TXT</span>
            </div>
          )}
        </div>

        {/* File details card */}
        <div className="flex-1 text-center md:text-left min-w-0 w-full">
          <h3 className="text-lg font-bold text-white mb-1 truncate leading-snug">
            {file.name}
          </h3>
          
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-4 gap-y-1.5 text-sm text-slate-400">
            <span className="font-semibold text-slate-300">{formatBytes(file.size)}</span>
            <span className="w-1.5 h-1.5 rounded-full bg-slate-700 hidden md:inline-block"></span>
            <span className="font-semibold px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-xs">
              {file.type || 'text/plain'}
            </span>
          </div>
        </div>
      </div>

      {/* Perform analysis action */}
      <div className="mt-6 pt-5 border-t border-slate-800 relative z-10 flex flex-col sm:flex-row items-center justify-end gap-3">
        <button
          onClick={onRemove}
          className="w-full sm:w-auto px-5 py-2.5 rounded-2xl border border-slate-700 hover:border-slate-600 bg-transparent text-slate-300 hover:text-white font-semibold transition-all duration-200"
        >
          Cancel
        </button>

        <button
          onClick={onAnalyze}
          className="w-full sm:w-auto px-6 py-2.5 rounded-2xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white font-bold tracking-wide shadow-lg shadow-indigo-500/10 hover:shadow-indigo-500/25 transition-all duration-300 hover:scale-[1.02] flex items-center justify-center gap-2 group"
        >
          <Sparkles className="w-4 h-4 animate-pulse group-hover:rotate-12 transition-transform" />
          Analyze Document
        </button>
      </div>

      {/* Decorative glass glow */}
      <div className="absolute -bottom-16 -right-16 w-36 h-36 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
    </div>
  );
};

export default Preview;
