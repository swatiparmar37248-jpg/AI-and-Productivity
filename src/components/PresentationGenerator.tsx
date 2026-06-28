import React, { useState } from "react";
import { generatePresentation } from "../services/api";
import { useWorkspace } from "../context/WorkspaceContext";
import { 
  Sparkles, Play, RefreshCw, Layers, Sliders, Volume2, Plus, FileDown, 
  Tv, ChevronLeft, ChevronRight, HelpCircle, AlertCircle, BarChart2,
  ArrowRight, Landmark, Info
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { PresentationSlide, PresentationAsset } from "../types";

export const PresentationGenerator: React.FC = () => {
  const { presentationAssets, addPresentationAsset, addNotification, addAuditLog } = useWorkspace();
  const [topic, setTopic] = useState("Enforcing Contextual Zero-Trust Firebase Architectures in Modern SaaS");
  const [loading, setLoading] = useState(false);
  
  // Selected slide index state
  const [activeAssetId, setActiveAssetId] = useState<string | null>("pa1");
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);

  const activeAsset = presentationAssets.find(pa => pa.id === activeAssetId) || presentationAssets[0];

  const handleCreatePresentation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim() || loading) return;

    setLoading(true);
    try {
      const data = await generatePresentation(topic);
      
      await addPresentationAsset(data.topic, data.outline, data.slides);
      
      // Auto active newly generated deck
      setActiveSlideIndex(0);
      addNotification("AI Presentation structure successfully generated!", "ai");
      await addAuditLog(`Generated AI presentation topic: ${topic.slice(0, 30)}...`, "success");
    } catch (err) {
      console.error(err);
      addNotification("Presentation structural query failed.", "ai");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPPTXStructure = () => {
    if (!activeAsset) return;
    const structureTxt = `TOPIC: ${activeAsset.topic}\n\n` + 
      activeAsset.slides.map(s => `SLIDE ${s.slideNum}: ${s.title}\nBullets:\n${s.bulletPoints.map(b => `- ${b}`).join("\n")}\nSpeaker Notes: ${s.speakerNotes}\nSuggested Icon: ${s.iconName}\n`).join("\n---\n");
    
    const blob = new Blob([structureTxt], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${activeAsset.topic.toLowerCase().replace(/[^a-z0-9]+/g, "_")}_ppt_structure.txt`;
    link.click();
    URL.revokeObjectURL(url);
    addNotification("PPT Slide structure draft downloaded successfully!", "status");
  };

  return (
    <div className="space-y-6">
      {/* Top Banner introducing AI Presentation generator */}
      <div className="bg-gradient-to-r from-slate-900 to-indigo-950/40 border border-slate-800 p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded-full border border-indigo-500/20">
            Module 9: Slides Deck Creator
          </span>
          <h2 className="text-xl font-extrabold text-slate-100 mt-2">AI Presentation Outline & Slides Generator</h2>
          <p className="text-slate-400 text-xs mt-1">
            Input any business or technical topic. Gemini AI will instantly map out presentation outlines, slide structures, speaker notes, icons, and illustrations suggestions.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Leftmost block: Create form & outlines */}
        <div className="space-y-6">
          <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl backdrop-blur-md space-y-4">
            <form onSubmit={handleCreatePresentation} className="space-y-3.5">
              <h4 className="text-[10px] font-mono font-bold text-slate-500 uppercase">Input Presentation Topic</h4>
              <input
                type="text"
                value={topic}
                disabled={loading}
                onChange={e => setTopic(e.target.value)}
                placeholder="Topic name (e.g. Comparative Multi-Agent Performance Trends)..."
                className="w-full bg-slate-950 border border-slate-850 rounded-xl p-3 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 leading-normal"
              />
              <button
                type="submit"
                disabled={loading || !topic.trim()}
                className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-650 text-white font-mono font-bold text-xs py-2.5 rounded-xl flex items-center justify-center gap-2 transition"
              >
                {loading ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin text-white" />
                    <span>Mapping out slide details...</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" />
                    <span>Generate Slide Structures</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* History selection index */}
          <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl backdrop-blur-md space-y-3 max-h-[300px] overflow-y-auto no-scrollbar">
            <h4 className="text-[10px] font-mono font-bold text-slate-500 uppercase">Generated slide decks</h4>
            <div className="space-y-2">
              {presentationAssets.map(pa => (
                <button
                  key={pa.id}
                  onClick={() => {
                    setActiveAssetId(pa.id);
                    setActiveSlideIndex(0);
                  }}
                  className={`w-full text-left p-3 rounded-xl border text-xs transition-all ${
                    (activeAsset?.id === pa.id)
                      ? "bg-indigo-600/10 border-indigo-600 text-indigo-300"
                      : "bg-slate-950/20 border-slate-850 text-slate-400 hover:border-slate-800"
                  }`}
                >
                  <h5 className="font-bold text-slate-200 block truncate">{pa.topic}</h5>
                  <span className="text-[9px] font-mono text-slate-500 block mt-1">Slides: {pa.slides.length} • {new Date(pa.generatedAt).toLocaleDateString()}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Center Canvas: Visual interactive Slide Preview Frame */}
        {activeAsset ? (
          <div className="xl:col-span-2 bg-slate-900/40 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between backdrop-blur-md min-h-[500px]">
            {/* Header & outline carousel details */}
            <div>
              <div className="flex justify-between items-start border-b border-slate-800 pb-3 mb-6 gap-4">
                <div>
                  <h3 className="text-base font-bold text-slate-100">{activeAsset.topic}</h3>
                  <div className="flex gap-2.5 mt-1">
                    <span className="text-[9px] font-mono uppercase text-slate-500 bg-slate-950 px-2 py-0.5 rounded border border-slate-850">
                      Deck outline: {activeSlideIndex + 1} / {activeAsset.slides.length}
                    </span>
                  </div>
                </div>
                <button
                  onClick={handleDownloadPPTXStructure}
                  className="p-1.5 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 rounded-lg text-[10px] font-mono font-bold flex items-center gap-1 border border-indigo-500/20 shadow-md"
                >
                  <FileDown className="h-3.5 w-3.5" />
                  <span>Export PPTX Structure</span>
                </button>
              </div>

              {/* Visual active slide display (combines premium colors and visual mockup) */}
              <div className="bg-slate-950/80 border border-slate-850 p-6 rounded-2xl relative min-h-[260px] flex flex-col justify-between shadow-inner">
                {/* Embedded dynamic layout light gradient */}
                <div className="absolute top-2 right-2 p-2 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-xs font-mono font-bold uppercase">
                  Slide {activeAsset.slides[activeSlideIndex]?.slideNum || activeSlideIndex + 1}
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-2.5">
                    <div className="p-1.5 bg-indigo-500/20 rounded-lg text-indigo-400">
                      <Layers className="h-4 w-4" />
                    </div>
                    <h4 className="font-bold text-slate-100 text-lg leading-snug">
                      {activeAsset.slides[activeSlideIndex]?.title || "Executive Brief"}
                    </h4>
                  </div>

                  <ul className="space-y-2.5 pl-6 list-disc text-xs text-slate-300">
                    {activeAsset.slides[activeSlideIndex]?.bulletPoints.map((pt, index) => (
                      <li key={index} className="leading-relaxed font-medium">
                        {pt}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex justify-between items-center text-[9px] text-slate-500 font-mono mt-6 border-t border-slate-900/80 pt-2 flex-wrap gap-2">
                  <span>Visual Template Suggestion: Minimal Cosmic Dark Layout</span>
                  <span className="italic">Recommended Icon: "{activeAsset.slides[activeSlideIndex]?.iconName || 'Sparkles'}"</span>
                </div>
              </div>

              {/* Speaker Notes accordion view */}
              <div className="bg-slate-950/30 p-4 border border-slate-850 rounded-xl text-xs text-slate-400 mt-4 leading-relaxed font-medium">
                <span className="text-[9px] uppercase font-mono font-bold text-indigo-400 flex items-center gap-1 mb-1.5">
                  <Volume2 className="h-3.5 w-3.5 text-indigo-400 animate-pulse" /> Presenter Speaker Notes
                </span>
                {activeAsset.slides[activeSlideIndex]?.speakerNotes || "Presenting introductory goals and timeline parameters."}
              </div>
            </div>

            {/* Slide Navigation controls */}
            <div className="flex justify-between items-center pt-6 border-t border-slate-800 mt-4">
              <div className="flex items-center gap-1.5 bg-slate-950 p-1 border border-slate-850 rounded-lg">
                <button
                  onClick={() => setActiveSlideIndex(prev => Math.max(0, prev - 1))}
                  disabled={activeSlideIndex === 0}
                  className="p-1.5 hover:bg-slate-900 rounded-md disabled:text-slate-700 disabled:hover:bg-transparent text-slate-400 transition"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="text-xs font-mono text-slate-400 px-2">
                  {activeSlideIndex + 1} / {activeAsset.slides.length}
                </span>
                <button
                  onClick={() => setActiveSlideIndex(prev => Math.min(activeAsset.slides.length - 1, prev + 1))}
                  disabled={activeSlideIndex === activeAsset.slides.length - 1}
                  className="p-1.5 hover:bg-slate-900 rounded-md disabled:text-slate-700 disabled:hover:bg-transparent text-slate-400 transition"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <div className="text-[10px] text-slate-500 font-mono">
                FlowMind Slides Engine v1.0
              </div>
            </div>
          </div>
        ) : (
          <div className="xl:col-span-2 bg-slate-900/40 border border-slate-800 p-12 rounded-2xl backdrop-blur-md flex flex-col items-center justify-center text-center space-y-3.5 min-h-[500px]">
            <Tv className="h-10 w-10 text-slate-700 animate-pulse" />
            <h4 className="font-bold text-slate-300 text-xs">Slides Workspace Dormant</h4>
            <p className="text-[10px] text-slate-500 max-w-sm">
              Input a business topic on the left and click "Generate Slide Structures" to construct slide structural layouts with notes and vector recommendations.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
