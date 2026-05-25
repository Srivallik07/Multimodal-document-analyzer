import React, { useState, useEffect } from 'react';

const Loader = ({ message = "Processing your document" }) => {
  const [dots, setDots] = useState("");
  const [subMessage, setSubMessage] = useState("Extracting text layers...");

  const subMessages = [
    "Extracting text layers...",
    "Analyzing multimodal components...",
    "Sending content to Google Gemini API...",
    "Consulting AI models for insights...",
    "Generating premium summary and key bullet points...",
    "Formatting detailed markdown analysis...",
    "Wrapping up report and saving to database..."
  ];

  useEffect(() => {
    const dotsInterval = setInterval(() => {
      setDots(prev => (prev.length >= 3 ? "" : prev + "."));
    }, 450);

    let messageIndex = 0;
    const messageInterval = setInterval(() => {
      messageIndex = (messageIndex + 1) % subMessages.length;
      setSubMessage(subMessages[messageIndex]);
    }, 3000);

    return () => {
      clearInterval(dotsInterval);
      clearInterval(messageInterval);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950/80 backdrop-blur-md">
      <div className="relative flex flex-col items-center justify-center p-8 bg-slate-900/60 rounded-3xl border border-indigo-500/20 shadow-2xl shadow-indigo-500/10 max-w-sm w-full mx-4 text-center">
        {/* Glow Ring */}
        <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 opacity-20 blur-xl animate-pulse-slow"></div>
        
        {/* Animated Custom Ring */}
        <div className="relative w-20 h-20 mb-6">
          <div className="absolute inset-0 rounded-full border-4 border-slate-800"></div>
          <div className="absolute inset-0 rounded-full border-4 border-t-indigo-500 border-r-purple-500 animate-spin"></div>
          {/* Inner pulsating glow */}
          <div className="absolute inset-4 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full opacity-60 animate-ping"></div>
        </div>

        {/* Text */}
        <h3 className="text-xl font-bold text-white mb-2 tracking-wide">
          {message}{dots}
        </h3>
        
        <p className="text-sm text-indigo-300 font-medium h-6 animate-pulse">
          {subMessage}
        </p>
      </div>
    </div>
  );
};

export default Loader;
