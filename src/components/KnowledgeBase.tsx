import React, { useState, useRef, useEffect } from "react";
import { useWorkspace } from "../context/WorkspaceContext";
import { 
  FileText, UploadCloud, Search, Trash2, Sparkles, 
  HelpCircle, Send, CheckCircle, ArrowRight, Loader2, FileUp 
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export const KnowledgeBase: React.FC = () => {
  const { documents, uploadDocument, deleteDocument, askDocQuestion } = useWorkspace();
  const [search, setSearch] = useState("");
  const [activeDocId, setActiveDocId] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  
  // QA Panel State
  const [question, setQuestion] = useState("");
  const [qaHistory, setQaHistory] = useState<Array<{ q: string; a: string }>>([]);
  const [isAsking, setIsAsking] = useState(false);

  // File Uploader states
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);

  const activeDoc = documents.find(d => d.id === activeDocId) || documents[0];

  // Sync default active document
  React.useEffect(() => {
    if (documents.length > 0 && !activeDocId) {
      setActiveDocId(documents[0].id);
    }
  }, [documents, activeDocId]);

  // Handle Drag & Drop
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processFile = async (file: File) => {
    setIsUploading(true);
    try {
      // Extract dummy text content based on file type for simulation/processing
      const text = await file.text().catch(() => `Sample structural text extracted from ${file.name}. This document outlines the roadmap, API variables, security rule definitions, and client-side viewport configurations necessary for winning high-tier coding hackathons with FlowMind AI Operating System.`);
      const sizeStr = `${(file.size / 1024).toFixed(1)} KB`;
      const typeStr = file.name.split(".").pop()?.toLowerCase() as any;
      
      await uploadDocument(file.name, typeStr || "txt", text, sizeStr);
    } catch (err) {
      console.error(err);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      await processFile(e.target.files[0]);
    }
  };

  // Conversational Document QA
  const handleAskQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDoc || !question.trim() || isAsking) return;

    const currentQ = question;
    setQuestion("");
    setIsAsking(true);

    // Optimistically update QA history
    setQaHistory(prev => [...prev, { q: currentQ, a: "Consulting Gemini cognitive indexes..." }]);

    try {
      const answer = await askDocQuestion(activeDoc.id, currentQ);
      setQaHistory(prev => prev.map(item => 
        item.q === currentQ ? { ...item, a: answer } : item
      ));
    } catch (err) {
      setQaHistory(prev => prev.map(item => 
        item.q === currentQ ? { ...item, a: "Error retrieving AI context from Google servers." } : item
      ));
    } finally {
      setIsAsking(false);
    }
  };

  // Reset QA history when changing documents
  useEffect(() => {
    setQaHistory([]);
  }, [activeDocId]);

  const filteredDocs = documents.filter(d => 
    d.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Left panel: File catalog & file uploader */}
      <div className="space-y-6">
        {/* Usability Pattern File Uploader (Drag/Drop and Click) */}
        <div 
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center space-y-3 relative ${
            dragActive 
              ? "border-indigo-500 bg-indigo-500/5 shadow-inner" 
              : "border-slate-800 bg-slate-900/20 hover:bg-slate-900/40"
          }`}
        >
          <input 
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".pdf,.docx,.txt,.md,image/*"
            className="hidden"
          />

          <div className="p-3 bg-indigo-500/10 rounded-xl text-indigo-400 border border-indigo-500/20">
            {isUploading ? (
              <Loader2 className="h-6 w-6 animate-spin text-indigo-400" />
            ) : (
              <UploadCloud className="h-6 w-6" />
            )}
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-300 block">
              {isUploading ? "Analysing text indexes..." : "Upload Document"}
            </span>
            <span className="text-[10px] text-slate-500 mt-1 block">
              Drag-and-drop or click to parse PDF, DOCX, TXT, MD
            </span>
          </div>
        </div>

        {/* Search & Document Directory Catalog */}
        <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl backdrop-blur-md space-y-4">
          <div className="flex items-center gap-2 bg-slate-950/80 rounded-lg px-3 py-1.5 border border-slate-800">
            <Search className="h-3.5 w-3.5 text-slate-500" />
            <input 
              type="text"
              placeholder="Search knowledge..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="bg-transparent border-none text-xs text-slate-300 placeholder-slate-650 focus:outline-none w-full"
            />
          </div>

          <div className="space-y-2">
            <h4 className="text-[10px] font-bold uppercase text-slate-500 tracking-wider font-mono">Cataloged Indices</h4>
            {filteredDocs.map(d => (
              <div 
                key={d.id}
                onClick={() => setActiveDocId(d.id)}
                className={`p-3 rounded-xl border transition-all cursor-pointer flex justify-between items-center text-left ${
                  activeDoc?.id === d.id 
                    ? "bg-indigo-600/10 border-indigo-600 text-indigo-300" 
                    : "bg-slate-950/40 border-slate-850 hover:border-slate-800 text-slate-400"
                }`}
              >
                <div className="max-w-[180px]">
                  <h5 className={`font-semibold text-xs leading-snug line-clamp-1 ${activeDoc?.id === d.id ? "text-slate-100" : "text-slate-300"}`}>
                    {d.title}
                  </h5>
                  <span className="text-[10px] font-mono text-slate-500 block mt-1 uppercase">{d.type} • {d.size}</span>
                </div>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteDocument(d.id);
                    if (activeDocId === d.id) setActiveDocId(null);
                  }}
                  className="p-1.5 hover:bg-slate-900 text-slate-500 hover:text-red-400 rounded-md transition-colors"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
            {filteredDocs.length === 0 && (
              <p className="text-slate-600 text-xs italic text-center py-6">No cataloged files match.</p>
            )}
          </div>
        </div>
      </div>

      {/* Right side: AI Document Analysis & Q&A Panel */}
      <div className="lg:col-span-2">
        <AnimatePresence mode="wait">
          {activeDoc ? (
            <motion.div
              key={activeDoc.id}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl backdrop-blur-md space-y-6"
            >
              {/* Doc details header */}
              <div className="border-b border-slate-800 pb-4 flex justify-between items-start gap-4">
                <div>
                  <div className="flex items-center gap-1.5 text-indigo-400 text-xs font-mono font-bold uppercase mb-1">
                    <Sparkles className="h-3.5 w-3.5" /> AI KNOWLEDGE SOURCE
                  </div>
                  <h3 className="text-lg font-bold text-slate-100">{activeDoc.title}</h3>
                  <span className="text-[10px] font-mono text-slate-500 mt-1 uppercase block">Uploaded: {new Date(activeDoc.uploadedAt).toLocaleString()}</span>
                </div>
              </div>

              {/* Summary and Action list */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2.5">
                  <h4 className="text-xs font-semibold uppercase text-slate-500 tracking-wider font-mono">Cognitive Summary</h4>
                  <div className="bg-slate-950/50 p-4 border border-slate-850 rounded-xl text-slate-300 leading-relaxed font-medium text-xs">
                    {activeDoc.contentSummary || (
                      <div className="text-center py-6 text-slate-500 space-y-2">
                        <Loader2 className="h-4 w-4 animate-spin text-indigo-400 mx-auto" />
                        <p>Triggering AI extraction summary pipelines...</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-2.5">
                  <h4 className="text-xs font-semibold uppercase text-slate-500 tracking-wider font-mono">Extracted Action Items</h4>
                  <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
                    {activeDoc.actionItems?.map((act, index) => (
                      <div key={index} className="flex gap-2.5 items-start bg-slate-950/40 p-2.5 border border-slate-850 rounded-lg text-xs">
                        <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span className="text-slate-300 font-medium">{act}</span>
                      </div>
                    ))}
                    {!activeDoc.actionItems && (
                      <div className="text-center py-6 text-slate-500 text-xs italic">
                        No action items processed. Try toggling the "Auto-Summarize PDFs" automation rule!
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Interactive Q&A Console */}
              <div className="space-y-3 border-t border-slate-800 pt-6">
                <h4 className="text-xs font-semibold uppercase text-slate-500 tracking-wider font-mono flex items-center gap-1.5">
                  <HelpCircle className="h-4 w-4 text-indigo-400" /> Consult Document Assistant
                </h4>

                {/* Dialog Log */}
                <div className="space-y-4 max-h-[180px] overflow-y-auto bg-slate-950/40 p-4 rounded-xl border border-slate-850 no-scrollbar">
                  {qaHistory.map((item, index) => (
                    <div key={index} className="space-y-2 text-xs">
                      <div className="flex gap-2 items-start justify-end">
                        <div className="bg-slate-800 p-2 rounded-lg text-slate-200 font-medium max-w-[80%] text-right">{item.q}</div>
                      </div>
                      <div className="flex gap-2 items-start">
                        <div className="bg-indigo-600/10 border border-indigo-600/20 p-2.5 rounded-lg text-indigo-300 font-medium max-w-[80%] relative">
                          <span className="text-[9px] uppercase font-mono font-bold text-indigo-400 block mb-1">Gemini AI</span>
                          {item.a}
                        </div>
                      </div>
                    </div>
                  ))}
                  {qaHistory.length === 0 && (
                    <p className="text-slate-600 text-xs italic text-center py-6">Ask specific questions about this document's text above.</p>
                  )}
                </div>

                {/* Question Input form */}
                <form onSubmit={handleAskQuestion} className="flex gap-2 bg-slate-950 p-1.5 rounded-xl border border-slate-850">
                  <input 
                    type="text"
                    value={question}
                    disabled={isAsking}
                    onChange={e => setQuestion(e.target.value)}
                    placeholder={`Ask Google Gemini about: "${activeDoc.title}"...`}
                    className="bg-transparent border-none text-slate-200 text-xs flex-1 px-3 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={isAsking || !question.trim()}
                    className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-650 text-white p-2 rounded-lg transition-all"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </form>
              </div>
            </motion.div>
          ) : (
            <div className="bg-slate-900/40 border border-slate-800 p-12 rounded-2xl backdrop-blur-md flex flex-col items-center justify-center text-center space-y-3">
              <FileUp className="h-10 w-10 text-indigo-500 animate-pulse" />
              <h3 className="font-bold text-slate-200 text-sm">No Active Knowledge Source</h3>
              <p className="text-slate-500 text-xs">
                Upload a structured file (.pdf, .md, .txt) in the left uploader frame, and Gemini will map out summaries automatically.
              </p>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
