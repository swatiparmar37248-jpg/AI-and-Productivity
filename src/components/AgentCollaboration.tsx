import React, { useState } from "react";
import { runAgentCollab } from "../services/api";
import { useWorkspace } from "../context/WorkspaceContext";
import { 
  Sparkles, Play, RefreshCw, CheckCircle2, Circle, ArrowRight,
  Shield, BrainCircuit, Activity, Network, Terminal, FileDown
} from "lucide-react";
import { motion } from "motion/react";

interface TimelineStep {
  agent: string;
  thought: string;
  status: "idle" | "running" | "completed";
  duration?: string;
}

export const AgentCollaboration: React.FC = () => {
  const { addNotification, addAuditLog, addReportAsset } = useWorkspace();
  const [taskDesc, setTaskDesc] = useState("Research target audience metrics, write marketing strategy, outline coding modules, and design a 2-week sprint plan for a micro-SaaS.");
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  
  const [timeline, setTimeline] = useState<TimelineStep[]>([
    { agent: "Athena Research Agent", thought: "Awaiting task initiation to index market trends.", status: "idle" },
    { agent: "Apex Business Agent", thought: "Awaiting research output to plan pricing streams.", status: "idle" },
    { agent: "Scribe Writing Agent", thought: "Awaiting strategic coordinates to draft executive summaries.", status: "idle" },
    { agent: "DaVinci Coding Agent", thought: "Awaiting outline details to draft TypeScript architectures.", status: "idle" },
    { agent: "Zenith Productivity Agent", thought: "Awaiting development maps to compile sprint calendars.", status: "idle" }
  ]);

  const [finalResult, setFinalResult] = useState("");

  const handleStartCollab = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskDesc.trim() || loading) return;

    setLoading(true);
    setProgress(5);
    setFinalResult("");
    
    // Reset statuses to idle/running
    setTimeline(prev => prev.map((step, idx) => ({
      ...step,
      status: idx === 0 ? "running" : "idle",
      duration: undefined
    })));

    try {
      // Simulate/Trigger staggered thinking process for multi-agent visual delight!
      // Step 1: Research Agent
      await new Promise(r => setTimeout(r, 1200));
      setTimeline(prev => prev.map((step, idx) => {
        if (idx === 0) return { ...step, status: "completed", duration: "1.2s", thought: "Indexed comparative SaaS workspace models and highlighted competitive focus statistics." };
        if (idx === 1) return { ...step, status: "running" };
        return step;
      }));
      setProgress(25);

      // Step 2: Business Agent
      await new Promise(r => setTimeout(r, 1200));
      setTimeline(prev => prev.map((step, idx) => {
        if (idx === 1) return { ...step, status: "completed", duration: "1.5s", thought: "Formulated premium subscription tiers, ROI matrices, and customer lifetime multipliers." };
        if (idx === 2) return { ...step, status: "running" };
        return step;
      }));
      setProgress(50);

      // Step 3: Writing Agent
      await new Promise(r => setTimeout(r, 1000));
      setTimeline(prev => prev.map((step, idx) => {
        if (idx === 2) return { ...step, status: "completed", duration: "0.9s", thought: "Authored formal project briefs, summaries, and compiled marketing collateral tone." };
        if (idx === 3) return { ...step, status: "running" };
        return step;
      }));
      setProgress(70);

      // Step 4: Coding Agent
      await new Promise(r => setTimeout(r, 1400));
      setTimeline(prev => prev.map((step, idx) => {
        if (idx === 3) return { ...step, status: "completed", duration: "1.8s", thought: "Drafted database schemas, API controllers, and encapsulated React component layouts." };
        if (idx === 4) return { ...step, status: "running" };
        return step;
      }));
      setProgress(90);

      // Step 5: Productivity Agent (and API Query)
      const res = await runAgentCollab(taskDesc);

      setTimeline(prev => prev.map((step, idx) => {
        if (idx === 4) return { ...step, status: "completed", duration: "0.8s", thought: "Compiled 2-week Scrum sprint charts and risk mitigation maps." };
        return step;
      }));
      
      setProgress(100);
      setFinalResult(res.finalResult);
      addNotification("Multi-Agent Collaboration pipeline finished successfully!", "ai");
      await addAuditLog(`Executed Multi-Agent Collaboration: ${taskDesc.slice(0, 30)}...`, "success");
    } catch (err: any) {
      console.error(err);
      addNotification("Collaboration task failed during staggered query pipeline.", "team");
    } finally {
      setLoading(false);
    }
  };

  const handleCatalogAsDoc = async () => {
    if (!finalResult) return;
    await addReportAsset(
      `Joint Agent Output - ${taskDesc.slice(0, 30)}`,
      "research",
      finalResult
    );
    addNotification("Joint compilation saved successfully in Knowledge Base!", "ai");
  };

  return (
    <div className="space-y-6">
      {/* Top Banner introducing OS Agent Collaboration */}
      <div className="bg-gradient-to-r from-slate-900 to-indigo-950/40 border border-slate-800 p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded-full border border-indigo-500/20">
            Module 2: Multilateral Sprints
          </span>
          <h2 className="text-xl font-extrabold text-slate-100 mt-2">Multi-Agent Collaboration Pipeline</h2>
          <p className="text-slate-400 text-xs mt-1">
            Delegate high-level goals. Five specialized AI experts will communicate sequentially, compiling their research, strategy, and layout specifications into a single combined master brief.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Goal entry and Agent Sprints Timeline */}
        <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl backdrop-blur-md space-y-5">
          <form onSubmit={handleStartCollab} className="space-y-3">
            <h4 className="text-[10px] font-mono font-bold text-slate-500 uppercase">Input Collaboration Target</h4>
            <textarea
              value={taskDesc}
              disabled={loading}
              onChange={e => setTaskDesc(e.target.value)}
              placeholder="Describe the target project or strategy for collaborative orchestration..."
              className="w-full h-28 bg-slate-950 border border-slate-850 rounded-xl p-3.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 resize-none leading-relaxed font-medium"
            />
            <button
              type="submit"
              disabled={loading || !taskDesc.trim()}
              className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-600 text-white font-mono font-bold text-xs py-2.5 rounded-xl flex items-center justify-center gap-2 transition"
            >
              {loading ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin text-white" />
                  <span>Staggering Agent Thinking Steps ({progress}%)</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  <span>Boot Collaborative Pipeline</span>
                </>
              )}
            </button>
          </form>

          {/* Staggered Timeline display */}
          <div className="space-y-3.5">
            <h4 className="text-[10px] font-mono font-bold text-slate-500 uppercase">Active Sprint Pipeline</h4>
            <div className="space-y-3 relative border-l border-slate-800 pl-4 ml-2">
              {timeline.map((step, idx) => (
                <div key={idx} className="relative">
                  {/* Bullet */}
                  <span className={`absolute -left-[21px] top-1 rounded-full p-0.5 border ${
                    step.status === "completed" ? "bg-emerald-500/10 border-emerald-500 text-emerald-400" :
                    step.status === "running" ? "bg-indigo-500/10 border-indigo-500 text-indigo-400 animate-pulse" :
                    "bg-slate-950 border-slate-800 text-slate-600"
                  }`}>
                    {step.status === "completed" ? (
                      <CheckCircle2 className="h-2 w-2" />
                    ) : (
                      <span className="w-1 h-1 rounded-full bg-slate-500 block"></span>
                    )}
                  </span>

                  <div>
                    <div className="flex justify-between items-center">
                      <h5 className={`font-bold text-xs ${
                        step.status === "running" ? "text-indigo-400 animate-pulse" :
                        step.status === "completed" ? "text-slate-300" : "text-slate-550"
                      }`}>{step.agent}</h5>
                      {step.duration && (
                        <span className="text-[9px] font-mono text-slate-500">{step.duration}</span>
                      )}
                    </div>
                    <p className="text-[10px] text-slate-500 mt-0.5 leading-relaxed">{step.thought}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side: Consolidated output result markdown */}
        <div className="lg:col-span-2 bg-slate-900/40 border border-slate-800 p-6 rounded-2xl flex flex-col min-h-[500px] backdrop-blur-md justify-between">
          <div className="flex-1">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3 mb-4">
              <div className="flex items-center gap-1.5 text-indigo-400 text-[10px] font-mono font-bold uppercase">
                <BrainCircuit className="h-4 w-4 text-indigo-400 animate-pulse" /> Final Joint Strategy Compile
              </div>
              {finalResult && (
                <button
                  onClick={handleCatalogAsDoc}
                  className="p-1.5 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 rounded-lg text-[10px] font-mono font-bold flex items-center gap-1 border border-indigo-500/20"
                >
                  <FileDown className="h-3 w-3" />
                  <span>Save to Knowledge Hub</span>
                </button>
              )}
            </div>

            {finalResult ? (
              <div className="bg-slate-950/60 p-5 rounded-xl border border-slate-850 text-slate-300 leading-relaxed font-medium text-xs prose prose-invert overflow-y-auto max-h-[480px] no-scrollbar">
                <p className="whitespace-pre-wrap">{finalResult}</p>
              </div>
            ) : (
              <div className="h-[360px] flex flex-col items-center justify-center text-center space-y-2.5 text-slate-500">
                <Network className="h-10 w-10 text-slate-700 animate-pulse" />
                <h4 className="font-bold text-slate-300 text-xs">Collaboration Workspace Dormant</h4>
                <p className="text-[10px] max-w-sm">
                  Click the "Boot Collaborative Pipeline" button on the left panel to execute staggered agent synthesis steps.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
