import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useWorkspace } from "../context/WorkspaceContext";
import { motion, AnimatePresence } from "motion/react";
import {
  Sparkles, LayoutDashboard, FileText, Code, BookOpen, Cpu, 
  BarChart2, Settings as SettingsIcon, LogOut, ChevronRight, 
  ArrowRight, ChevronDown, User, Bell, Search, Check, Play, 
  History, Info, Layers, HelpCircle, Copy, Plus, Terminal,
  Calendar, CheckSquare, BrainCircuit, Activity, Network, 
  FolderGit2, BookMarked, Timer, Settings, UserCheck, X, CheckSquare2
} from "lucide-react";

// Import custom modules
import { TaskBoard } from "../components/TaskBoard";
import { AiPlanner } from "../components/AiPlanner";
import { SmartCalendar } from "../components/SmartCalendar";
import { AnalyticsDashboard } from "../components/AnalyticsDashboard";
import { WorkflowBuilder } from "../components/WorkflowBuilder";
import { ProjectManager } from "../components/ProjectManager";
import { KnowledgeBase } from "../components/KnowledgeBase";
import { FocusTimer } from "../components/FocusTimer";
import { ProfileSettings } from "../components/ProfileSettings";

// New specialized OS modules
import { MultiAiAgents } from "../components/MultiAiAgents";
import { AgentCollaboration } from "../components/AgentCollaboration";
import { PresentationGenerator } from "../components/PresentationGenerator";
import { ReportGenerator } from "../components/ReportGenerator";
import { EnterpriseAdminPanel } from "../components/EnterpriseAdminPanel";

type AppTab = 
  | "tasks" 
  | "planner" 
  | "calendar" 
  | "analytics" 
  | "workflows" 
  | "projects" 
  | "knowledge" 
  | "focus" 
  | "settings"
  | "agents"
  | "collab"
  | "slides"
  | "reports"
  | "admin";

export default function Dashboard() {
  const { user, logout, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { 
    notifications, markNotificationAsRead, clearAllNotifications, 
    tasks, projects, documents, goals 
  } = useWorkspace();

  // Active tab state matching core operating system modules
  const [activeTab, setActiveTab] = useState<AppTab>("tasks");

  // Notifications dropdown
  const [showNotifications, setShowNotifications] = useState(false);

  // Global Search states
  const [searchQuery, setSearchQuery] = useState("");
  const [showSearchResults, setShowSearchResults] = useState(false);

  // Profile metadata
  const [userName, setUserName] = useState("Premium Innovator");

  useEffect(() => {
    if (user) {
      setUserName(user.displayName || user.email?.split("@")[0] || "Premium Professional");
    }
  }, [user]);

  // Handle Logout
  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  // Compute Unread Notifications count
  const unreadCount = notifications.filter(n => !n.read).length;

  // Global Search filtering matching tasks, projects, knowledge assets, etc
  const searchResults = {
    tasks: tasks.filter(t => t.title.toLowerCase().includes(searchQuery.toLowerCase()) || t.tags.some(tg => tg.toLowerCase().includes(searchQuery.toLowerCase()))),
    projects: projects.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.description.toLowerCase().includes(searchQuery.toLowerCase())),
    documents: documents.filter(d => d.title.toLowerCase().includes(searchQuery.toLowerCase()) || d.type.toLowerCase().includes(searchQuery.toLowerCase())),
  };

  const hasAnySearchResults = searchQuery.trim().length > 0 && (
    searchResults.tasks.length > 0 || 
    searchResults.projects.length > 0 || 
    searchResults.documents.length > 0
  );

  const handleSelectSearchResult = (tab: AppTab) => {
    setActiveTab(tab);
    setSearchQuery("");
    setShowSearchResults(false);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-indigo-500 to-pink-500 animate-spin flex items-center justify-center shadow-lg shadow-indigo-500/20">
          <Sparkles className="w-6 h-6 text-white" />
        </div>
        <p className="mt-4 text-xs font-mono text-slate-500 uppercase tracking-widest">Booting secure kernel workspace...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col md:flex-row relative overflow-hidden">
      {/* Dynamic Ambient Background canvas lights */}
      <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-indigo-500/5 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-10 left-1/4 w-[500px] h-[500px] bg-purple-500/5 rounded-full blur-[120px] pointer-events-none"></div>

      {/* Guest sandbox warning */}
      {!user && (
        <div className="absolute top-0 left-0 right-0 z-50 bg-indigo-600 px-4 py-2 text-center text-xs font-semibold text-white flex items-center justify-center gap-2 shadow-md">
          <Info className="w-4 h-4" />
          <span>You are viewing FlowMind in <strong>Local Demo Sandbox Mode</strong>. Sign up to sync data!</span>
          <Link to="/signup" className="underline font-bold hover:text-slate-100 ml-2">Register Workspace</Link>
        </div>
      )}

      {/* SIDEBAR NAVIGATION PANEL */}
      <aside className={`w-full md:w-72 border-r border-slate-900 bg-slate-950 flex flex-col justify-between p-4 z-40 relative md:sticky md:top-0 h-auto md:h-screen ${!user ? "pt-12 md:pt-14" : ""}`}>
        <div>
          {/* Main Logo brand mark */}
          <Link to="/" className="flex items-center gap-2.5 px-3 mb-8 mt-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Sparkles className="w-5 h-5 text-white animate-pulse" />
            </div>
            <span className="font-display font-extrabold text-xl tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
              FlowMind<span className="text-indigo-400">OS</span>
            </span>
          </Link>

                  {/* Core App Module trigger buttons */}
          <div className="space-y-4 max-h-[75vh] overflow-y-auto pr-1 no-scrollbar">
            <div>
              <div className="text-[9px] font-bold uppercase text-slate-500 tracking-wider px-3 mb-1.5 font-mono">
                Core Ecosystem
              </div>
              <nav className="space-y-0.5">
                {[
                  { id: "tasks", label: "Task Board", desc: "Kanban task manager", icon: CheckSquare2 },
                  { id: "projects", label: "Projects & Team", desc: "Milestones & teams", icon: FolderGit2 },
                  { id: "calendar", label: "Smart Calendar", desc: "Optimal schedules", icon: Calendar },
                  { id: "focus", label: "Deep Focus Mode", desc: "Pomodoro site blocker", icon: Timer }
                ].map(m => {
                  const Icon = m.icon;
                  const isSelected = activeTab === m.id;
                  return (
                    <button
                      key={m.id}
                      onClick={() => setActiveTab(m.id as any)}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-left transition ${
                        isSelected
                          ? "bg-indigo-600/10 text-indigo-300 border border-indigo-500/15 shadow-sm"
                          : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/40 border border-transparent"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon className={`w-4 h-4 shrink-0 ${isSelected ? "text-indigo-400" : "text-slate-500"}`} />
                        <div>
                          <span className="text-[11px] font-bold block">{m.label}</span>
                          <span className="text-[8px] text-slate-500 block leading-tight">{m.desc}</span>
                        </div>
                      </div>
                      {isSelected && <ChevronRight className="w-3 h-3 text-indigo-400" />}
                    </button>
                  );
                })}
              </nav>
            </div>

            <div>
              <div className="text-[9px] font-bold uppercase text-slate-500 tracking-wider px-3 mb-1.5 font-mono">
                AI Intelligence Hub
              </div>
              <nav className="space-y-0.5">
                {[
                  { id: "agents", label: "Multi AI Agents", desc: "Specialists & memories", icon: Sparkles },
                  { id: "collab", label: "Agent Collaboration", desc: "Multi-agent pipelines", icon: Network },
                  { id: "slides", label: "Slides Generator", desc: "Outline & presenter templates", icon: Layers },
                  { id: "reports", label: "Report Generator", desc: "Formatted doc compilers", icon: FileText },
                  { id: "knowledge", label: "Knowledge Base", desc: "PDF summaries Q&A", icon: BookMarked },
                  { id: "planner", label: "AI Task Planner", desc: "Plan blueprints", icon: BrainCircuit },
                  { id: "workflows", label: "Workflow Builder", desc: "AI trigger rules", icon: Terminal }
                ].map(m => {
                  const Icon = m.icon;
                  const isSelected = activeTab === m.id;
                  return (
                    <button
                      key={m.id}
                      onClick={() => setActiveTab(m.id as any)}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-left transition ${
                        isSelected
                          ? "bg-indigo-600/10 text-indigo-300 border border-indigo-500/15 shadow-sm"
                          : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/40 border border-transparent"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon className={`w-4 h-4 shrink-0 ${isSelected ? "text-indigo-400" : "text-slate-500"}`} />
                        <div>
                          <span className="text-[11px] font-bold block">{m.label}</span>
                          <span className="text-[8px] text-slate-500 block leading-tight">{m.desc}</span>
                        </div>
                      </div>
                      {isSelected && <ChevronRight className="w-3 h-3 text-indigo-400" />}
                    </button>
                  );
                })}
              </nav>
            </div>

            <div>
              <div className="text-[9px] font-bold uppercase text-slate-500 tracking-wider px-3 mb-1.5 font-mono">
                System Controls
              </div>
              <nav className="space-y-0.5">
                {[
                  { id: "admin", label: "Enterprise Panel", desc: "Telemetry logs & feedback", icon: UserCheck },
                  { id: "analytics", label: "Productivity Analytics", desc: "Metrics & charts", icon: Activity },
                  { id: "settings", label: "Profile & Settings", desc: "User configurations", icon: Settings }
                ].map(m => {
                  const Icon = m.icon;
                  const isSelected = activeTab === m.id;
                  return (
                    <button
                      key={m.id}
                      onClick={() => setActiveTab(m.id as any)}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-left transition ${
                        isSelected
                          ? "bg-indigo-600/10 text-indigo-300 border border-indigo-500/15 shadow-sm"
                          : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/40 border border-transparent"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon className={`w-4 h-4 shrink-0 ${isSelected ? "text-indigo-400" : "text-slate-500"}`} />
                        <div>
                          <span className="text-[11px] font-bold block">{m.label}</span>
                          <span className="text-[8px] text-slate-500 block leading-tight">{m.desc}</span>
                        </div>
                      </div>
                      {isSelected && <ChevronRight className="w-3 h-3 text-indigo-400" />}
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>
        </div>

        {/* Sidebar user state footer */}
        <div className="mt-8 pt-4 border-t border-slate-900 flex flex-col gap-3">
          <div className="flex items-center gap-3 px-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500/20 to-pink-500/20 border border-indigo-500/30 flex items-center justify-center font-bold text-indigo-400">
              {userName.charAt(0).toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <h4 className="text-xs font-bold text-slate-100 truncate">{userName}</h4>
              <p className="text-[10px] text-slate-500 truncate">{user?.email || "guest@flowmind.ai"}</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full py-2 px-3 rounded-xl hover:bg-red-500/10 hover:text-red-400 text-slate-500 text-xs font-semibold transition flex items-center gap-3.5"
          >
            <LogOut className="w-4.5 h-4.5" />
            <span>Close Active Session</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT VIEW CANVAS */}
      <main className="flex-1 flex flex-col overflow-hidden min-h-0 relative">
        {/* Top Navbar: Houses search querying (Module 11) and notifications (Module 10) */}
        <header className="h-16 px-6 border-b border-slate-900 flex items-center justify-between bg-slate-950/45 backdrop-blur-md sticky top-0 z-30">
          {/* SEARCH FIELD BAR (Module 11: GLOBAL SEARCH) */}
          <div className="relative w-full max-w-sm">
            <div className="flex items-center gap-2 bg-slate-900/80 rounded-xl px-3.5 py-1.5 border border-slate-850 focus-within:border-indigo-500/50 transition">
              <Search className="h-4 w-4 text-slate-500" />
              <input 
                type="text"
                placeholder="Global index search (tasks, files, goals)..."
                value={searchQuery}
                onFocus={() => setShowSearchResults(true)}
                onChange={e => setSearchQuery(e.target.value)}
                className="bg-transparent border-none text-xs text-slate-200 placeholder-slate-600 focus:outline-none w-full"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery("")} className="p-0.5 hover:bg-slate-800 rounded-full text-slate-400">
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Global Search result flyout (Module 11) */}
            <AnimatePresence>
              {showSearchResults && searchQuery.trim().length > 0 && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute left-0 right-0 top-12 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl p-4 z-50 max-h-[300px] overflow-y-auto space-y-3"
                >
                  <div className="flex justify-between items-center pb-2 border-b border-slate-800 text-[10px] uppercase font-mono text-slate-500 font-bold">
                    <span>Search results</span>
                    <button onClick={() => setShowSearchResults(false)} className="hover:text-slate-300">Close</button>
                  </div>

                  {hasAnySearchResults ? (
                    <div className="space-y-3.5 text-xs">
                      {/* Task results */}
                      {searchResults.tasks.length > 0 && (
                        <div className="space-y-1.5">
                          <span className="text-[9px] uppercase font-mono font-bold text-indigo-400">Task Cards</span>
                          {searchResults.tasks.map(t => (
                            <div 
                              key={t.id} 
                              onClick={() => handleSelectSearchResult("tasks")}
                              className="bg-slate-950/60 p-2 rounded-lg hover:bg-slate-950 border border-slate-850 cursor-pointer flex justify-between items-center text-slate-300"
                            >
                              <span className="font-semibold">{t.title}</span>
                              <span className="text-[9px] bg-indigo-500/10 text-indigo-300 px-1.5 py-0.5 rounded font-mono">{t.status}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Project Workspace results */}
                      {searchResults.projects.length > 0 && (
                        <div className="space-y-1.5">
                          <span className="text-[9px] uppercase font-mono font-bold text-indigo-400">Project workspaces</span>
                          {searchResults.projects.map(p => (
                            <div 
                              key={p.id} 
                              onClick={() => handleSelectSearchResult("projects")}
                              className="bg-slate-950/60 p-2 rounded-lg hover:bg-slate-950 border border-slate-850 cursor-pointer flex justify-between items-center text-slate-300"
                            >
                              <span className="font-semibold">{p.name}</span>
                              <span className="text-[9px] font-mono text-slate-500">Workspace</span>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Document knowledge sources */}
                      {searchResults.documents.length > 0 && (
                        <div className="space-y-1.5">
                          <span className="text-[9px] uppercase font-mono font-bold text-indigo-400">Knowledge assets</span>
                          {searchResults.documents.map(d => (
                            <div 
                              key={d.id} 
                              onClick={() => handleSelectSearchResult("knowledge")}
                              className="bg-slate-950/60 p-2 rounded-lg hover:bg-slate-950 border border-slate-850 cursor-pointer flex justify-between items-center text-slate-300"
                            >
                              <span className="font-semibold">{d.title}</span>
                              <span className="text-[9px] uppercase font-mono text-slate-500">{d.type}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-slate-600 text-xs italic text-center py-4">No matching indices found in database.</p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex items-center gap-4">
            {/* API Status */}
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-[10px] font-mono text-indigo-400 font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Gemini 2.5 Flash Kernel Active</span>
            </div>

            {/* NOTIFICATION HUB DROPDOWN (Module 10: NOTIFICATION CENTER UI) */}
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-850 text-slate-400 hover:text-white transition relative"
                title="Notification relay feed"
              >
                <Bell className="w-4.5 h-4.5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-4 h-4 rounded-full bg-indigo-600 text-white font-mono font-bold text-[8px] flex items-center justify-center px-1 animate-bounce">
                    {unreadCount}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {showNotifications && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute right-0 top-12 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl p-4 w-80 z-50 space-y-3"
                  >
                    <div className="flex justify-between items-center pb-2 border-b border-slate-800 text-[10px] uppercase font-mono text-slate-500 font-bold">
                      <span>Notifications ({unreadCount})</span>
                      <button 
                        onClick={async () => {
                          await clearAllNotifications();
                          setShowNotifications(false);
                        }} 
                        className="hover:text-slate-300"
                      >
                        Clear All
                      </button>
                    </div>

                    <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                      {notifications.map(n => (
                        <div 
                          key={n.id}
                          onClick={async () => {
                            await markNotificationAsRead(n.id);
                          }}
                          className={`p-2.5 rounded-lg border text-xs cursor-pointer flex justify-between gap-2 items-start transition-all ${
                            n.read 
                              ? "bg-slate-950/20 border-slate-900 text-slate-500" 
                              : "bg-slate-950 border-slate-850 text-slate-200 font-medium"
                          }`}
                        >
                          <div>
                            <p className="line-clamp-2">{n.message}</p>
                            <span className="text-[9px] text-slate-600 font-mono block mt-1">{new Date(n.timestamp).toLocaleTimeString()}</span>
                          </div>
                          {!n.read && <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0 mt-1"></span>}
                        </div>
                      ))}
                      {notifications.length === 0 && (
                        <p className="text-slate-600 text-xs italic text-center py-6">No new system alerts.</p>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* TAB CORE VIEWPORT MODULES */}
        <section className="flex-1 p-6 overflow-y-auto space-y-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              {activeTab === "tasks" && <TaskBoard />}
              {activeTab === "planner" && <AiPlanner />}
              {activeTab === "calendar" && <SmartCalendar />}
              {activeTab === "analytics" && <AnalyticsDashboard />}
              {activeTab === "workflows" && <WorkflowBuilder />}
              {activeTab === "projects" && <ProjectManager />}
              {activeTab === "knowledge" && <KnowledgeBase />}
              {activeTab === "focus" && <FocusTimer />}
              {activeTab === "settings" && <ProfileSettings />}
              {activeTab === "agents" && <MultiAiAgents />}
              {activeTab === "collab" && <AgentCollaboration />}
              {activeTab === "slides" && <PresentationGenerator />}
              {activeTab === "reports" && <ReportGenerator />}
              {activeTab === "admin" && <EnterpriseAdminPanel />}
            </motion.div>
          </AnimatePresence>
        </section>
      </main>
    </div>
  );
}
