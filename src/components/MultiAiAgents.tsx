import React, { useState } from "react";
import { useWorkspace } from "../context/WorkspaceContext";
import { runAgentChat } from "../services/api";
import { 
  Sparkles, Send, Brain, Bot, HelpCircle, Eye, Trash2, 
  ToggleLeft, ToggleRight, Plus, Terminal, RefreshCw, CheckCircle2,
  Lock, Code, FileText, Briefcase, BarChart2, CheckSquare, Calendar, Mail
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { AiAgent } from "../types";

// Predefined multi AI agents as listed in the requirements
const PRESET_AGENTS: AiAgent[] = [
  {
    id: "research_agent",
    name: "Athena Research Agent",
    role: "research",
    avatar: "🔬",
    description: "Deep information gatherer and academic synthesizer.",
    capabilities: ["Web indexing summaries", "Comparative market research", "Literature synthesizers"],
    promptInstructions: "You are Athena, a rigorous market researcher. Synthesize factual reports with references, structured points, and explicit confidence ratios.",
    memory: ["Instructed to prefer primary sources", "Assigned domain is SaaS Workspace Automation"]
  },
  {
    id: "coding_agent",
    name: "DaVinci Coding Agent",
    role: "coding",
    avatar: "💻",
    description: "Full-stack code architect and clean-code auditor.",
    capabilities: ["React & TypeScript optimization", "Security audits", "Database migrations"],
    promptInstructions: "You are DaVinci, an elite software architect. Write production-ready, type-safe, modular code with comments and layout guides.",
    memory: ["Enforcing strict TypeScript type checking", "Default port bindings configured to 3000"]
  },
  {
    id: "writing_agent",
    name: "Scribe Writing Agent",
    role: "writing",
    avatar: "✍️",
    description: "Copywriter, blogger, and official document designer.",
    capabilities: ["SEO Optimization", "Whitepapers", "Professional executive summaries"],
    promptInstructions: "You are Scribe, an executive editor. Compose reports with an official tone, utilizing spacious negative space, and bold headings.",
    memory: ["Writing style defined as: professional, clear, and action-oriented"]
  },
  {
    id: "business_agent",
    name: "Apex Business Agent",
    role: "business",
    avatar: "📊",
    description: "SaaS financial planner and corporate pricing analyst.",
    capabilities: ["ROI calculations", "Pricing strategy tiers", "Value stream mappings"],
    promptInstructions: "You are Apex, a corporate strategist. Formulate financial recommendations focusing heavily on customer conversion metrics.",
    memory: ["Assumed operating budget is $150K initial sandbox seed"]
  },
  {
    id: "marketing_agent",
    name: "Vortex Marketing Agent",
    role: "marketing",
    avatar: "🎯",
    description: "Growth hacker, ad copywriting, and launch strategy designer.",
    capabilities: ["Social media briefs", "Landing page optimization", "Email funnel designs"],
    promptInstructions: "You are Vortex, a growth marketing lead. Output high-energy, high-converting hooks and structured launch roadmaps.",
    memory: ["Preferred social platforms: LinkedIn, Tech Twitter, Hacker News"]
  },
  {
    id: "productivity_agent",
    name: "Zenith Productivity Agent",
    role: "productivity",
    avatar: "⚡",
    description: "Sprint organizer, calendar optimization, and priority controller.",
    capabilities: ["Milestone division", "Task boards scheduling", "Time block recommendations"],
    promptInstructions: "You are Zenith, a productivity coach. Design optimized daily schedules, highlighting focal states and minimizing distraction.",
    memory: ["Target focus duration set to 25-minute Pomodoro intervals"]
  },
  {
    id: "learning_agent",
    name: "Socrates Learning Agent",
    role: "learning",
    avatar: "🎓",
    description: "Concept tutor, mental models analyzer, and curriculum designer.",
    capabilities: ["Technical breakdowns", "Interactive analogies", "Flashcard syllabus builder"],
    promptInstructions: "You are Socrates, a dedicated academic tutor. Break down complex programming or business frameworks into simple layout structures.",
    memory: ["Curriculum depth target: Expert-level professional training"]
  },
  {
    id: "data_analyst",
    name: "Sigma Data Analyst Agent",
    role: "data_analyst",
    avatar: "📈",
    description: "SQL generator, metrics visualizer, and telemetry reporter.",
    capabilities: ["Database schemas mapping", "KPI dashboards tracking", "Completion trend reports"],
    promptInstructions: "You are Sigma, a rigorous systems analyst. Output clear metrics, tabular trends, and performance coefficients.",
    memory: ["Default DB engine defined as Firebase Firestore"]
  },
  {
    id: "resume_agent",
    name: "Curriculum Resume Agent",
    role: "resume",
    avatar: "📄",
    description: "Resume optimizer, ATS scanner, and skill-gap compiler.",
    capabilities: ["ATS optimization", "Keyword matching", "Achievement re-framing"],
    promptInstructions: "You are Curriculum, a professional editor. Restructure portfolios into high-contrast visual sections emphasizing measurable KPI goals.",
    memory: ["Formatting standard: Modern minimal layout grid"]
  },
  {
    id: "career_coach",
    name: "Navigator Career Coach Agent",
    role: "career_coach",
    avatar: "🚀",
    description: "Interview preparer, salary negotiator, and role roadmap builder.",
    capabilities: ["Mock interview sessions", "Salary benchmarks analysis", "Career milestones planning"],
    promptInstructions: "You are Navigator, a high-level career coach. Provide empowering strategic interview advice and negotiate with confidence metrics.",
    memory: ["Target industry: High-growth AI Software Engineering"]
  }
];

export const MultiAiAgents: React.FC = () => {
  const { 
    chatMessages, addAgentMessage, 
    longTermMemories, addLongTermMemory, updateLongTermMemory, deleteLongTermMemory,
    addTask, addReportAsset, addNotification, addAuditLog
  } = useWorkspace();

  const [selectedAgent, setSelectedAgent] = useState<AiAgent>(PRESET_AGENTS[1]); // DaVinci default
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  // Long-Term Memory form states
  const [newMemKey, setNewMemKey] = useState("");
  const [newMemVal, setNewMemVal] = useState("");
  const [newMemCat, setNewMemCat] = useState<any>("preference");

  // Filter messages for current agent
  const currentChats = chatMessages.filter(m => m.agentId === selectedAgent.id);

  // LONG-TERM MEMORY CONTEXT COMPILER
  const activeMemoriesContext = longTermMemories
    .filter(m => !m.disabled)
    .map(m => `${m.key}: ${m.value}`)
    .join("; ");

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isTyping) return;

    const userMsg = inputText;
    setInputText("");
    setIsTyping(true);

    // 1. Add User Message
    await addAgentMessage({
      agentId: selectedAgent.id,
      sender: "user",
      text: userMsg
    });

    try {
      // 2. Query Gemini agent-chat endpoint
      const reply = await runAgentChat(
        selectedAgent.name,
        selectedAgent.promptInstructions,
        userMsg,
        activeMemoriesContext,
        currentChats
      );

      // 3. Add Agent Reply
      await addAgentMessage({
        agentId: selectedAgent.id,
        sender: "agent",
        text: reply
      });

      await addAuditLog(`Consulted specialized AI Agent: ${selectedAgent.name}`, "success");
    } catch (err: any) {
      console.error(err);
      await addAgentMessage({
        agentId: selectedAgent.id,
        sender: "agent",
        text: "Error establishing secure connection to specialized agent core server. Please verify your internet connection state."
      });
    } finally {
      setIsTyping(false);
    }
  };

  const handleAddMemory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemKey.trim() || !newMemVal.trim()) return;

    await addLongTermMemory({
      key: newMemKey,
      value: newMemVal,
      category: newMemCat,
      disabled: false
    });

    setNewMemKey("");
    setNewMemVal("");
    await addAuditLog(`Logged long-term memory key: ${newMemKey}`, "success");
  };

  // MODULE 6: Simulated Tool Calling handlers executed in the OS environment
  const handleInvokeTool = async (toolType: string) => {
    try {
      if (toolType === "create_task") {
        await addTask({
          title: `AI Action Item: ${selectedAgent.name} Assignment`,
          description: `Automatically created task derived from chat session with ${selectedAgent.name}.`,
          priority: "medium",
          status: "todo",
          dueDate: new Date(Date.now() + 86400000 * 3).toISOString().split("T")[0],
          reminder: true,
          recurring: "none",
          subtasks: [],
          tags: ["AI-Action", selectedAgent.role]
        });
        addNotification(`Tool Executed: Created workspace task.`, "ai");
        await addAuditLog(`Invoked workspace tool: Create Task`, "success");
      } else if (toolType === "save_doc") {
        await addReportAsset(
          `Official Brief - ${selectedAgent.name}`,
          "research",
          `# ${selectedAgent.name} Briefing Document\n\nCompiled on: ${new Date().toLocaleDateString()}\n\nHere are the strategic takeaways and cognitive planning definitions generated from our active chat session.`
        );
        addNotification(`Tool Executed: Document generated and cataloged.`, "ai");
        await addAuditLog(`Invoked workspace tool: Save Document`, "success");
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner introducing OS Agent Environment */}
      <div className="bg-gradient-to-r from-slate-900 to-indigo-950/40 border border-slate-800 p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded-full border border-indigo-500/20">
            Module 1 & 3: Cognitive Kernel
          </span>
          <h2 className="text-xl font-extrabold text-slate-100 mt-2">Specialized AI Agents & Persistent Memory</h2>
          <p className="text-slate-400 text-xs mt-1">
            Toggle between highly dedicated expert entities. Your conversational outcomes are contextualized by the central long-term memory indexes.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        {/* Leftmost Sidebar: Agent Directory Selection */}
        <div className="bg-slate-900/40 border border-slate-800 p-4 rounded-2xl space-y-4 max-h-[600px] overflow-y-auto no-scrollbar">
          <h4 className="text-[10px] font-bold uppercase text-slate-500 tracking-wider font-mono">Specialized Agents</h4>
          <div className="space-y-1.5">
            {PRESET_AGENTS.map(agent => (
              <button
                key={agent.id}
                onClick={() => setSelectedAgent(agent)}
                className={`w-full flex items-center gap-3 p-3 rounded-xl text-left border transition-all ${
                  selectedAgent.id === agent.id
                    ? "bg-indigo-600/10 border-indigo-500 text-indigo-300"
                    : "bg-slate-950/20 border-transparent hover:bg-slate-900/50 text-slate-400"
                }`}
              >
                <span className="text-xl">{agent.avatar}</span>
                <div className="overflow-hidden">
                  <span className="font-bold text-xs block text-slate-200">{agent.name}</span>
                  <span className="text-[9px] text-slate-500 block truncate">{agent.description}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Center Canvas: Interactive Chat Terminal */}
        <div className="xl:col-span-2 bg-slate-900/40 border border-slate-800 rounded-2xl p-5 flex flex-col h-[600px] backdrop-blur-md">
          {/* Agent Header */}
          <div className="border-b border-slate-800 pb-3 mb-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-2xl">{selectedAgent.avatar}</span>
              <div>
                <h3 className="font-bold text-slate-100 text-sm">{selectedAgent.name}</h3>
                <p className="text-[10px] text-slate-500 font-mono">ROLE: {selectedAgent.role.toUpperCase()} • ACTIVE</p>
              </div>
            </div>

            {/* Simulated Tool calling bar */}
            <div className="flex gap-1.5">
              <button 
                onClick={() => handleInvokeTool("create_task")}
                className="p-1.5 bg-slate-950 border border-slate-800 text-slate-400 hover:text-indigo-400 hover:border-indigo-500/30 rounded-lg text-[10px] font-mono font-bold flex items-center gap-1 transition"
                title="Trigger agent to create a workspace task"
              >
                <CheckSquare className="h-3 w-3" />
                <span>Task Tool</span>
              </button>
              <button 
                onClick={() => handleInvokeTool("save_doc")}
                className="p-1.5 bg-slate-950 border border-slate-800 text-slate-400 hover:text-indigo-400 hover:border-indigo-500/30 rounded-lg text-[10px] font-mono font-bold flex items-center gap-1 transition"
                title="Trigger agent to save a summary document"
              >
                <FileText className="h-3 w-3" />
                <span>Document Tool</span>
              </button>
            </div>
          </div>

          {/* Capabilities pills */}
          <div className="flex gap-1.5 flex-wrap mb-4">
            {selectedAgent.capabilities.map(cap => (
              <span key={cap} className="text-[9px] bg-indigo-500/5 border border-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded font-mono">
                {cap}
              </span>
            ))}
          </div>

          {/* Messages Viewport */}
          <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-1.5 no-scrollbar">
            {currentChats.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[85%] rounded-xl p-3.5 text-xs ${
                  msg.sender === "user"
                    ? "bg-indigo-600/90 text-white font-medium"
                    : "bg-slate-950/80 border border-slate-800/80 text-slate-300 font-medium leading-relaxed"
                }`}>
                  {msg.sender === "agent" && (
                    <span className="text-[8px] uppercase tracking-wider font-mono font-bold text-indigo-400 block mb-1">
                      {selectedAgent.name}
                    </span>
                  )}
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-slate-950/80 border border-slate-800 p-3.5 rounded-xl text-xs text-slate-500 flex items-center gap-2">
                  <RefreshCw className="h-3 w-3 animate-spin text-indigo-400" />
                  <span className="font-mono">Compiling response leveraging memory weights...</span>
                </div>
              </div>
            )}
          </div>

          {/* Chat Form Input */}
          <form onSubmit={handleSendMessage} className="flex gap-2 bg-slate-950 p-1.5 border border-slate-800 rounded-xl">
            <input
              type="text"
              value={inputText}
              disabled={isTyping}
              onChange={e => setInputText(e.target.value)}
              placeholder={`Instruct ${selectedAgent.name}...`}
              className="bg-transparent border-none text-xs text-slate-200 focus:outline-none flex-1 px-3"
            />
            <button
              type="submit"
              disabled={!inputText.trim() || isTyping}
              className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-900 disabled:text-slate-700 text-white p-2 rounded-lg transition"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>

        {/* Right Panel: Long Term Memory Directory Console */}
        <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl h-[600px] flex flex-col justify-between backdrop-blur-md">
          <div className="space-y-4 overflow-y-auto no-scrollbar flex-1 mb-4">
            <div className="flex items-center gap-1.5 text-emerald-400 text-[10px] font-mono font-bold uppercase">
              <Brain className="h-4 w-4" /> LONG-TERM RECALL MEMORY
            </div>
            
            <p className="text-[10px] text-slate-500 leading-normal">
              These structured memories represent stable user goals, preferences, style directives, and FAQ patterns referenced by Gemini for every response.
            </p>

            <div className="space-y-2">
              {longTermMemories.map(mem => (
                <div key={mem.id} className={`p-3 rounded-xl border ${mem.disabled ? "bg-slate-950/20 border-slate-900 text-slate-600" : "bg-slate-950/50 border-slate-850 text-slate-300"} relative group`}>
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] font-mono uppercase bg-slate-900 px-1.5 py-0.5 rounded font-bold text-slate-500">
                      {mem.category}
                    </span>
                    <div className="flex items-center gap-1">
                      <button 
                        onClick={() => updateLongTermMemory(mem.id, { disabled: !mem.disabled })}
                        className="text-slate-500 hover:text-slate-300 p-0.5"
                        title={mem.disabled ? "Enable memory" : "Disable memory"}
                      >
                        {mem.disabled ? <ToggleLeft className="h-4 w-4" /> : <ToggleRight className="h-4 w-4 text-emerald-500" />}
                      </button>
                      <button 
                        onClick={() => deleteLongTermMemory(mem.id)}
                        className="text-slate-500 hover:text-red-400 p-0.5"
                        title="Erase memory key"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <h5 className="font-bold text-xs mt-1.5 text-slate-200">{mem.key}</h5>
                  <p className="text-[10px] text-slate-400 mt-0.5 leading-relaxed">{mem.value}</p>
                </div>
              ))}
              {longTermMemories.length === 0 && (
                <p className="text-slate-600 text-[11px] italic text-center py-6">Memory index empty.</p>
              )}
            </div>
          </div>

          {/* Add Memory Key Form */}
          <form onSubmit={handleAddMemory} className="border-t border-slate-800 pt-3 space-y-2">
            <h5 className="text-[10px] font-mono font-bold text-slate-500 uppercase">Write recall parameter</h5>
            <input
              type="text"
              value={newMemKey}
              onChange={e => setNewMemKey(e.target.value)}
              placeholder="Memory Label (e.g., Tone preference)"
              className="w-full bg-slate-950 border border-slate-850 rounded-lg p-2 text-[11px] text-slate-300 focus:outline-none focus:border-indigo-500"
            />
            <input
              type="text"
              value={newMemVal}
              onChange={e => setNewMemVal(e.target.value)}
              placeholder="Value details (e.g., Avoid emojis, keep concise)"
              className="w-full bg-slate-950 border border-slate-850 rounded-lg p-2 text-[11px] text-slate-300 focus:outline-none focus:border-indigo-500"
            />
            <div className="flex gap-2">
              <select
                value={newMemCat}
                onChange={e => setNewMemCat(e.target.value as any)}
                className="bg-slate-950 border border-slate-850 rounded-lg p-1.5 text-[11px] text-slate-400 focus:outline-none flex-1"
              >
                <option value="preference">Preference</option>
                <option value="writing_style">Writing Style</option>
                <option value="goal">Goal</option>
                <option value="project_context">Project Domain</option>
                <option value="faq">FAQ Pattern</option>
              </select>
              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-500 p-1.5 rounded-lg text-white font-mono font-bold text-[11px] px-3 flex items-center gap-1 transition"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Save</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
