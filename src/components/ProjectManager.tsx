import React, { useState } from "react";
import { useWorkspace } from "../context/WorkspaceContext";
import { Project, ProjectMember, ProjectMilestone } from "../types";
import { 
  FolderGit2, Plus, Calendar, Users, Target, FileText, 
  Trash2, UserPlus, Layers, ShieldCheck, CheckCircle2, X 
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export const ProjectManager: React.FC = () => {
  const { projects, addProject, updateProject, deleteProject, tasks } = useWorkspace();
  const [showAddProject, setShowAddProject] = useState(false);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);

  // New Project Form State
  const [projName, setProjName] = useState("");
  const [projDesc, setProjDesc] = useState("");
  const [projDeadline, setProjDeadline] = useState("");
  const [projNotes, setProjNotes] = useState("");
  const [projMilestonesInput, setProjMilestonesInput] = useState("");

  // Member Form State inside active project
  const [newMemberEmail, setNewMemberEmail] = useState("");
  const [newMemberRole, setNewMemberRole] = useState<ProjectMember["role"]>("member");

  // Milestone Form State inside active project
  const [newMilestoneTitle, setNewMilestoneTitle] = useState("");
  const [newMilestoneDue, setNewMilestoneDue] = useState("");

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projName.trim()) return;

    const parsedMilestones: ProjectMilestone[] = projMilestonesInput
      .split(",")
      .map(m => m.trim())
      .filter(m => m.length > 0)
      .map((title, idx) => ({
        id: `milestone_${idx}_${Date.now()}`,
        title,
        dueDate: projDeadline || new Date().toISOString().split("T")[0],
        completed: false
      }));

    await addProject({
      name: projName,
      description: projDesc,
      deadline: projDeadline || new Date(Date.now() + 86400000 * 30).toISOString().split("T")[0],
      members: [
        { email: "swatiparmar37248@gmail.com", role: "owner" }
      ],
      milestones: parsedMilestones,
      notes: projNotes
    });

    // Reset Form
    setProjName("");
    setProjDesc("");
    setProjDeadline("");
    setProjNotes("");
    setProjMilestonesInput("");
    setShowAddProject(false);
  };

  const handleAddMember = async () => {
    if (!activeProject || !newMemberEmail.trim()) return;
    
    // Check if already in list
    if (activeProject.members.some(m => m.email === newMemberEmail.trim())) return;

    const newM: ProjectMember = {
      email: newMemberEmail.trim(),
      role: newMemberRole
    };

    const updatedMembers = [...activeProject.members, newM];
    await updateProject(activeProject.id, { members: updatedMembers });
    setNewMemberEmail("");
  };

  const handleAddMilestone = async () => {
    if (!activeProject || !newMilestoneTitle.trim()) return;

    const newM: ProjectMilestone = {
      id: "milestone_" + Date.now(),
      title: newMilestoneTitle.trim(),
      dueDate: newMilestoneDue || activeProject.deadline,
      completed: false
    };

    const updatedMilestones = [...activeProject.milestones, newM];
    await updateProject(activeProject.id, { milestones: updatedMilestones });
    setNewMilestoneTitle("");
    setNewMilestoneDue("");
  };

  const handleToggleMilestone = async (milestoneId: string) => {
    if (!activeProject) return;

    const updatedMilestones = activeProject.milestones.map(m => 
      m.id === milestoneId ? { ...m, completed: !m.completed } : m
    );

    await updateProject(activeProject.id, { milestones: updatedMilestones });
  };

  const activeProject = projects.find(p => p.id === activeProjectId) || projects[0];

  // Sync default active project
  React.useEffect(() => {
    if (projects.length > 0 && !activeProjectId) {
      setActiveProjectId(projects[0].id);
    }
  }, [projects, activeProjectId]);

  // Dynamically calculate project task completions
  const projectTasks = tasks.filter(t => t.projectId === activeProject?.id);
  const completedProjectTasks = projectTasks.filter(t => t.status === "completed");
  const computedProgress = projectTasks.length > 0 
    ? Math.round((completedProjectTasks.length / projectTasks.length) * 100)
    : activeProject?.progress || 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Left Column: Projects Directory List */}
      <div className="space-y-6">
        <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl backdrop-blur-md space-y-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <FolderGit2 className="h-5 w-5 text-indigo-400" />
              <h3 className="font-bold text-slate-100 text-sm">FlowMind Projects</h3>
            </div>
            <button
              onClick={() => setShowAddProject(true)}
              className="p-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-3">
            {projects.map(p => {
              const pTasks = tasks.filter(t => t.projectId === p.id);
              const compTasks = pTasks.filter(t => t.status === "completed");
              const prog = pTasks.length > 0 ? Math.round((compTasks.length / pTasks.length) * 100) : p.progress;

              return (
                <div 
                  key={p.id}
                  onClick={() => setActiveProjectId(p.id)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between text-left ${
                    activeProject?.id === p.id 
                      ? "bg-indigo-600/10 border-indigo-600 shadow-lg shadow-indigo-500/5" 
                      : "bg-slate-950/40 border-slate-850 hover:border-slate-800"
                  }`}
                >
                  <div className="flex justify-between items-start gap-2 mb-2">
                    <h4 className="font-bold text-slate-100 text-sm">{p.name}</h4>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteProject(p.id);
                        if (activeProjectId === p.id) setActiveProjectId(null);
                      }}
                      className="p-1 hover:bg-slate-850 text-slate-500 hover:text-red-400 rounded-md transition-colors"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                  <p className="text-slate-400 text-xs line-clamp-2 leading-relaxed mb-4">
                    {p.description}
                  </p>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] text-slate-500">
                      <span>Milestones progress</span>
                      <span>{prog}%</span>
                    </div>
                    <div className="w-full bg-slate-950 h-1 rounded-full overflow-hidden border border-slate-900">
                      <div className="bg-indigo-500 h-full rounded-full transition-all duration-300" style={{ width: `${prog}%` }} />
                    </div>
                  </div>

                  <div className="flex justify-between items-center text-[10px] text-slate-500 mt-4 border-t border-slate-900 pt-3">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3 text-indigo-400" />
                      {p.deadline}
                    </span>
                    <span className="flex items-center gap-1 font-mono">
                      <Users className="h-3 w-3" /> {p.members.length} member{p.members.length !== 1 ? "s" : ""}
                    </span>
                  </div>
                </div>
              );
            })}
            {projects.length === 0 && (
              <p className="text-slate-600 text-xs italic text-center py-8">No active projects. Initialize one!</p>
            )}
          </div>
        </div>
      </div>

      {/* Right Column: Active Project Dashboard */}
      <div className="lg:col-span-2">
        <AnimatePresence mode="wait">
          {activeProject ? (
            <motion.div
              key={activeProject.id}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl backdrop-blur-md space-y-6"
            >
              {/* Header Title details */}
              <div className="border-b border-slate-800 pb-4">
                <span className="text-[10px] uppercase font-mono text-indigo-400 font-bold tracking-wider block mb-1">
                  Project Workspace Dashboard
                </span>
                <h3 className="text-xl font-bold text-slate-100">{activeProject.name}</h3>
                <p className="text-slate-400 text-xs leading-relaxed mt-2">{activeProject.description}</p>
              </div>

              {/* Progress & Milestone summaries */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-850 space-y-1">
                  <span className="text-[10px] uppercase font-mono text-slate-500 block">Current Completion</span>
                  <div className="text-xl font-bold text-indigo-400 font-mono">{computedProgress}%</div>
                  <div className="w-full bg-slate-900 h-1 rounded-full overflow-hidden">
                    <div className="bg-indigo-500 h-full" style={{ width: `${computedProgress}%` }} />
                  </div>
                </div>

                <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-850 space-y-1">
                  <span className="text-[10px] uppercase font-mono text-slate-500 block">Sprint Milestone Deadline</span>
                  <div className="text-sm font-semibold text-slate-200 mt-1 flex items-center gap-1">
                    <Calendar className="h-4 w-4 text-indigo-400 shrink-0" />
                    {activeProject.deadline}
                  </div>
                </div>

                <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-850 space-y-1">
                  <span className="text-[10px] uppercase font-mono text-slate-500 block">Workspace Actions</span>
                  <div className="text-xl font-bold text-emerald-400 font-mono">
                    {projectTasks.length} <span className="text-xs text-slate-500 font-normal">Active Cards</span>
                  </div>
                </div>
              </div>

              {/* Milestones Checklist & Notes */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Milestones list */}
                <div className="space-y-3">
                  <h4 className="text-xs font-semibold uppercase text-slate-500 tracking-wider font-mono flex items-center gap-1.5">
                    <Target className="h-4 w-4 text-indigo-400" /> Sprint Milestones
                  </h4>

                  <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1">
                    {activeProject.milestones.map(m => (
                      <div 
                        key={m.id}
                        onClick={() => handleToggleMilestone(m.id)}
                        className="bg-slate-950/40 hover:bg-slate-950/80 p-3 rounded-lg border border-slate-850 hover:border-slate-800 transition-colors cursor-pointer text-xs flex justify-between items-center"
                      >
                        <div className="flex items-center gap-2.5">
                          <div className={`h-4 w-4 rounded border flex items-center justify-center transition-all ${
                            m.completed ? "bg-indigo-600 border-indigo-600 text-white" : "border-slate-700"
                          }`}>
                            {m.completed && <Layers className="h-2.5 w-2.5" />}
                          </div>
                          <span className={`font-semibold text-slate-200 ${m.completed ? "line-through text-slate-500" : ""}`}>
                            {m.title}
                          </span>
                        </div>
                        <span className="text-[9px] font-mono text-slate-500">{m.dueDate}</span>
                      </div>
                    ))}
                    {activeProject.milestones.length === 0 && (
                      <p className="text-slate-600 text-xs italic py-4 text-center">No milestones added yet.</p>
                    )}
                  </div>

                  {/* Add Milestone Form */}
                  <div className="flex gap-2 bg-slate-950 p-2 border border-slate-850 rounded-lg text-xs">
                    <input 
                      type="text"
                      value={newMilestoneTitle}
                      onChange={e => setNewMilestoneTitle(e.target.value)}
                      placeholder="Add milestone..."
                      className="bg-transparent border-none text-slate-200 flex-1 focus:outline-none"
                    />
                    <button
                      onClick={handleAddMilestone}
                      className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-3 py-1.5 rounded-md text-[10px]"
                    >
                      Add
                    </button>
                  </div>
                </div>

                {/* Team Collaboration Members Invite roster */}
                <div className="space-y-3">
                  <h4 className="text-xs font-semibold uppercase text-slate-500 tracking-wider font-mono flex items-center gap-1.5">
                    <Users className="h-4 w-4 text-indigo-400" /> Project Collaborators
                  </h4>

                  <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1">
                    {activeProject.members.map((mem, idx) => (
                      <div key={idx} className="bg-slate-950/40 p-3 rounded-lg border border-slate-850 flex justify-between items-center text-xs">
                        <div>
                          <span className="font-semibold text-slate-200 block">{mem.email}</span>
                          <span className="text-[9px] text-slate-500 uppercase tracking-wider font-mono font-bold">{mem.role}</span>
                        </div>
                        <ShieldCheck className="h-4 w-4 text-indigo-400" />
                      </div>
                    ))}
                  </div>

                  {/* Add Member form */}
                  <div className="flex flex-col sm:flex-row gap-2 bg-slate-950 p-2 border border-slate-850 rounded-lg text-xs">
                    <input 
                      type="email"
                      value={newMemberEmail}
                      onChange={e => setNewMemberEmail(e.target.value)}
                      placeholder="Enter colleague's email..."
                      className="bg-transparent border-none text-slate-200 flex-1 focus:outline-none px-1"
                    />
                    <div className="flex gap-1.5">
                      <select
                        value={newMemberRole}
                        onChange={e => setNewMemberRole(e.target.value as any)}
                        className="bg-slate-900 border border-slate-800 text-[10px] rounded text-slate-300 px-1 focus:outline-none"
                      >
                        <option value="member">Member</option>
                        <option value="admin">Admin</option>
                        <option value="guest">Guest</option>
                      </select>
                      <button
                        onClick={handleAddMember}
                        className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-3 py-1.5 rounded-md text-[10px]"
                      >
                        Invite
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Project blueprints notes */}
              <div className="space-y-2 text-xs border-t border-slate-800 pt-6">
                <h4 className="text-xs font-semibold uppercase text-slate-500 tracking-wider font-mono flex items-center gap-1.5">
                  <FileText className="h-4 w-4 text-indigo-400" /> Project Notes & Scope Definitions
                </h4>
                <textarea 
                  value={activeProject.notes}
                  onChange={async (e) => {
                    await updateProject(activeProject.id, { notes: e.target.value });
                  }}
                  className="w-full bg-slate-950/60 p-4 rounded-xl border border-slate-850 text-slate-300 leading-relaxed font-medium h-24 focus:outline-none focus:border-indigo-500"
                  placeholder="Record dynamic project specs..."
                />
              </div>
            </motion.div>
          ) : (
            <div className="bg-slate-900/40 border border-slate-800 p-12 rounded-2xl backdrop-blur-md flex flex-col items-center justify-center text-center space-y-3">
              <FolderGit2 className="h-10 w-10 text-indigo-500 animate-pulse" />
              <h3 className="font-bold text-slate-200 text-sm">No Active Project Workspace</h3>
              <p className="text-slate-500 text-xs">
                Initialize your first modular code workspace inside the left panel directory.
              </p>
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* CREATE PROJECT MODAL */}
      <AnimatePresence>
        {showAddProject && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 p-6 rounded-2xl max-w-lg w-full shadow-2xl space-y-4"
            >
              <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                <h3 className="font-bold text-lg text-slate-100">Create Project Workspace</h3>
                <button 
                  onClick={() => setShowAddProject(false)}
                  className="p-1 hover:bg-slate-800 rounded-full text-slate-400"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleCreateProject} className="space-y-4 text-xs text-slate-300">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Project Name *</label>
                  <input 
                    type="text" 
                    required
                    value={projName}
                    onChange={e => setProjName(e.target.value)}
                    placeholder="e.g. FlowMind Mobile Launch"
                    className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-lg text-slate-100 placeholder-slate-650 focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Project Purpose</label>
                  <textarea 
                    value={projDesc}
                    onChange={e => setProjDesc(e.target.value)}
                    placeholder="Describe milestones, business targets..."
                    className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-lg text-slate-100 placeholder-slate-650 focus:border-indigo-500 h-20"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-400">Completion Target Date</label>
                    <input 
                      type="date" 
                      value={projDeadline}
                      onChange={e => setProjDeadline(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-lg text-slate-300 focus:border-indigo-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-400">Initial Milestones (comma-separated)</label>
                    <input 
                      type="text" 
                      value={projMilestonesInput}
                      onChange={e => setProjMilestonesInput(e.target.value)}
                      placeholder="e.g. API Audit, Deploy Beta, Marketing Blitz"
                      className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-lg text-slate-100 placeholder-slate-650 focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Private Notes</label>
                  <textarea 
                    value={projNotes}
                    onChange={e => setProjNotes(e.target.value)}
                    placeholder="Scoping documentation templates, credential references..."
                    className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-lg text-slate-100 placeholder-slate-650 focus:border-indigo-500 h-20"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button 
                    type="button" 
                    onClick={() => setShowAddProject(false)}
                    className="bg-slate-950 hover:bg-slate-900 border border-slate-850 px-4 py-2 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2 rounded-lg"
                  >
                    Create Workspace
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
