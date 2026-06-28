import React, { useState } from "react";
import { generateReport } from "../services/api";
import { useWorkspace } from "../context/WorkspaceContext";
import { 
  Sparkles, Play, RefreshCw, FileText, Download, CheckCircle, 
  Trash2, Layers, Search, FileSignature, HelpCircle, FileDown
} from "lucide-react";
import { motion } from "motion/react";
import { ReportAsset } from "../types";

export const ReportGenerator: React.FC = () => {
  const { reportAssets, addReportAsset, addNotification, addAuditLog } = useWorkspace();
  const [title, setTitle] = useState("Enterprise Security and RAG Query Optimization Index");
  const [reportType, setReportType] = useState<ReportAsset["type"]>("business");
  const [keywords, setKeywords] = useState("Firestore collections, Gemini client, Zero-Trust credentials");
  const [loading, setLoading] = useState(false);

  const [activeReportId, setActiveReportId] = useState<string | null>("ra1");
  const activeReport = reportAssets.find(r => r.id === activeReportId) || reportAssets[0];

  const handleCreateReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || loading) return;

    setLoading(true);
    try {
      const data = await generateReport(title, reportType, keywords);
      
      await addReportAsset(title, reportType, data.content);
      
      addNotification(`AI ${reportType.toUpperCase()} Report generated: "${title}"`, "ai");
      await addAuditLog(`Generated AI Report: ${title}`, "success");
    } catch (err) {
      console.error(err);
      addNotification("Report generation workflow failed.", "ai");
    } finally {
      setLoading(false);
    }
  };

  const triggerDownload = (format: "md" | "docx" | "pdf") => {
    if (!activeReport) return;
    
    let contentTxt = activeReport.content;
    let mimeType = "text/markdown";
    let fileExtension = "md";

    if (format === "pdf") {
      contentTxt = `==================================================\n` +
                   `          PDF PRINT DRAFT CAPABILITIES            \n` +
                   `==================================================\n\n` +
                   `TITLE: ${activeReport.title}\n` +
                   `TYPE: ${activeReport.type.toUpperCase()} REPORT\n` +
                   `DATE: ${new Date(activeReport.generatedAt).toLocaleDateString()}\n\n` +
                   `--------------------------------------------------\n` +
                   activeReport.content;
      mimeType = "text/plain";
      fileExtension = "pdf.txt";
    } else if (format === "docx") {
      contentTxt = `==================================================\n` +
                   `          MICROSOFT WORD COMPILER BRIEF           \n` +
                   `==================================================\n\n` +
                   activeReport.content;
      mimeType = "text/plain";
      fileExtension = "docx.txt";
    }

    const blob = new Blob([contentTxt], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${activeReport.title.toLowerCase().replace(/[^a-z0-9]+/g, "_")}.${fileExtension}`;
    link.click();
    URL.revokeObjectURL(url);
    addNotification(`Downloaded report compilation formatted for ${format.toUpperCase()}!`, "status");
  };

  return (
    <div className="space-y-6">
      {/* Top Banner introducing Report generator */}
      <div className="bg-gradient-to-r from-slate-900 to-indigo-950/40 border border-slate-800 p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded-full border border-indigo-500/20">
            Module 8: Enterprise Compiler
          </span>
          <h2 className="text-xl font-extrabold text-slate-100 mt-2">AI Report Generation Console</h2>
          <p className="text-slate-400 text-xs mt-1">
            Create high-level Business, Research, Project, or Meeting Reports. Export instantly in structured formats matching enterprise standards.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Leftmost block: Form builder and parameters */}
        <div className="space-y-6">
          <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl backdrop-blur-md space-y-4">
            <form onSubmit={handleCreateReport} className="space-y-3.5">
              <h4 className="text-[10px] font-mono font-bold text-slate-500 uppercase">Input Report Parameters</h4>
              
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-400">REPORT TITLE</label>
                <input
                  type="text"
                  value={title}
                  disabled={loading}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="Report title..."
                  className="w-full bg-slate-950 border border-slate-850 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-400">REPORT FORMAT CATEGORY</label>
                <select
                  value={reportType}
                  onChange={e => setReportType(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-850 rounded-lg p-2.5 text-xs text-slate-350 focus:outline-none"
                >
                  <option value="business">Business Executive Strategy</option>
                  <option value="research">Comprehensive Technical Research</option>
                  <option value="weekly">Weekly Progress Report</option>
                  <option value="monthly">Monthly Growth Report</option>
                  <option value="meeting">Post-Meeting Transcript Synthesis</option>
                  <option value="project">Project Release Changelog</option>
                  <option value="performance">Velocity Analytics Report</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-400">CORE FOCUS KEYWORDS</label>
                <input
                  type="text"
                  value={keywords}
                  disabled={loading}
                  onChange={e => setKeywords(e.target.value)}
                  placeholder="Keywords to focus report on..."
                  className="w-full bg-slate-950 border border-slate-850 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <button
                type="submit"
                disabled={loading || !title.trim()}
                className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-650 text-white font-mono font-bold text-xs py-2.5 rounded-xl flex items-center justify-center gap-2 transition"
              >
                {loading ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin text-white" />
                    <span>Orchestrating markdown tables...</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" />
                    <span>Compile Report</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Generated reports indices */}
          <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl backdrop-blur-md space-y-3 max-h-[280px] overflow-y-auto no-scrollbar">
            <h4 className="text-[10px] font-mono font-bold text-slate-500 uppercase">Compiled Report Repos</h4>
            <div className="space-y-2">
              {reportAssets.map(r => (
                <button
                  key={r.id}
                  onClick={() => setActiveReportId(r.id)}
                  className={`w-full text-left p-3 rounded-xl border text-xs transition-all ${
                    (activeReport?.id === r.id)
                      ? "bg-indigo-600/10 border-indigo-600 text-indigo-300"
                      : "bg-slate-950/20 border-slate-850 text-slate-400 hover:border-slate-800"
                  }`}
                >
                  <h5 className="font-bold text-slate-200 block truncate text-xs">{r.title}</h5>
                  <span className="text-[9px] font-mono text-slate-500 block mt-1">FORMAT: {r.type.toUpperCase()} • {new Date(r.generatedAt).toLocaleDateString()}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side: Visual Markdown Preview board */}
        {activeReport ? (
          <div className="xl:col-span-2 bg-slate-900/40 border border-slate-800 rounded-2xl p-6 flex flex-col backdrop-blur-md min-h-[500px] justify-between">
            <div>
              {/* Document Header Controls */}
              <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-800 pb-3 mb-6 gap-3">
                <div>
                  <h3 className="text-base font-extrabold text-slate-100">{activeReport.title}</h3>
                  <p className="text-[9px] font-mono text-slate-500 mt-0.5">FORMAT: {activeReport.type.toUpperCase()} • REPORT ID: {activeReport.id}</p>
                </div>

                {/* Export triggers */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => triggerDownload("md")}
                    className="p-1.5 bg-slate-950 hover:bg-slate-900 text-slate-400 rounded-lg text-[10px] font-mono font-bold flex items-center gap-1 border border-slate-850 transition"
                  >
                    <Download className="h-3 w-3" />
                    <span>Markdown</span>
                  </button>
                  <button
                    onClick={() => triggerDownload("docx")}
                    className="p-1.5 bg-slate-950 hover:bg-slate-900 text-slate-400 rounded-lg text-[10px] font-mono font-bold flex items-center gap-1 border border-slate-850 transition"
                  >
                    <Download className="h-3 w-3" />
                    <span>Docx</span>
                  </button>
                  <button
                    onClick={() => triggerDownload("pdf")}
                    className="p-1.5 bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-400 rounded-lg text-[10px] font-mono font-bold flex items-center gap-1 border border-indigo-500/25 transition"
                  >
                    <FileDown className="h-3.5 w-3.5" />
                    <span>Download PDF</span>
                  </button>
                </div>
              </div>

              {/* Visualized compiled document layout */}
              <div className="bg-slate-950/80 p-6 rounded-2xl border border-slate-850 text-slate-300 leading-relaxed font-medium text-xs prose prose-invert overflow-y-auto max-h-[380px] no-scrollbar shadow-inner">
                <span className="text-[9px] bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 px-2 py-0.5 rounded-full font-mono font-bold uppercase inline-block mb-3">
                  COMPILATION SECURED
                </span>
                <p className="whitespace-pre-wrap">{activeReport.content}</p>
              </div>
            </div>

            <div className="text-[9.5px] text-slate-500 font-mono text-right mt-4 border-t border-slate-850 pt-2.5">
              FlowMind Compiler Engine v1.0 • AES Encrypted Document Standard
            </div>
          </div>
        ) : (
          <div className="xl:col-span-2 bg-slate-900/40 border border-slate-800 p-12 rounded-2xl backdrop-blur-md flex flex-col items-center justify-center text-center space-y-3.5 min-h-[500px]">
            <FileSignature className="h-10 w-10 text-slate-700 animate-pulse" />
            <h4 className="font-bold text-slate-300 text-xs">Report Workspace Dormant</h4>
            <p className="text-[10px] text-slate-500 max-w-sm">
              Configure parameters on the left and select "Compile Report" to generate complete multi-section professional markdown summaries instantly.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
