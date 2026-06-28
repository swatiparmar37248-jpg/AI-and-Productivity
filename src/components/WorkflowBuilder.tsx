import React, { useState } from "react";
import { useWorkspace } from "../context/WorkspaceContext";
import { AutomationWorkflow } from "../types";
import { 
  Cpu, Plus, Zap, ArrowRight, Play, ToggleLeft, ToggleRight, 
  Trash2, Sliders, CheckCircle2, ShieldAlert, Sparkles 
} from "lucide-react";
import { motion } from "motion/react";

export const WorkflowBuilder: React.FC = () => {
  const { workflows, addWorkflow, updateWorkflow, deleteWorkflow, triggerAutomation } = useWorkspace();
  const [showAddForm, setShowAddForm] = useState(false);
  const [workflowName, setWorkflowName] = useState("");
  
  const [triggerType, setTriggerType] = useState<AutomationWorkflow["triggerType"]>("file_uploaded");
  const [triggerDetail, setTriggerDetail] = useState("");
  
  const [actionType, setActionType] = useState<AutomationWorkflow["actionType"]>("summarize_doc");
  const [actionDetail, setActionDetail] = useState("");

  const handleCreateWorkflow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!workflowName.trim()) return;

    // Set fallback descriptive details based on selections
    const tDetail = triggerDetail || (
      triggerType === "file_uploaded" ? "A document is uploaded to Knowledge Base" :
      triggerType === "project_created" ? "A new project is initialized" :
      triggerType === "email_received" ? "An email is forwarded to flow@mind.ai" :
      "A meeting audio script is uploaded"
    );

    const aDetail = actionDetail || (
      actionType === "summarize_doc" ? "Generate executive summaries via Gemini" :
      actionType === "create_tasks" ? "Create pre-populated Sprint tasks list" :
      actionType === "generate_reply" ? "Prepare draft automated reply" :
      "Extract Actionable tasks as bulleted list"
    );

    await addWorkflow({
      name: workflowName,
      triggerType,
      triggerDetail: tDetail,
      actionType,
      actionDetail: aDetail,
      active: true
    });

    setWorkflowName("");
    setTriggerDetail("");
    setActionDetail("");
    setShowAddForm(false);
  };

  const handleToggleActive = async (id: string, current: boolean) => {
    await updateWorkflow(id, { active: !current });
  };

  const handleTestRun = async (wf: AutomationWorkflow) => {
    // Fire off a mock test run notification and trigger
    await triggerAutomation(wf.triggerType, {
      id: "mock_test_run",
      title: "Sample Document (Automation Test)",
      contentRaw: "This sample text is generated as a test execution of FlowMind AI automation builder pipelines. It contains structural definitions for deployment sprints.",
      name: "Sample Project"
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Visual Workflow Canvas / Configuration panel */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl backdrop-blur-md space-y-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Cpu className="h-5 w-5 text-indigo-400" />
              <h3 className="font-bold text-slate-100 text-sm">Active Automations</h3>
            </div>
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              id="btn_new_workflow"
              className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs px-3.5 py-1.5 rounded-lg transition-all"
            >
              <Plus className="h-4 w-4" /> Create Pipeline
            </button>
          </div>

          <div className="space-y-4">
            {workflows.map((wf) => (
              <div 
                key={wf.id}
                className={`bg-slate-950/60 border rounded-xl p-5 relative overflow-hidden transition-all ${
                  wf.active ? "border-indigo-600/30" : "border-slate-850"
                }`}
              >
                {/* Connector Accent line inside active item */}
                {wf.active && <div className="absolute left-0 top-0 bottom-0 w-1 bg-indigo-500" />}

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                  <div>
                    <h4 className="font-bold text-slate-100 text-sm">{wf.name}</h4>
                    <span className="text-[10px] bg-slate-900 border border-slate-800 px-2 py-0.5 rounded text-indigo-400 font-mono inline-block mt-1">
                      Status: {wf.active ? "Active" : "Paused"}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Active toggle */}
                    <button 
                      onClick={() => handleToggleActive(wf.id, wf.active)}
                      className="p-1 text-slate-400 hover:text-indigo-400 transition-colors"
                      title={wf.active ? "Deactivate" : "Activate"}
                    >
                      {wf.active ? (
                        <ToggleRight className="h-7 w-7 text-indigo-400" />
                      ) : (
                        <ToggleLeft className="h-7 w-7 text-slate-500" />
                      )}
                    </button>

                    {/* Test run trigger */}
                    <button 
                      onClick={() => handleTestRun(wf)}
                      className="p-1.5 hover:bg-slate-900 border border-slate-800 rounded text-slate-400 hover:text-emerald-400 transition-all text-xs flex items-center gap-1"
                      title="Test Pipeline"
                    >
                      <Play className="h-3 w-3" /> Test
                    </button>

                    {/* Delete button */}
                    <button 
                      onClick={() => deleteWorkflow(wf.id)}
                      className="p-1.5 hover:bg-slate-900 border border-slate-800 rounded text-slate-400 hover:text-red-400 transition-all"
                      title="Delete pipeline"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Pipeline visual diagram */}
                <div className="flex flex-col sm:flex-row items-center gap-3 bg-slate-950 border border-slate-900 p-3 rounded-lg text-xs">
                  {/* Trigger node */}
                  <div className="flex-1 bg-slate-900/50 p-2.5 rounded border border-slate-850 w-full">
                    <span className="text-[9px] uppercase font-mono text-amber-400 font-bold block mb-1">Trigger Event</span>
                    <div className="font-semibold text-slate-200 truncate">{wf.triggerDetail}</div>
                  </div>

                  {/* Flow Arrow */}
                  <div className="text-indigo-500 shrink-0 transform rotate-90 sm:rotate-0">
                    <ArrowRight className="h-4 w-4" />
                  </div>

                  {/* Action node */}
                  <div className="flex-1 bg-indigo-600/5 p-2.5 rounded border border-indigo-600/20 w-full">
                    <span className="text-[9px] uppercase font-mono text-indigo-400 font-bold block mb-1">AI Action Engine</span>
                    <div className="font-semibold text-slate-200 truncate">{wf.actionDetail}</div>
                  </div>
                </div>
              </div>
            ))}
            {workflows.length === 0 && (
              <p className="text-slate-600 text-xs italic text-center py-8">No custom pipelines generated yet.</p>
            )}
          </div>
        </div>
      </div>

      {/* Right side: Pipeline Form or automation ideas helper */}
      <div className="space-y-6">
        {showAddForm ? (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl backdrop-blur-md space-y-4"
          >
            <h3 className="font-bold text-slate-100 text-sm">Create New Pipeline</h3>
            <form onSubmit={handleCreateWorkflow} className="space-y-4 text-xs text-slate-300">
              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Pipeline Name</label>
                <input 
                  type="text"
                  required
                  value={workflowName}
                  onChange={e => setWorkflowName(e.target.value)}
                  placeholder="e.g. Code Review Summaries"
                  className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-lg text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Trigger setting */}
              <div className="space-y-1">
                <label className="text-slate-400 font-medium">WHEN trigger event occurs</label>
                <select 
                  value={triggerType}
                  onChange={e => setTriggerType(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-lg text-slate-300 focus:outline-none"
                >
                  <option value="file_uploaded">File uploaded (.pdf / .txt)</option>
                  <option value="project_created">Project created</option>
                  <option value="email_received">Email received</option>
                  <option value="meeting_transcript">Meeting transcript uploaded</option>
                </select>
              </div>

              {/* Action setting */}
              <div className="space-y-1">
                <label className="text-slate-400 font-medium">THEN automatically run AI action</label>
                <select 
                  value={actionType}
                  onChange={e => setActionType(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-lg text-slate-300 focus:outline-none"
                >
                  <option value="summarize_doc">Summarize Automatically via Gemini</option>
                  <option value="create_tasks">Generate Sprint Tasks List</option>
                  <option value="generate_reply">Draft Automated Reply Message</option>
                  <option value="generate_notes">Extract Meeting Action Items</option>
                </select>
              </div>

              <div className="flex gap-2 pt-2">
                <button 
                  type="button" 
                  onClick={() => setShowAddForm(false)}
                  className="flex-1 bg-slate-950 hover:bg-slate-900 border border-slate-850 px-3 py-2 rounded-lg"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-2 rounded-lg"
                >
                  Save Pipeline
                </button>
              </div>
            </form>
          </motion.div>
        ) : (
          <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl backdrop-blur-md space-y-4">
            <div className="flex items-center gap-1.5 text-indigo-400 font-bold text-xs font-mono">
              <Sparkles className="h-4 w-4" /> AI INTEGRATED COGNITIVE WORKFLOWS
            </div>
            <p className="text-slate-400 text-xs leading-relaxed">
              FlowMind's automated workflow pipelines run in sandboxed server tasks, triggering deep AI summarization or task lists instantly when a file is cataloged.
            </p>

            <div className="space-y-3 pt-2 text-xs">
              <div className="bg-slate-950/50 p-3 rounded-lg border border-slate-850 flex gap-2.5 items-start">
                <div className="p-1.5 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-md shrink-0">
                  <Zap className="h-3.5 w-3.5" />
                </div>
                <div>
                  <span className="font-semibold text-slate-300 block mb-0.5">Template: PDF Summary Pipeline</span>
                  <p className="text-slate-500 text-[10px] leading-normal">
                    Fires as soon as PDFs hit your knowledge directory, creating custom bullet summaries.
                  </p>
                </div>
              </div>

              <div className="bg-slate-950/50 p-3 rounded-lg border border-slate-850 flex gap-2.5 items-start">
                <div className="p-1.5 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-md shrink-0">
                  <Zap className="h-3.5 w-3.5" />
                </div>
                <div>
                  <span className="font-semibold text-slate-300 block mb-0.5">Template: Auto-Tasks Sprint Generator</span>
                  <p className="text-slate-500 text-[10px] leading-normal">
                    Fires when initializing clean workspaces, planning structural task cards automatically.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
