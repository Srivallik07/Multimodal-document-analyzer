import React, { useState, useEffect } from 'react';
import { Sparkles, History as HistoryIcon, FileText, AlertTriangle, ChevronLeft } from 'lucide-react';
import FileUpload from './components/FileUpload';
import Preview from './components/Preview';
import AnalysisResult from './components/AnalysisResult';
import History from './components/History';
import Loader from './components/Loader';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard' or 'history'
  const [selectedFile, setSelectedFile] = useState(null);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [historyItems, setHistoryItems] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("Analyzing your document");
  const [error, setError] = useState("");

  // Load history logs on application start
  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await fetch(`${API_URL}/history`);
      if (response.ok) {
        const data = await response.json();
        setHistoryItems(data);
      } else {
        console.error("Failed to load history payload");
      }
    } catch (err) {
      console.error("Error fetching analysis history logs:", err);
    }
  };

  const handleFileSelect = (file) => {
    setError("");
    setSelectedFile(file);
    setAnalysisResult(null); // Clear previous results when selecting new file
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setError("");
  };

  const handleAnalyze = async () => {
    if (!selectedFile) return;

    setIsLoading(true);
    setLoadingMessage("Reading document files");
    setError("");

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const response = await fetch(`${API_URL}/analyze`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "AI analysis failed. Please try again.");
      }

      const resultData = await response.json();
      setAnalysisResult(resultData);
      setSelectedFile(null); // Clear file once successfully analyzed
      
      // Prepend the new analysis log to history items
      setHistoryItems(prev => [resultData, ...prev]);
    } catch (err) {
      console.error(err);
      setError(err.message || "An unexpected error occurred during analysis. Make sure the backend is running.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectHistoryItem = (item) => {
    setAnalysisResult(item);
    setSelectedFile(null);
    setActiveTab('dashboard'); // Switch back to dashboard to display the selected result
  };

  const handleDeleteHistoryItem = async (id) => {
    setIsLoading(true);
    setLoadingMessage("Removing analysis file");
    
    try {
      const response = await fetch(`${API_URL}/history/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setHistoryItems(prev => prev.filter(item => item.id !== id));
        // Clear active result if it matches deleted ID
        if (analysisResult && analysisResult.id === id) {
          setAnalysisResult(null);
        }
      } else {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Failed to delete record.");
      }
    } catch (err) {
      console.error(err);
      alert(err.message || "Could not delete historical record.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#090d16] flex flex-col relative pb-16 selection:bg-indigo-500/30 selection:text-indigo-200">
      {/* Dynamic Background Glows */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-indigo-900/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute top-1/3 right-1/4 w-[600px] h-[600px] bg-purple-900/5 rounded-full blur-[140px] pointer-events-none"></div>

      {/* Main Spinner Loader Overlay */}
      {isLoading && <Loader message={loadingMessage} />}

      {/* Modern Premium Navbar */}
      <header className="sticky top-0 z-40 bg-[#090d16]/80 backdrop-blur-md border-b border-slate-900/80 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Logo */}
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-indigo-500/20 group">
              <Sparkles className="w-5 h-5 text-white animate-pulse-slow group-hover:rotate-12 transition-transform duration-300" />
            </div>
            
            <div>
              <h1 className="text-lg font-extrabold text-white tracking-wide">
                DocuMind <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent text-sm font-semibold pl-1 font-mono">AI</span>
              </h1>
              <p className="text-[10px] text-slate-400 font-medium tracking-wider uppercase">
                Multimodal Document Analyzer
              </p>
            </div>
          </div>

          {/* Navigation Controls */}
          <nav className="flex items-center gap-1.5 p-1 bg-slate-950/60 border border-slate-900 rounded-2xl">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center gap-1.5 px-4 py-2 text-xs font-extrabold rounded-xl transition-all duration-300 ${
                activeTab === 'dashboard'
                  ? 'bg-gradient-to-r from-indigo-500/15 to-purple-500/15 text-indigo-400 border border-indigo-500/20'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              Analyzer
            </button>

            <button
              onClick={() => {
                setActiveTab('history');
                fetchHistory(); // Refresh history logs when clicking the tab
              }}
              className={`flex items-center gap-1.5 px-4 py-2 text-xs font-extrabold rounded-xl transition-all duration-300 ${
                activeTab === 'history'
                  ? 'bg-gradient-to-r from-indigo-500/15 to-purple-500/15 text-indigo-400 border border-indigo-500/20'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              <HistoryIcon className="w-3.5 h-3.5" />
              History
            </button>
          </nav>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 mt-8 relative z-10">
        
        {/* Error Notification Bar */}
        {error && (
          <div className="max-w-2xl mx-auto flex items-start gap-3 p-4 mb-6 text-sm font-medium text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-2xl">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <div className="flex-1">
              <span className="font-bold">Error:</span> {error}
            </div>
          </div>
        )}

        {/* Dashboard Tab Content */}
        {activeTab === 'dashboard' && (
          <div className="space-y-8">
            {/* If no file is selected and no result is active, show upload zone */}
            {!selectedFile && !analysisResult && (
              <div className="text-center py-12 max-w-2xl mx-auto">
                <h2 className="text-3xl font-extrabold text-white mb-2.5 tracking-wide leading-tight bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
                  Analyze Any Document with Multimodal AI
                </h2>
                
                <p className="text-sm text-slate-400 mb-8 max-w-md mx-auto leading-relaxed font-semibold">
                  Upload PDF reports, image receipts, charts, or raw text. Get summaries, key takeaways, and structured AI evaluation instantly.
                </p>
                
                <FileUpload onFileSelect={handleFileSelect} />
              </div>
            )}

            {/* If file is loaded but not yet analyzed, show file preview */}
            {selectedFile && !analysisResult && (
              <div className="space-y-6">
                <h2 className="text-center text-xl font-bold text-slate-300 tracking-wide">
                  Ready for AI Analysis
                </h2>
                
                <Preview
                  file={selectedFile}
                  onRemove={handleRemoveFile}
                  onAnalyze={handleAnalyze}
                />
              </div>
            )}

            {/* If analysis is completed, render dashboard */}
            {analysisResult && (
              <div className="space-y-6">
                {/* Back to upload trigger button */}
                <div className="max-w-4xl mx-auto flex items-center justify-between">
                  <button
                    onClick={() => setAnalysisResult(null)}
                    className="flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-white px-3 py-2 bg-slate-900/60 hover:bg-slate-900 rounded-xl border border-slate-850 transition-all duration-200"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Analyze Another Document
                  </button>
                </div>

                <AnalysisResult result={analysisResult} />
              </div>
            )}
          </div>
        )}

        {/* History Tab Content */}
        {activeTab === 'history' && (
          <History
            items={historyItems}
            onSelect={handleSelectHistoryItem}
            onDelete={handleDeleteHistoryItem}
            onRefresh={fetchHistory}
            isLoading={isLoading}
          />
        )}
      </main>
    </div>
  );
}

export default App;
