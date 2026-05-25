import React, { useState } from 'react';
import { FileText, Layers, Sparkles, Copy, Check, Calendar, Download, ChevronDown, ChevronUp } from 'lucide-react';

const AnalysisResult = ({ result }) => {
  if (!result) return null;

  const [activeTab, setActiveTab] = useState('insights'); // 'insights', 'detailed', 'raw'
  const [copied, setCopied] = useState(false);
  const [isRawExpanded, setIsRawExpanded] = useState(false);

  // Formatting date
  const formatDate = (dateStr) => {
    if (!dateStr) return 'Just now';
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return dateStr;
    }
  };

  // Zero-dependency compiler for Gemini Markdown strings
  const renderBoldText = (text) => {
    const parts = text.split('**');
    return parts.map((part, i) => 
      i % 2 === 1 ? <strong key={i} className="font-bold text-indigo-300">{part}</strong> : part
    );
  };

  const renderMarkdown = (markdownStr) => {
    if (!markdownStr) return null;

    return markdownStr.split('\n').map((line, idx) => {
      const trimmed = line.trim();
      
      // H3 headers
      if (trimmed.startsWith('###')) {
        return (
          <h4 key={idx} className="text-base font-bold text-indigo-300 mt-5 mb-2 tracking-wide leading-relaxed">
            {trimmed.replace('###', '').trim()}
          </h4>
        );
      }
      // H2 headers
      if (trimmed.startsWith('##')) {
        return (
          <h3 key={idx} className="text-lg font-bold text-white mt-6 mb-3 border-b border-slate-800/80 pb-1.5 tracking-wide">
            {trimmed.replace('##', '').trim()}
          </h3>
        );
      }
      // H1 headers
      if (trimmed.startsWith('#')) {
        return (
          <h2 key={idx} className="text-xl font-extrabold text-white mt-7 mb-4 tracking-wide bg-gradient-to-r from-indigo-200 to-purple-200 bg-clip-text text-transparent">
            {trimmed.replace('#', '').trim()}
          </h2>
        );
      }
      // Bullet items
      if (trimmed.startsWith('*') || trimmed.startsWith('-')) {
        const cleanItem = trimmed.substring(1).trim();
        return (
          <div key={idx} className="flex items-start gap-2.5 my-2 pl-2">
            <span className="w-1.5 h-1.5 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 mt-2 shrink-0"></span>
            <span className="text-sm text-slate-300 leading-relaxed font-medium">
              {renderBoldText(cleanItem)}
            </span>
          </div>
        );
      }
      // Empty lines
      if (trimmed === '') {
        return <div key={idx} className="h-3"></div>;
      }
      
      // Standard Paragraph
      return (
        <p key={idx} className="text-sm text-slate-300 mb-3.5 leading-relaxed font-medium">
          {renderBoldText(trimmed)}
        </p>
      );
    });
  };

  // Copy full report to clipboard
  const handleCopy = () => {
    const textToCopy = `DOCUMENT ANALYSIS: ${result.file_name}
Date Processed: ${formatDate(result.created_at)}

SUMMARY:
${result.summary}

KEY HIGHLIGHTS:
${result.highlights.map(h => `- ${h}`).join('\n')}

DETAILED ANALYSIS:
${result.ai_analysis}`;

    navigator.clipboard.writeText(textToCopy)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      });
  };

  // Trigger report download
  const handleDownload = () => {
    const textToCopy = `DOCUMENT ANALYSIS: ${result.file_name}
Date Processed: ${formatDate(result.created_at)}

SUMMARY:
${result.summary}

KEY HIGHLIGHTS:
${result.highlights.map(h => `- ${h}`).join('\n')}

DETAILED ANALYSIS:
${result.ai_analysis}`;

    const blob = new Blob([textToCopy], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${result.file_name.split('.')[0]}_analysis_report.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-full max-w-4xl mx-auto mt-8 bg-slate-900/40 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl backdrop-blur-md">
      
      {/* Upper Meta-Bar */}
      <div className="p-6 bg-slate-950/40 border-b border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-xs font-semibold uppercase px-2.5 py-1 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-full">
              Analysis Completed
            </span>
          </div>
          
          <h2 className="text-xl font-extrabold text-white truncate max-w-lg mb-1 leading-snug">
            {result.file_name}
          </h2>
          
          <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
            <Calendar className="w-3.5 h-3.5" />
            <span>{formatDate(result.created_at)}</span>
            <span className="w-1 h-1 rounded-full bg-slate-700"></span>
            <span className="capitalize">{result.file_type.split('/')[1] || 'document'}</span>
          </div>
        </div>

        {/* Global actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-slate-300 hover:text-white bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 rounded-xl transition-all duration-200"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Report</span>
              </>
            )}
          </button>

          <button
            onClick={handleDownload}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-slate-300 hover:text-white bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 rounded-xl transition-all duration-200"
            title="Download Report as Text File"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download</span>
          </button>
        </div>
      </div>

      {/* Tabs Selector Bar */}
      <div className="flex border-b border-slate-800 bg-slate-900/10 px-6">
        <button
          onClick={() => setActiveTab('insights')}
          className={`flex items-center gap-2 py-4 px-4 text-sm font-bold border-b-2 transition-all duration-200 ${
            activeTab === 'insights'
              ? 'border-indigo-500 text-indigo-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          Summary &amp; Highlights
        </button>

        <button
          onClick={() => setActiveTab('detailed')}
          className={`flex items-center gap-2 py-4 px-4 text-sm font-bold border-b-2 transition-all duration-200 ${
            activeTab === 'detailed'
              ? 'border-indigo-500 text-indigo-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <FileText className="w-4 h-4" />
          AI Detailed Analysis
        </button>

        <button
          onClick={() => setActiveTab('raw')}
          className={`flex items-center gap-2 py-4 px-4 text-sm font-bold border-b-2 transition-all duration-200 ${
            activeTab === 'raw'
              ? 'border-indigo-500 text-indigo-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Layers className="w-4 h-4" />
          Raw Extracted Text
        </button>
      </div>

      {/* Dynamic Tab Body */}
      <div className="p-6 md:p-8 bg-slate-900/20 min-h-[350px]">
        {activeTab === 'insights' && (
          <div className="space-y-8 animate-fadeIn">
            {/* Summary */}
            <div className="bg-slate-900/40 border border-slate-850 p-6 rounded-2xl relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b from-indigo-500 to-purple-600"></div>
              <h3 className="text-base font-bold text-white mb-3 tracking-wide">
                Document Summary
              </h3>
              <p className="text-slate-300 text-sm leading-relaxed font-medium">
                {result.summary}
              </p>
            </div>

            {/* Highlights */}
            <div>
              <h3 className="text-base font-bold text-white mb-4 tracking-wide flex items-center gap-2">
                <span className="flex items-center justify-center w-5 h-5 rounded bg-indigo-500/10 text-indigo-400 text-xs font-extrabold border border-indigo-500/20">!</span>
                Key Highlights &amp; Insights
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {result.highlights.map((highlight, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-3 p-4 bg-slate-950/40 border border-slate-850 hover:border-slate-800 rounded-2xl hover:bg-slate-900/30 transition-all duration-200"
                  >
                    <span className="flex items-center justify-center w-6 h-6 rounded-xl bg-indigo-500/15 border border-indigo-500/20 text-indigo-400 font-extrabold text-xs shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <p className="text-sm text-slate-300 font-semibold leading-relaxed">
                      {highlight}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'detailed' && (
          <div className="prose prose-invert max-w-none animate-fadeIn space-y-2">
            {renderMarkdown(result.ai_analysis)}
          </div>
        )}

        {activeTab === 'raw' && (
          <div className="space-y-4 animate-fadeIn">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white tracking-wide">
                  Raw Text Extracted
                </h3>
                <p className="text-xs text-slate-400 mt-0.5 font-medium">
                  Content read from the file or extracted using Gemini's OCR.
                </p>
              </div>
              
              <button
                onClick={() => setIsRawExpanded(!isRawExpanded)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-slate-800 text-slate-300 hover:text-white rounded-lg border border-slate-700"
              >
                {isRawExpanded ? (
                  <>
                    <ChevronUp className="w-3.5 h-3.5" />
                    Collapse View
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-3.5 h-3.5" />
                    Expand View
                  </>
                )}
              </button>
            </div>

            <div className={`w-full rounded-2xl bg-slate-950/80 border border-slate-850 p-5 font-mono text-xs text-slate-300 overflow-y-auto leading-relaxed transition-all duration-300 ${
              isRawExpanded ? 'max-h-[600px] h-[500px]' : 'max-h-[250px]'
            }`}>
              <pre className="whitespace-pre-wrap">{result.extracted_text}</pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AnalysisResult;
