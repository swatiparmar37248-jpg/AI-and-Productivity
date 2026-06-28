import React, { useState } from "react";
import { useWorkspace } from "../context/WorkspaceContext";
import { Sparkles, Calendar, Award, AlertTriangle, Link, Layers, ArrowRight, Loader2, Check } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export const AiPlanner: React.FC = () => {
  const { goals, addGoalPlan, deleteGoalPlan, addTask } = useWorkspace();
  const [goalInput, setGoalInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [activePlanId, setActivePlanId] = useState<string | null>(null);
  const [addedTasksMap, setAddedTasksMap] = useState<Record<string, boolean>>({});

  const handleSubmitGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalInput.trim()) return;

    setLoading(true);
    try {
      await addGoalPlan(goalInput);
      setGoalInput("");
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleImportToTasks = async (planId: string) => {
    const plan = goals.find(g => g.id === planId);
    if (!plan) return;

    // Convert daily steps and milestones to workspace tasks
    const tasksToCreate = [
      ...plan.dailyPlan.map(title => ({ title, description: `Part of AI Plan for: ${plan.goal}`, priority: "high" as const })),
      ...plan.milestones.map(title => ({ title, description: `Milestone of AI Plan: ${plan.goal}`, priority: "urgent" as const }))
    ];

    for (const t of tasksToCreate) {
      await addTask({
        title: t.title,
        description: t.description,
        priority: t.priority,
        status: "todo",
        dueDate: new Date(Date.now() + 86400000 * 5).toISOString().split("T")[0],
        reminder: true,
        recurring: "none",
        subtasks: [],
        tags: ["AI Plan", plan.goal.substring(0, 10)]
      });
    }

    setAddedTasksMap(prev => ({ ...prev, [planId]: true }));
  };

  const activePlan = goals.find(g => g.id === activePlanId) || goals[0];

  // Set default active plan when goals arrive
  React.useEffect(() => {
    if (goals.length > 0 && !activePlanId) {
      setActivePlanId(goals[0].id);
    }
  }, [goals, activePlanId]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Left panel: goal input & goals list */}
      <div className="space-y-6">
        <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl backdrop-blur-md space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-indigo-400" />
            <h3 className="font-bold text-slate-100 text-sm">Create AI Execution Blueprint</h3>
          </div>
          <p className="text-slate-400 text-xs leading-relaxed">
            Enter a personal or professional goal. Google Gemini will engineer a structured timeline containing custom resource link structures, checklists, and risk metrics.
          </p>

          <form onSubmit={handleSubmitGoal} className="space-y-3">
            <input 
              type="text"
              required
              value={goalInput}
              disabled={loading}
              onChange={e => setGoalInput(e.target.value)}
              placeholder="e.g. Launch React SaaS Startup"
              className="w-full bg-slate-950 border border-slate-800 p-3 rounded-lg text-xs text-slate-100 placeholder-slate-650 focus:border-indigo-500 focus:outline-none"
            />
            <button 
              type="submit"
              disabled={loading || !goalInput.trim()}
              className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-600 text-white font-medium text-xs py-2.5 rounded-lg transition-all flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-indigo-300" />
                  Engineering Plan...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" /> Generate Blueprint
                </>
              )}
            </button>
          </form>
        </div>

        {/* Existing plans side directory */}
        <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl backdrop-blur-md space-y-4">
          <h4 className="text-xs font-semibold uppercase text-slate-500 tracking-wider font-mono">My Goal Blueprints</h4>
          {goals.length === 0 ? (
            <p className="text-slate-600 text-xs italic text-center py-6">No blueprinted goals yet. Generate one above!</p>
          ) : (
            <div className="space-y-2">
              {goals.map(g => (
                <div 
                  key={g.id}
                  onClick={() => setActivePlanId(g.id)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer text-left flex justify-between items-center ${
                    activePlan?.id === g.id 
                      ? "bg-indigo-600/10 border-indigo-600 text-indigo-300 shadow-md shadow-indigo-500/5" 
                      : "bg-slate-950/40 border-slate-850 hover:border-slate-800 text-slate-400"
                  }`}
                >
                  <div className="max-w-[180px]">
                    <h5 className={`font-semibold text-xs leading-snug line-clamp-1 ${activePlan?.id === g.id ? "text-slate-100" : "text-slate-300"}`}>
                      {g.goal}
                    </h5>
                    <span className="text-[10px] font-mono text-slate-500 block mt-1">{g.estTime} • {g.difficulty}</span>
                  </div>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteGoalPlan(g.id);
                      if (activePlanId === g.id) setActivePlanId(null);
                    }}
                    className="p-1.5 bg-slate-950/40 hover:bg-slate-900 border border-slate-800 text-slate-500 hover:text-red-400 rounded-md transition-all text-[10px]"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right panel: Active Goal Blueprint Showcase */}
      <div className="lg:col-span-2">
        <AnimatePresence mode="wait">
          {activePlan ? (
            <motion.div
              key={activePlan.id}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl backdrop-blur-md space-y-6"
            >
              {/* Title Header */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                <div>
                  <div className="flex items-center gap-1 text-indigo-400 text-xs font-mono font-bold mb-1">
                    <Sparkles className="h-3.5 w-3.5" /> AI PRODUCTIVITY GENERATOR
                  </div>
                  <h3 className="text-xl font-bold text-slate-100 tracking-tight">{activePlan.goal}</h3>
                </div>

                <button
                  onClick={() => handleImportToTasks(activePlan.id)}
                  disabled={addedTasksMap[activePlan.id]}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-lg font-semibold text-xs transition-all shadow-lg ${
                    addedTasksMap[activePlan.id]
                      ? "bg-emerald-600/10 border border-emerald-600/35 text-emerald-400"
                      : "bg-indigo-600 hover:bg-indigo-500 text-white hover:shadow-indigo-500/20"
                  }`}
                >
                  {addedTasksMap[activePlan.id] ? (
                    <>
                      <Check className="h-4 w-4" /> Added to Board
                    </>
                  ) : (
                    <>
                      <Layers className="h-4 w-4" /> Import as Real Tasks
                    </>
                  )}
                </button>
              </div>

              {/* Status Stats Widgets */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-850 flex items-center gap-3">
                  <div className="p-2 bg-indigo-600/10 rounded-lg text-indigo-400 border border-indigo-600/20">
                    <Calendar className="h-4 w-4" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-mono text-slate-500 block">Duration</span>
                    <span className="text-xs font-semibold text-slate-200">{activePlan.estTime}</span>
                  </div>
                </div>

                <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-850 flex items-center gap-3">
                  <div className="p-2 bg-amber-600/10 rounded-lg text-amber-400 border border-amber-600/20">
                    <Award className="h-4 w-4" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-mono text-slate-500 block">Difficulty</span>
                    <span className="text-xs font-semibold text-slate-200">{activePlan.difficulty}</span>
                  </div>
                </div>

                <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-850 flex items-center gap-3">
                  <div className="p-2 bg-rose-600/10 rounded-lg text-rose-400 border border-rose-600/20">
                    <AlertTriangle className="h-4 w-4" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-mono text-slate-500 block">Risk Metric</span>
                    <span className="text-xs font-semibold text-slate-200">Mitigated</span>
                  </div>
                </div>
              </div>

              {/* Plans breakdown */}
              <div className="space-y-5">
                <h4 className="text-xs font-semibold uppercase text-indigo-400 tracking-wider font-mono border-b border-slate-800 pb-1.5">
                  Execution Blueprint Schedule
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  {/* Daily plan */}
                  <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-850 space-y-3">
                    <h5 className="font-bold text-slate-200 flex items-center gap-1 text-sm">
                      <span className="h-2 w-2 rounded-full bg-blue-500" /> Daily Actions
                    </h5>
                    <ul className="space-y-2 text-slate-400 font-medium pl-1.5">
                      {activePlan.dailyPlan.map((step, index) => (
                        <li key={index} className="flex gap-2 items-start leading-relaxed">
                          <span className="text-indigo-400 font-mono text-[10px] mt-0.5">{index+1}.</span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Weekly plan */}
                  <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-850 space-y-3">
                    <h5 className="font-bold text-slate-200 flex items-center gap-1 text-sm">
                      <span className="h-2 w-2 rounded-full bg-amber-500" /> Weekly Objectives
                    </h5>
                    <ul className="space-y-2 text-slate-400 font-medium pl-1.5">
                      {activePlan.weeklyPlan.map((step, index) => (
                        <li key={index} className="flex gap-2 items-start leading-relaxed">
                          <span className="text-amber-400 font-mono text-[10px] mt-0.5">{index+1}.</span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Monthly plan */}
                  <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-850 space-y-3">
                    <h5 className="font-bold text-slate-200 flex items-center gap-1 text-sm">
                      <span className="h-2 w-2 rounded-full bg-emerald-500" /> Monthly Milestones
                    </h5>
                    <ul className="space-y-2 text-slate-400 font-medium pl-1.5">
                      {activePlan.monthlyPlan.map((step, index) => (
                        <li key={index} className="flex gap-2 items-start leading-relaxed">
                          <span className="text-emerald-400 font-mono text-[10px] mt-0.5">{index+1}.</span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Risks & Resource lists */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs border-t border-slate-800 pt-6">
                <div className="space-y-2.5">
                  <h4 className="text-xs font-semibold uppercase text-slate-500 tracking-wider font-mono flex items-center gap-1">
                    <Link className="h-3.5 w-3.5" /> High-Yield Resources
                  </h4>
                  <div className="space-y-2">
                    {activePlan.resources.map((res, index) => (
                      <div key={index} className="flex items-center gap-2 bg-slate-950/50 p-2.5 border border-slate-850 rounded-lg text-slate-300">
                        <ArrowRight className="h-3 w-3 text-indigo-400 shrink-0" />
                        <span className="line-clamp-1">{res}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-2.5">
                  <h4 className="text-xs font-semibold uppercase text-slate-500 tracking-wider font-mono flex items-center gap-1">
                    <AlertTriangle className="h-3.5 w-3.5" /> Risk Analysis & Mitigations
                  </h4>
                  <div className="bg-slate-950/50 p-4 border border-slate-850 rounded-lg text-slate-300 leading-relaxed font-medium">
                    {activePlan.riskAnalysis}
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="bg-slate-900/40 border border-slate-800 p-12 rounded-2xl backdrop-blur-md flex flex-col items-center justify-center text-center space-y-3">
              <Sparkles className="h-10 w-10 text-indigo-500 animate-pulse" />
              <h3 className="font-bold text-slate-200 text-sm">No Active Blueprint</h3>
              <p className="text-slate-500 text-xs max-w-sm">
                Write down any project goal inside the left engineering panel, and our cognitive generator will plan out your perfect schedule automatically.
              </p>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
