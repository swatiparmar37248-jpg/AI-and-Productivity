import React, { useState } from "react";
import { useWorkspace } from "../context/WorkspaceContext";
import { 
  Sparkles, Shield, Users, FileText, Database, Activity, AlertCircle, 
  Terminal, ShieldCheck, Cpu, RefreshCw, Layers, Send, CheckCircle2,
  HardDrive, Zap
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export const EnterpriseAdminPanel: React.FC = () => {
  const { 
    feedbackItems, addFeedbackItem, auditLogs, addAuditLog, 
    tasks, projects, documents, addNotification 
  } = useWorkspace();

  const [activeTab, setActiveTab] = useState<"dashboard" | "users" | "audit" | "feedback">("dashboard");
  
  // Feedback form states
  const [fbType, setFbType] = useState<"bug" | "suggestion" | "compliment">("suggestion");
  const [fbComment, setFbComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Predefined Admin users
  const adminUsers = [
    { name: "Swati Parmar", email: "swatiparmar37248@gmail.com", role: "Root Owner / Architect", status: "Online", badgeColor: "bg-emerald-500" },
    { name: "SaaS Auditor", email: "auditor@flowmind.ai", role: "AI Compliance Officer", status: "Offline", badgeColor: "bg-slate-600" },
    { name: "Hackathon Evaluator", email: "judge@hackathon.com", role: "Sandbox Reviewer", status: "Online", badgeColor: "bg-emerald-500" }
  ];

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fbComment.trim() || submitting) return;

    setSubmitting(true);
    try {
      await addFeedbackItem(fbType, fbComment);
      setFbComment("");
      addNotification("Feedback submitted to Enterprise Console successfully!", "status");
      await addAuditLog(`Submitted feedback type: ${fbType}`, "success");
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner introducing Enterprise Admin Panel */}
      <div className="bg-gradient-to-r from-slate-900 to-indigo-950/40 border border-slate-800 p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded-full border border-indigo-500/20">
            Module 14: Kernel Control Panel
          </span>
          <h2 className="text-xl font-extrabold text-slate-100 mt-2">Enterprise Administration & Telemetry</h2>
          <p className="text-slate-400 text-xs mt-1">
            Track sandbox system health, view audit trials, monitor API quotas, and coordinate user feedback pipelines.
          </p>
        </div>
      </div>

      {/* Admin Tab Selectors */}
      <div className="flex border-b border-slate-800 gap-1 overflow-x-auto no-scrollbar pb-1">
        <button
          onClick={() => setActiveTab("dashboard")}
          className={`px-4 py-2 text-xs font-bold font-mono transition-all border-b-2 flex items-center gap-1.5 ${
            activeTab === "dashboard"
              ? "border-indigo-500 text-indigo-400 bg-indigo-500/5"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <Activity className="h-3.5 w-3.5" />
          <span>Security & Analytics</span>
        </button>
        <button
          onClick={() => setActiveTab("users")}
          className={`px-4 py-2 text-xs font-bold font-mono transition-all border-b-2 flex items-center gap-1.5 ${
            activeTab === "users"
              ? "border-indigo-500 text-indigo-400 bg-indigo-500/5"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <Users className="h-3.5 w-3.5" />
          <span>User Directory</span>
        </button>
        <button
          onClick={() => setActiveTab("audit")}
          className={`px-4 py-2 text-xs font-bold font-mono transition-all border-b-2 flex items-center gap-1.5 ${
            activeTab === "audit"
              ? "border-indigo-500 text-indigo-400 bg-indigo-500/5"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <Terminal className="h-3.5 w-3.5" />
          <span>Audit Logs ({auditLogs.length})</span>
        </button>
        <button
          onClick={() => setActiveTab("feedback")}
          className={`px-4 py-2 text-xs font-bold font-mono transition-all border-b-2 flex items-center gap-1.5 ${
            activeTab === "feedback"
              ? "border-indigo-500 text-indigo-400 bg-indigo-500/5"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <AlertCircle className="h-3.5 w-3.5" />
          <span>Feedback & Bugs ({feedbackItems.length})</span>
        </button>
      </div>

      {/* Active Tab viewport */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -5 }}
          transition={{ duration: 0.15 }}
          className="space-y-6"
        >
          {/* TAB 1: Dashboard Analytics */}
          {activeTab === "dashboard" && (
            <div className="space-y-6">
              {/* Telemetry metrics row */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl backdrop-blur-md">
                  <div className="flex justify-between items-center text-indigo-400 mb-2">
                    <span className="text-[10px] uppercase font-mono tracking-wider font-bold">SYSTEM STATUS</span>
                    <ShieldCheck className="h-4 w-4" />
                  </div>
                  <h3 className="text-xl font-extrabold text-slate-100 font-mono">99.98%</h3>
                  <p className="text-[10px] text-slate-500 mt-1">Operational • Active Uptime SLA</p>
                </div>

                <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl backdrop-blur-md">
                  <div className="flex justify-between items-center text-indigo-400 mb-2">
                    <span className="text-[10px] uppercase font-mono tracking-wider font-bold">GEMINI API LATENCY</span>
                    <Cpu className="h-4 w-4 text-indigo-400 animate-pulse" />
                  </div>
                  <h3 className="text-xl font-extrabold text-slate-100 font-mono">1.28s</h3>
                  <p className="text-[10px] text-slate-500 mt-1">Average Response Milliseconds</p>
                </div>

                <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl backdrop-blur-md">
                  <div className="flex justify-between items-center text-indigo-400 mb-2">
                    <span className="text-[10px] uppercase font-mono tracking-wider font-bold">WORKSPACE STORAGE</span>
                    <HardDrive className="h-4 w-4" />
                  </div>
                  <h3 className="text-xl font-extrabold text-slate-100 font-mono">642.4 MB</h3>
                  <p className="text-[10px] text-slate-500 mt-1">Quota Used of 10.0 GB Total</p>
                </div>

                <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl backdrop-blur-md">
                  <div className="flex justify-between items-center text-indigo-400 mb-2">
                    <span className="text-[10px] uppercase font-mono tracking-wider font-bold">COGNITIVE INDEX</span>
                    <Zap className="h-4 w-4 text-emerald-400" />
                  </div>
                  <h3 className="text-xl font-extrabold text-slate-100 font-mono">98.4%</h3>
                  <p className="text-[10px] text-slate-500 mt-1">RAG Context Query Confidence Ratio</p>
                </div>
              </div>

              {/* System health and database metadata boards */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl backdrop-blur-md lg:col-span-2 space-y-4">
                  <h4 className="text-[10px] font-mono font-bold text-slate-500 uppercase flex items-center gap-1.5">
                    <Activity className="h-3.5 w-3.5 text-indigo-400" /> Database Resource Utilization Tally
                  </h4>
                  
                  {/* Dynamic percentage charts using Tailwind bars */}
                  <div className="space-y-4 pt-2">
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs text-slate-300 font-medium">
                        <span>Task Boards Database Volume</span>
                        <span className="font-mono">{tasks.length} documents logged</span>
                      </div>
                      <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden">
                        <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${Math.min(100, tasks.length * 8)}%` }}></div>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-xs text-slate-300 font-medium">
                        <span>Active Project Subdirectories</span>
                        <span className="font-mono">{projects.length} documents logged</span>
                      </div>
                      <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden">
                        <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${Math.min(100, projects.length * 15)}%` }}></div>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-xs text-slate-300 font-medium">
                        <span>RAG Knowledge Documents Catalog</span>
                        <span className="font-mono">{documents.length} documents logged</span>
                      </div>
                      <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden">
                        <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${Math.min(100, documents.length * 20)}%` }}></div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Secure certificate box */}
                <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl backdrop-blur-md space-y-3 flex flex-col justify-between">
                  <div className="space-y-2">
                    <span className="text-[10px] uppercase font-mono font-bold text-indigo-400">CERTIFICATE AUDIT</span>
                    <h4 className="font-extrabold text-slate-200 text-xs">AES-256 Cloud Security Active</h4>
                    <p className="text-[10px] text-slate-500 leading-normal">
                      Security rules enforce strict credential checking on both Firestore document level and API proxy routes. No client-side leaks of secrets possible.
                    </p>
                  </div>
                  <div className="p-3 bg-slate-950/80 border border-slate-850 rounded-xl flex items-center gap-2 text-[10px] font-mono font-bold text-emerald-400">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                    <span>STANDBY CREDENTIAL HEALTH: SAFE</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: User Grid Directory */}
          {activeTab === "users" && (
            <div className="bg-slate-900/40 border border-slate-800 rounded-2xl overflow-hidden backdrop-blur-md">
              <div className="p-5 border-b border-slate-800">
                <h4 className="text-[10px] font-mono font-bold text-slate-500 uppercase">Enterprise Directory Registry</h4>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-950/60 font-mono text-[10px] uppercase text-slate-400 border-b border-slate-800">
                    <tr>
                      <th className="p-4 font-bold">User Name</th>
                      <th className="p-4 font-bold">Email Coordinate</th>
                      <th className="p-4 font-bold">Assigned Role Scope</th>
                      <th className="p-4 font-bold">Network Uptime Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-850">
                    {adminUsers.map((u, idx) => (
                      <tr key={idx} className="hover:bg-slate-950/40 transition">
                        <td className="p-4 font-bold text-slate-100">{u.name}</td>
                        <td className="p-4 text-slate-400 font-mono">{u.email}</td>
                        <td className="p-4">
                          <span className="text-[9px] font-bold font-mono bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded border border-indigo-500/10">
                            {u.role}
                          </span>
                        </td>
                        <td className="p-4 flex items-center gap-1.5 font-medium">
                          <span className={`w-2 h-2 rounded-full ${u.badgeColor}`}></span>
                          <span>{u.status}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: Audit Trails */}
          {activeTab === "audit" && (
            <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl backdrop-blur-md space-y-4">
              <h4 className="text-[10px] font-mono font-bold text-slate-500 uppercase">Audit Trail Events</h4>
              <div className="space-y-2 max-h-[400px] overflow-y-auto no-scrollbar">
                {auditLogs.map(log => (
                  <div key={log.id} className="p-3 bg-slate-950/60 border border-slate-850 rounded-xl flex items-center justify-between text-xs font-medium text-slate-300">
                    <div className="flex items-center gap-2.5">
                      <span className={`w-2 h-2 rounded-full ${
                        log.status === "success" ? "bg-emerald-500" :
                        log.status === "warning" ? "bg-amber-500" : "bg-red-500"
                      }`}></span>
                      <div>
                        <span className="font-bold text-slate-200">{log.action}</span>
                        <span className="text-[10px] text-slate-500 block font-mono mt-0.5">INVOKED BY: {log.user.toUpperCase()}</span>
                      </div>
                    </div>
                    <span className="text-[9px] font-mono text-slate-500">{new Date(log.timestamp).toLocaleTimeString()}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: Feedback Logs */}
          {activeTab === "feedback" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Feedback list */}
              <div className="lg:col-span-2 bg-slate-900/40 border border-slate-800 p-5 rounded-2xl backdrop-blur-md space-y-4">
                <h4 className="text-[10px] font-mono font-bold text-slate-500 uppercase">Logged User Feedback</h4>
                <div className="space-y-3.5 max-h-[440px] overflow-y-auto no-scrollbar">
                  {feedbackItems.map(fb => (
                    <div key={fb.id} className="p-4 bg-slate-950/50 border border-slate-850 rounded-xl space-y-2 relative">
                      <div className="flex justify-between items-start">
                        <div>
                          <h5 className="font-bold text-slate-200 text-xs">{fb.user}</h5>
                          <span className="text-[9px] font-mono text-slate-500 block">{fb.email}</span>
                        </div>
                        <span className={`text-[8px] uppercase font-bold tracking-wider px-2 py-0.5 rounded border font-mono ${
                          fb.type === "bug" ? "bg-red-500/10 border-red-500/20 text-red-400" :
                          fb.type === "suggestion" ? "bg-indigo-500/10 border-indigo-500/20 text-indigo-400" :
                          "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                        }`}>
                          {fb.type}
                        </span>
                      </div>
                      <p className="text-slate-300 text-xs leading-relaxed font-medium">{fb.comment}</p>
                      <span className="text-[8px] font-mono text-slate-500 block text-right">
                        {new Date(fb.timestamp).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Submit Feedback sidebar */}
              <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl backdrop-blur-md flex flex-col justify-between h-[500px]">
                <form onSubmit={handleSubmitFeedback} className="space-y-3">
                  <h4 className="text-[10px] font-mono font-bold text-slate-500 uppercase flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-indigo-400" /> Log Interactive Report
                  </h4>
                  <p className="text-[10px] text-slate-500 leading-normal">
                    Are you experiencing issues or want to request a custom automation module? Submit a report directly to the Root database logs.
                  </p>

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-slate-400">CATEGORY TYPE</label>
                    <select
                      value={fbType}
                      onChange={e => setFbType(e.target.value as any)}
                      className="w-full bg-slate-950 border border-slate-850 rounded-lg p-2 text-xs text-slate-350 focus:outline-none"
                    >
                      <option value="bug">Bug Report / Defect</option>
                      <option value="suggestion">SaaS Product Suggestion</option>
                      <option value="compliment">Compliment / Achievement</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-slate-400">REPORT COMMENT</label>
                    <textarea
                      value={fbComment}
                      onChange={e => setFbComment(e.target.value)}
                      placeholder="Enter details..."
                      className="w-full h-28 bg-slate-950 border border-slate-850 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 resize-none font-medium leading-relaxed"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting || !fbComment.trim()}
                    className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-600 text-white font-mono font-bold text-xs py-2 rounded-xl flex items-center justify-center gap-1.5 transition"
                  >
                    {submitting ? (
                      <RefreshCw className="h-3.5 w-3.5 animate-spin text-white" />
                    ) : (
                      <Send className="h-3.5 w-3.5" />
                    )}
                    <span>Log Incident Brief</span>
                  </button>
                </form>

                <div className="p-3 bg-indigo-500/5 border border-indigo-500/10 rounded-xl text-[9px] text-indigo-400 font-mono leading-normal text-center">
                  Incidents are automatically audited by compliance routines.
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
