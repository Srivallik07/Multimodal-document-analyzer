import React, { useState, useRef } from 'react';
import { UploadCloud, FileText, Image as ImageIcon, AlertCircle } from 'lucide-react';

const FileUpload = ({ onFileSelect }) => {
  const [isDragActive, setIsDragActive] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef(null);

  const allowedTypes = [
    'application/pdf',
    'text/plain',
    'image/png',
    'image/jpeg',
    'image/jpg',
    'image/webp'
  ];

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const validateAndProcessFile = (file) => {
    setError("");
    
    if (!file) return;

    // Check file type
    const fileType = file.type;
    const fileExtension = file.name.split('.').pop().toLowerCase();
    const isImageExt = ['png', 'jpg', 'jpeg', 'webp'].includes(fileExtension);
    const isPdfExt = fileExtension === 'pdf';
    const isTxtExt = ['txt', 'md'].includes(fileExtension);

    if (!allowedTypes.includes(fileType) && !isImageExt && !isPdfExt && !isTxtExt) {
      setError("Unsupported file format. Please upload a PDF, TXT, or Image (PNG, JPEG, WebP).");
      return;
    }

    // Check file size (limit to 10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      setError("File is too large. Maximum allowed size is 10MB.");
      return;
    }

    onFileSelect(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndProcessFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      validateAndProcessFile(e.target.files[0]);
    }
  };

  const onButtonClick = () => {
    fileInputRef.current.click();
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={onButtonClick}
        className={`relative flex flex-col items-center justify-center w-full min-h-[260px] p-6 text-center border-2 border-dashed rounded-3xl cursor-pointer transition-all duration-300 group select-none backdrop-blur-sm ${
          isDragActive
            ? 'border-indigo-400 bg-indigo-500/10 shadow-lg shadow-indigo-500/5'
            : 'border-slate-700 bg-slate-900/40 hover:border-slate-500 hover:bg-slate-900/60'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept=".pdf,.txt,.md,.png,.jpg,.jpeg,.webp"
          onChange={handleChange}
        />

        {/* Glow behind icon */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-full opacity-10 blur-2xl group-hover:opacity-20 transition-all duration-300"></div>

        <div className="relative z-10 flex flex-col items-center">
          <div className={`p-4 mb-4 rounded-2xl bg-slate-800 border transition-all duration-300 ${
            isDragActive 
              ? 'border-indigo-400 text-indigo-400 scale-110 shadow-lg shadow-indigo-500/10' 
              : 'border-slate-700 text-slate-400 group-hover:border-slate-600 group-hover:text-slate-300 group-hover:scale-105'
          }`}>
            <UploadCloud className="w-10 h-10" />
          </div>

          <p className="mb-2 text-lg font-semibold text-white tracking-wide">
            Drag &amp; drop your document here, or <span className="text-indigo-400 group-hover:text-indigo-300 underline underline-offset-4 decoration-indigo-400/40 font-medium">browse</span>
          </p>
          
          <p className="text-xs text-slate-400 mb-6 font-medium">
            Supports PDFs, TXT/MD files, and Images (up to 10MB)
          </p>

          {/* Quick file indicator pills */}
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700 text-slate-300">
              <FileText className="w-3.5 h-3.5 text-indigo-400" />
              PDF / TXT
            </span>
            <span className="flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700 text-slate-300">
              <ImageIcon className="w-3.5 h-3.5 text-purple-400" />
              PNG / JPG
            </span>
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 p-4 mt-4 text-sm font-medium text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-2xl animate-pulse">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};

export default FileUpload;
