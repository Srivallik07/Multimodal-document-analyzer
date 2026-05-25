import React, { useState } from 'react';
import { FileText, Image as ImageIcon, Search, Trash2, Clock, ChevronRight, Inbox, RefreshCw } from 'lucide-react';

const History = ({ items, onSelect, onDelete, onRefresh, isLoading }) => {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredItems = items.filter(item => 
    item.file_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (item.summary && item.summary.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
    } catch {
      return dateStr;
    }
  };

  const getFileIcon = (fileType) => {
    const type = fileType.toLowerCase();
    if (type.includes('pdf')) {
      return <FileText className="w-5 h-5 text-rose-400" />;
    } else if (type.includes('image')) {
      return <ImageIcon className="w-5 h-5 text-purple-400" />;
    }
    return <FileText className="w-5 h-5 text-indigo-400" />;
  };

  const formatBytes = (bytes) => {
    // Generate static file size estimates if not captured in DB
    if (!bytes) return '1.2 MB';
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  return (
    <div className="w-full max-w-4xl mx-auto mt-6 animate-fadeIn">
      {/* Upper Control Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-extrabold text-white tracking-wide">
            Analysis History
          </h2>
          <p className="text-xs text-slate-400 mt-0.5 font-medium">
            View, search, or remove past multimodal document summaries.
          </p>
        </div>

        {/* Search and reload */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-initial">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-500">
              <Search className="w-4 h-4" />
            </span>
            
            <input
              type="text"
              placeholder="Search history..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full sm:w-64 pl-10 pr-4 py-2 text-sm text-white bg-slate-900/60 hover:bg-slate-900 border border-slate-800 focus:border-indigo-500 rounded-2xl focus:outline-none transition-all duration-200"
            />
          </div>

          <button
            onClick={onRefresh}
            disabled={isLoading}
            className="p-2 text-slate-400 hover:text-white bg-slate-900/60 hover:bg-slate-900 border border-slate-800 rounded-2xl disabled:opacity-50 transition-all duration-200"
            title="Refresh History"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Main List */}
      {isLoading && items.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 bg-slate-900/20 border border-slate-850 rounded-3xl text-center">
          <div className="w-10 h-10 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-sm font-semibold text-slate-300">Loading analysis logs...</p>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-16 bg-slate-900/20 border border-slate-850 rounded-3xl text-center select-none relative overflow-hidden">
          {/* Inner Glow */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none"></div>

          <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-2xl text-slate-500 mb-4 relative z-10">
            <Inbox className="w-10 h-10" />
          </div>
          
          <h3 className="text-lg font-bold text-white mb-1 relative z-10">
            {searchQuery ? "No search results" : "History is empty"}
          </h3>
          
          <p className="text-sm text-slate-400 max-w-sm mb-6 relative z-10 leading-relaxed font-medium">
            {searchQuery 
              ? "We couldn't find any completed analyses matching your search terms." 
              : "Upload a PDF, TXT, or Image file on the dashboard and click Analyze to generate your first document analysis!"}
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="flex items-center gap-4 p-4 md:p-5 bg-slate-900/40 border border-slate-850 hover:border-slate-800 rounded-2xl hover:bg-slate-900/60 transition-all duration-200 group relative overflow-hidden cursor-pointer"
              onClick={() => onSelect(item)}
            >
              {/* Left-side Category Accent */}
              <div className="absolute left-0 inset-y-0 w-1 bg-transparent group-hover:bg-indigo-500 transition-all duration-200"></div>

              {/* Icon Container */}
              <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-slate-950/60 border border-slate-850 shrink-0">
                {getFileIcon(item.file_type)}
              </div>

              {/* Info Area */}
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 mb-1">
                  <h3 className="text-sm font-bold text-white group-hover:text-indigo-300 transition-colors duration-200 truncate pr-2 max-w-xs md:max-w-md">
                    {item.file_name}
                  </h3>
                  
                  {/* File Type Pill */}
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 bg-slate-950/80 border border-slate-850 rounded text-slate-400 shrink-0">
                    {item.file_type.split('/')[1] || 'doc'}
                  </span>
                </div>

                {/* Subtitle snippets */}
                <p className="text-xs text-slate-400 font-medium truncate mb-1 pr-6 max-w-sm md:max-w-xl">
                  {item.summary || "AI Multimodal Document analysis completed successfully."}
                </p>

                <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-500">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3 text-slate-600" />
                    {formatDate(item.created_at)}
                  </span>
                </div>
              </div>

              {/* Action buttons on card hover */}
              <div className="flex items-center gap-2 shrink-0 relative z-10">
                <button
                  onClick={(e) => {
                    e.stopPropagation(); // Avoid selecting card
                    if (window.confirm("Are you sure you want to delete this analysis from your history?")) {
                      onDelete(item.id);
                    }
                  }}
                  className="p-2.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl border border-transparent hover:border-rose-500/20 transition-all duration-200"
                  title="Delete Analysis"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                <div className="p-1.5 text-slate-500 group-hover:text-slate-300 bg-slate-950/40 border border-slate-850 rounded-lg group-hover:translate-x-1 transition-all duration-200">
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default History;
