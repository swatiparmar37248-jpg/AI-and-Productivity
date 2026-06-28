import React, { useState } from "react";
import { useWorkspace } from "../context/WorkspaceContext";
import { Task, Subtask } from "../types";
import { 
  Plus, Calendar, AlertCircle, CheckCircle, Clock, Search, 
  Trash2, Copy, Filter, MessageSquare, Tag, Eye, ArrowRight, CornerDownRight, Check, X,
  ChevronLeft, ChevronRight
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export const TaskBoard: React.FC = () => {
  const { tasks, projects, addTask, updateTask, deleteTask, duplicateTask, addComment } = useWorkspace();
  const [activeTab, setActiveTab] = useState<"kanban" | "list" | "calendar" | "timeline">("kanban");
  const [calendarDate, setCalendarDate] = useState(new Date());
  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [tagFilter, setTagFilter] = useState<string>("all");
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  // Form State
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newPriority, setNewPriority] = useState<Task["priority"]>("medium");
  const [newDueDate, setNewDueDate] = useState("");
  const [newTags, setNewTags] = useState("");
  const [newProjId, setNewProjId] = useState("");
  const [newRecurring, setNewRecurring] = useState<Task["recurring"]>("none");
  const [newSubtasksInput, setNewSubtasksInput] = useState("");

  // Comment & Subtask state for detailed view
  const [commentText, setCommentText] = useState("");
  const [newSubtaskText, setNewSubtaskText] = useState("");

  // Filter tasks
  const filteredTasks = tasks.filter((task) => {
    const matchesSearch = task.title.toLowerCase().includes(search.toLowerCase()) || 
                          task.description.toLowerCase().includes(search.toLowerCase());
    const matchesPriority = priorityFilter === "all" || task.priority === priorityFilter;
    const matchesTag = tagFilter === "all" || task.tags.includes(tagFilter);
    return matchesSearch && matchesPriority && matchesTag;
  });

  // Extract all unique tags
  const allTags = Array.from(new Set(tasks.flatMap(t => t.tags || [])));

  // Compact calendar view calculation logic
  const year = calendarDate.getFullYear();
  const month = calendarDate.getMonth();
  const firstDayIndex = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();

  const handlePrevMonth = () => {
    setCalendarDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCalendarDate(new Date(year, month + 1, 1));
  };

  const getMonthName = () => {
    return calendarDate.toLocaleString("default", { month: "long" }) + " " + year;
  };

  const getTasksForDate = (dateStr: string) => {
    return filteredTasks.filter(t => t.dueDate === dateStr);
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const subtasksList: Subtask[] = newSubtasksInput
      .split(",")
      .map(s => s.trim())
      .filter(s => s.length > 0)
      .map((s, idx) => ({ id: `sub_${idx}_${Date.now()}`, title: s, completed: false }));

    await addTask({
      title: newTitle,
      description: newDesc,
      priority: newPriority,
      status: "todo",
      dueDate: newDueDate || new Date().toISOString().split("T")[0],
      reminder: true,
      recurring: newRecurring,
      subtasks: subtasksList,
      tags: newTags.split(",").map(t => t.trim()).filter(Boolean),
      projectId: newProjId || undefined
    });

    // Reset Form
    setNewTitle("");
    setNewDesc("");
    setNewPriority("medium");
    setNewDueDate("");
    setNewTags("");
    setNewProjId("");
    setNewRecurring("none");
    setNewSubtasksInput("");
    setShowAddModal(false);
  };

  const moveStatus = async (taskId: string, newStatus: Task["status"]) => {
    await updateTask(taskId, { status: newStatus });
  };

  const handleAddSubtask = async () => {
    if (!selectedTask || !newSubtaskText.trim()) return;
    const newSub: Subtask = {
      id: "sub_" + Date.now(),
      title: newSubtaskText,
      completed: false
    };
    const updatedSubs = [...selectedTask.subtasks, newSub];
    await updateTask(selectedTask.id, { subtasks: updatedSubs });
    setSelectedTask({ ...selectedTask, subtasks: updatedSubs });
    setNewSubtaskText("");
  };

  const handleToggleSubtask = async (subId: string) => {
    if (!selectedTask) return;
    const updatedSubs = selectedTask.subtasks.map(s => 
      s.id === subId ? { ...s, completed: !s.completed } : s
    );
    await updateTask(selectedTask.id, { subtasks: updatedSubs });
    setSelectedTask({ ...selectedTask, subtasks: updatedSubs });
  };

  const handlePostComment = async () => {
    if (!selectedTask || !commentText.trim()) return;
    await addComment(selectedTask.id, commentText);
    const updatedTask = tasks.find(t => t.id === selectedTask.id);
    if (updatedTask) {
      setSelectedTask(updatedTask);
    }
    setCommentText("");
  };

  const columns: { id: Task["status"]; title: string; color: string }[] = [
    { id: "todo", title: "To Do", color: "border-t-blue-500 bg-blue-500/5 text-blue-400" },
    { id: "in_progress", title: "In Progress", color: "border-t-amber-500 bg-amber-500/5 text-amber-400" },
    { id: "completed", title: "Completed", color: "border-t-emerald-500 bg-emerald-500/5 text-emerald-400" },
    { id: "cancelled", title: "Cancelled", color: "border-t-rose-500 bg-rose-500/5 text-rose-400" }
  ];

  return (
    <div className="space-y-6">
      {/* Search and Filters Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/40 border border-slate-800 p-4 rounded-xl backdrop-blur-md">
        <div className="flex items-center flex-1 gap-2 max-w-md bg-slate-950/80 rounded-lg px-3 py-2 border border-slate-800">
          <Search className="h-4 w-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search tasks..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent border-none text-slate-100 placeholder-slate-500 text-sm focus:outline-none w-full"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Priority filter */}
          <div className="flex items-center gap-1 bg-slate-950/40 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-300">
            <Filter className="h-3 w-3 text-slate-400" />
            <select 
              value={priorityFilter} 
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="bg-transparent border-none text-slate-300 focus:outline-none cursor-pointer"
            >
              <option value="all" className="bg-slate-900">All Priorities</option>
              <option value="low" className="bg-slate-900">Low</option>
              <option value="medium" className="bg-slate-900">Medium</option>
              <option value="high" className="bg-slate-900">High</option>
              <option value="urgent" className="bg-slate-900">Urgent</option>
            </select>
          </div>

          {/* Tag filter */}
          <div className="flex items-center gap-1 bg-slate-950/40 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-300">
            <Tag className="h-3 w-3 text-slate-400" />
            <select 
              value={tagFilter} 
              onChange={(e) => setTagFilter(e.target.value)}
              className="bg-transparent border-none text-slate-300 focus:outline-none cursor-pointer"
            >
              <option value="all" className="bg-slate-900">All Tags</option>
              {allTags.map(tag => (
                <option key={tag} value={tag} className="bg-slate-900">{tag}</option>
              ))}
            </select>
          </div>

          {/* View Switches */}
          <div className="bg-slate-950 border border-slate-800 rounded-lg p-0.5 flex">
            {(["kanban", "list", "calendar", "timeline"] as const).map((view) => (
              <button
                key={view}
                onClick={() => setActiveTab(view)}
                className={`px-3 py-1 rounded-md text-xs font-medium capitalize transition-all ${
                  activeTab === view 
                    ? "bg-indigo-600 text-white shadow-lg" 
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {view}
              </button>
            ))}
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            id="btn_create_task"
            className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs px-4 py-2 rounded-lg transition-all shadow-lg hover:shadow-indigo-500/20"
          >
            <Plus className="h-4 w-4" /> Create Task
          </button>
        </div>
      </div>

      {/* Main Board View */}
      {activeTab === "kanban" && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {columns.map((column) => {
            const columnTasks = filteredTasks.filter(t => t.status === column.id);
            return (
              <div 
                key={column.id} 
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  const id = e.dataTransfer.getData("text/plain");
                  if (id) moveStatus(id, column.id);
                }}
                className={`border-t-4 p-4 rounded-xl flex flex-col min-h-[500px] transition-all ${column.color}`}
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-sm tracking-wide uppercase">{column.title}</h3>
                  <span className="text-xs bg-slate-950/50 px-2 py-0.5 rounded-full font-mono border border-slate-800">
                    {columnTasks.length}
                  </span>
                </div>

                <div className="flex-1 space-y-3 overflow-y-auto max-h-[600px] pr-1">
                  {columnTasks.map((task) => (
                    <motion.div
                      layout
                      key={task.id}
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData("text/plain", task.id);
                      }}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-slate-950/80 border border-slate-800/80 p-4 rounded-xl hover:border-slate-700/80 transition-all cursor-pointer shadow-lg group"
                      onClick={() => setSelectedTask(task)}
                    >
                      <div className="flex justify-between items-start gap-2 mb-2">
                        <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${
                          task.priority === "urgent" ? "bg-red-500/10 text-red-400 border border-red-500/20" :
                          task.priority === "high" ? "bg-amber-500/10 text-amber-400 border border-amber-500/20" :
                          task.priority === "medium" ? "bg-blue-500/10 text-blue-400 border border-blue-500/20" :
                          "bg-slate-500/10 text-slate-400 border border-slate-500/20"
                        }`}>
                          {task.priority}
                        </span>
                        
                        {/* Task management options */}
                        <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity">
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              duplicateTask(task.id);
                            }}
                            className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-indigo-400 transition-colors"
                            title="Duplicate"
                          >
                            <Copy className="h-3 w-3" />
                          </button>
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteTask(task.id);
                            }}
                            className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-red-400 transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>

                      <h4 className="font-semibold text-slate-100 text-sm leading-tight group-hover:text-indigo-400 transition-colors">
                        {task.title}
                      </h4>
                      <p className="text-slate-400 text-xs line-clamp-2 mt-1">
                        {task.description}
                      </p>

                      {/* Subtasks Progress */}
                      {task.subtasks.length > 0 && (
                        <div className="mt-3 space-y-1">
                          <div className="flex justify-between text-[10px] text-slate-500">
                            <span>Checklist progress</span>
                            <span>{task.progress}%</span>
                          </div>
                          <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                            <div className="bg-indigo-500 h-full rounded-full transition-all duration-300" style={{ width: `${task.progress}%` }} />
                          </div>
                        </div>
                      )}

                      {/* Task footer info */}
                      <div className="flex items-center justify-between mt-4 border-t border-slate-900 pt-3 text-[11px] text-slate-500">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          <span>{task.dueDate}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          {task.comments.length > 0 && (
                            <span className="flex items-center gap-0.5">
                              <MessageSquare className="h-3 w-3" />
                              {task.comments.length}
                            </span>
                          )}
                          {task.recurring !== "none" && (
                            <span className="text-[10px] bg-slate-900 border border-slate-800 px-1.5 py-0.5 rounded text-indigo-400">
                              {task.recurring}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Quick Move Trigger (Kanban controls) */}
                      <div className="flex gap-1 mt-3 pt-2 border-t border-slate-900 overflow-x-auto no-scrollbar" onClick={e => e.stopPropagation()}>
                        {columns.filter(c => c.id !== task.status).map(c => (
                          <button
                            key={c.id}
                            onClick={() => moveStatus(task.id, c.id)}
                            className="text-[10px] bg-slate-950 hover:bg-slate-900 border border-slate-800 px-2 py-0.5 rounded text-slate-400 hover:text-slate-200 transition-all flex items-center gap-0.5 whitespace-nowrap"
                          >
                            Move {c.title} <ArrowRight className="h-2 w-2" />
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  ))}
                  {columnTasks.length === 0 && (
                    <div className="flex-1 flex flex-col items-center justify-center border border-dashed border-slate-800/80 p-6 rounded-xl text-slate-600 text-xs text-center">
                      No Tasks
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* List View */}
      {activeTab === "list" && (
        <div className="bg-slate-900/40 border border-slate-800 rounded-xl overflow-hidden backdrop-blur-md">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950/60 text-xs font-semibold uppercase tracking-wider text-slate-400 font-mono">
                  <th className="py-3 px-4">Task Name</th>
                  <th className="py-3 px-4">Priority</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Due Date</th>
                  <th className="py-3 px-4">Tags</th>
                  <th className="py-3 px-4">Checklist</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-sm">
                {filteredTasks.map((task) => (
                  <tr 
                    key={task.id}
                    className="hover:bg-slate-900/40 transition-colors cursor-pointer group"
                    onClick={() => setSelectedTask(task)}
                  >
                    <td className="py-3.5 px-4 font-medium text-slate-200">
                      <div>
                        <div className="text-slate-100 font-semibold text-sm group-hover:text-indigo-400 transition-colors">
                          {task.title}
                        </div>
                        <div className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                          {task.description}
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${
                        task.priority === "urgent" ? "bg-red-500/10 text-red-400 border border-red-500/20" :
                        task.priority === "high" ? "bg-amber-500/10 text-amber-400 border border-amber-500/20" :
                        task.priority === "medium" ? "bg-blue-500/10 text-blue-400 border border-blue-500/20" :
                        "bg-slate-500/10 text-slate-400 border border-slate-500/20"
                      }`}>
                        {task.priority}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`text-xs capitalize font-medium px-2 py-0.5 rounded-full ${
                        task.status === "completed" ? "bg-emerald-500/10 text-emerald-400" :
                        task.status === "in_progress" ? "bg-amber-500/10 text-amber-400" :
                        task.status === "cancelled" ? "bg-rose-500/10 text-rose-400" :
                        "bg-blue-500/10 text-blue-400"
                      }`}>
                        {task.status.replace("_", " ")}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-400 text-xs font-mono">{task.dueDate}</td>
                    <td className="py-3.5 px-4">
                      <div className="flex gap-1 flex-wrap max-w-[150px]">
                        {task.tags.map(t => (
                          <span key={t} className="text-[10px] bg-slate-850 px-1.5 py-0.5 rounded text-slate-400">
                            {t}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs">
                      {task.subtasks.length > 0 ? (
                        <div className="flex items-center gap-2">
                          <div className="w-16 bg-slate-800 h-2 rounded-full overflow-hidden">
                            <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${task.progress}%` }} />
                          </div>
                          <span className="text-slate-400 font-mono">{task.progress}%</span>
                        </div>
                      ) : (
                        <span className="text-slate-600">-</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right" onClick={e => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1.5">
                        <button 
                          onClick={() => duplicateTask(task.id)}
                          className="p-1.5 hover:bg-slate-800 rounded text-slate-400 hover:text-indigo-400 transition-colors"
                          title="Duplicate"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        <button 
                          onClick={() => deleteTask(task.id)}
                          className="p-1.5 hover:bg-slate-800 rounded text-slate-400 hover:text-red-400 transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredTasks.length === 0 && (
                  <tr>
                    <td colSpan={7} className="text-center py-10 text-slate-500 text-sm">
                      No matching tasks found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Calendar View */}
      {activeTab === "calendar" && (
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 backdrop-blur-md space-y-4">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-indigo-400" />
              <h3 className="font-bold text-slate-100 text-sm">{getMonthName()}</h3>
            </div>
            <div className="flex items-center bg-slate-950 border border-slate-800 rounded-lg p-0.5">
              <button 
                onClick={handlePrevMonth}
                className="p-1.5 hover:bg-slate-900 rounded-md text-slate-400 hover:text-slate-200 transition-colors"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button 
                onClick={handleNextMonth}
                className="p-1.5 hover:bg-slate-900 rounded-md text-slate-400 hover:text-slate-200 transition-colors"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center font-mono text-[10px] uppercase tracking-wider text-slate-500 font-semibold mb-2">
            <div>Sun</div>
            <div>Mon</div>
            <div>Tue</div>
            <div>Wed</div>
            <div>Thu</div>
            <div>Fri</div>
            <div>Sat</div>
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {(() => {
              const days = [];
              for (let i = 0; i < firstDayIndex; i++) {
                days.push(<div key={`empty-${i}`} className="min-h-[90px] bg-slate-950/20 border border-slate-900/40 rounded-lg" />);
              }

              for (let day = 1; day <= totalDays; day++) {
                const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                const dayTasks = getTasksForDate(dateStr);
                const isToday = new Date().toDateString() === new Date(year, month, day).toDateString();

                days.push(
                  <div 
                    key={day} 
                    className={`min-h-[100px] p-2 border border-slate-900 bg-slate-950/40 hover:bg-slate-900/20 transition-all flex flex-col justify-between rounded-lg ${
                      isToday ? "ring-1 ring-indigo-500 bg-indigo-500/5" : ""
                    }`}
                  >
                    <div className="flex justify-between items-center mb-1">
                      <span className={`text-[11px] font-bold font-mono ${isToday ? "text-indigo-400 bg-indigo-500/10 px-1.5 py-0.5 rounded-full" : "text-slate-500"}`}>
                        {day}
                      </span>
                      {dayTasks.length > 0 && (
                        <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
                      )}
                    </div>

                    <div className="flex-1 space-y-1 overflow-y-auto max-h-[65px] no-scrollbar">
                      {dayTasks.map(task => (
                        <div 
                          key={task.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedTask(task);
                          }}
                          className={`text-[9px] px-1 py-0.5 rounded border leading-tight truncate cursor-pointer transition-all ${
                            task.priority === "urgent" ? "bg-red-500/10 border-red-500/20 text-red-400 hover:bg-red-500/20" :
                            task.priority === "high" ? "bg-amber-500/10 border-amber-500/20 text-amber-400 hover:bg-amber-500/20" :
                            task.priority === "medium" ? "bg-blue-500/10 border-blue-500/20 text-blue-400 hover:bg-blue-500/20" :
                            "bg-slate-500/10 border-slate-500/20 text-slate-300 hover:bg-slate-500/20"
                          }`}
                          title={task.title}
                        >
                          {task.title}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              }
              return days;
            })()}
          </div>
        </div>
      )}

      {/* Timeline View */}
      {activeTab === "timeline" && (
        <div className="relative border-l border-slate-800 pl-6 ml-4 space-y-6 py-2">
          {(() => {
            const sortedTimelineTasks = [...filteredTasks].sort((a, b) => {
              return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
            });

            if (sortedTimelineTasks.length === 0) {
              return (
                <div className="text-center py-10 text-slate-500 text-xs italic">
                  No tasks scheduled.
                </div>
              );
            }

            return sortedTimelineTasks.map((task) => (
              <div 
                key={task.id}
                onClick={() => setSelectedTask(task)}
                className="relative bg-slate-950/60 hover:bg-slate-950 border border-slate-850 p-4 rounded-xl hover:border-slate-750 transition-all cursor-pointer shadow-lg group"
              >
                {/* Timeline Connector Dot */}
                <div className="absolute -left-[31px] top-6 w-3.5 h-3.5 rounded-full border-2 border-slate-950 bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.5)] group-hover:scale-125 transition-transform" />
                
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${
                      task.priority === "urgent" ? "bg-red-500/10 text-red-400 border border-red-500/20" :
                      task.priority === "high" ? "bg-amber-500/10 text-amber-400 border border-amber-500/20" :
                      task.priority === "medium" ? "bg-blue-500/10 text-blue-400 border border-blue-500/20" :
                      "bg-slate-500/10 text-slate-400 border border-slate-500/20"
                    }`}>
                      {task.priority}
                    </span>
                    <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${
                      task.status === "completed" ? "bg-emerald-500/10 text-emerald-400" :
                      task.status === "in_progress" ? "bg-amber-500/10 text-amber-400" :
                      task.status === "cancelled" ? "bg-rose-500/10 text-rose-400" :
                      "bg-blue-500/10 text-blue-400"
                    }`}>
                      {task.status.replace("_", " ")}
                    </span>
                  </div>
                  
                  <div className="text-xs text-slate-500 flex items-center gap-1 font-mono">
                    <Clock className="h-3 w-3" /> Due Date: {task.dueDate}
                  </div>
                </div>

                <h4 className="font-semibold text-slate-100 text-sm group-hover:text-indigo-400 transition-colors">
                  {task.title}
                </h4>
                <p className="text-slate-400 text-xs mt-1">
                  {task.description}
                </p>

                {task.subtasks.length > 0 && (
                  <div className="mt-3 space-y-1 max-w-md">
                    <div className="flex justify-between text-[10px] text-slate-500">
                      <span>Subtasks ({task.subtasks.filter(s => s.completed).length}/{task.subtasks.length})</span>
                      <span>{task.progress}%</span>
                    </div>
                    <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden">
                      <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${task.progress}%` }} />
                    </div>
                  </div>
                )}

                <div className="flex gap-1 mt-3 flex-wrap">
                  {task.tags.map(t => (
                    <span key={t} className="text-[10px] bg-slate-900 border border-slate-850 px-2 py-0.5 rounded text-slate-400">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            ));
          })()}
        </div>
      )}

      {/* CREATE TASK MODAL */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 p-6 rounded-2xl max-w-lg w-full shadow-2xl space-y-4"
            >
              <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                <h3 className="font-bold text-lg text-slate-100">Create Smart Task</h3>
                <button 
                  onClick={() => setShowAddModal(false)}
                  className="p-1 hover:bg-slate-800 rounded-full text-slate-400"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleCreateTask} className="space-y-4 text-xs text-slate-300">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Task Title *</label>
                  <input 
                    type="text" 
                    required
                    value={newTitle}
                    onChange={e => setNewTitle(e.target.value)}
                    placeholder="e.g. Set Up Firebase security rules"
                    className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-lg text-slate-100 placeholder-slate-650 focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Description</label>
                  <textarea 
                    value={newDesc}
                    onChange={e => setNewDesc(e.target.value)}
                    placeholder="Details about the tasks, dependencies..."
                    className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-lg text-slate-100 placeholder-slate-650 focus:border-indigo-500 focus:outline-none h-20"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-400">Priority</label>
                    <select 
                      value={newPriority}
                      onChange={e => setNewPriority(e.target.value as any)}
                      className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-lg text-slate-300 focus:border-indigo-500 focus:outline-none"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="urgent">Urgent</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-400">Due Date</label>
                    <input 
                      type="date" 
                      value={newDueDate}
                      onChange={e => setNewDueDate(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-lg text-slate-300 focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-400">Associated Project</label>
                    <select 
                      value={newProjId}
                      onChange={e => setNewProjId(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-lg text-slate-300 focus:border-indigo-500 focus:outline-none"
                    >
                      <option value="">No Project Link</option>
                      {projects.map(p => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-400">Recurring Schedule</label>
                    <select 
                      value={newRecurring}
                      onChange={e => setNewRecurring(e.target.value as any)}
                      className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-lg text-slate-300 focus:border-indigo-500 focus:outline-none"
                    >
                      <option value="none">One Time</option>
                      <option value="daily">Daily</option>
                      <option value="weekly">Weekly</option>
                      <option value="monthly">Monthly</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Checklist Subtasks (comma-separated)</label>
                  <input 
                    type="text" 
                    value={newSubtasksInput}
                    onChange={e => setNewSubtasksInput(e.target.value)}
                    placeholder="e.g. Audit code, Write unit tests, Release beta"
                    className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-lg text-slate-100 placeholder-slate-650 focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">Tags (comma-separated)</label>
                  <input 
                    type="text" 
                    value={newTags}
                    onChange={e => setNewTags(e.target.value)}
                    placeholder="e.g. Security, Backend, Beta"
                    className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-lg text-slate-100 placeholder-slate-650 focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button 
                    type="button" 
                    onClick={() => setShowAddModal(false)}
                    className="bg-slate-950 hover:bg-slate-850 border border-slate-800 text-slate-300 px-4 py-2 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2 rounded-lg"
                  >
                    Create Task
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* DETAILED VIEW MODAL */}
      <AnimatePresence>
        {selectedTask && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 p-6 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl space-y-6"
            >
              {/* Header */}
              <div className="flex justify-between items-start gap-4 pb-4 border-b border-slate-800">
                <div>
                  <div className="flex gap-2 items-center flex-wrap mb-1">
                    <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${
                      selectedTask.priority === "urgent" ? "bg-red-500/10 text-red-400 border border-red-500/20" :
                      selectedTask.priority === "high" ? "bg-amber-500/10 text-amber-400 border border-amber-500/20" :
                      selectedTask.priority === "medium" ? "bg-blue-500/10 text-blue-400 border border-blue-500/20" :
                      "bg-slate-500/10 text-slate-400 border border-slate-500/20"
                    }`}>
                      {selectedTask.priority} Priority
                    </span>
                    <span className="text-[10px] bg-slate-950 border border-slate-800 px-2 py-0.5 rounded text-indigo-400">
                      Status: {selectedTask.status}
                    </span>
                  </div>
                  <h3 className="font-bold text-xl text-slate-100">{selectedTask.title}</h3>
                </div>
                <button 
                  onClick={() => setSelectedTask(null)}
                  className="p-1 hover:bg-slate-800 rounded-full text-slate-400"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Grid content */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 space-y-5">
                  <div className="space-y-1.5">
                    <h4 className="text-xs font-semibold uppercase text-slate-500 font-mono">Description</h4>
                    <p className="text-slate-300 text-sm whitespace-pre-line leading-relaxed bg-slate-950/40 p-3 rounded-lg border border-slate-800/50">
                      {selectedTask.description || "No description provided."}
                    </p>
                  </div>

                  {/* Checklist Subtasks */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-semibold uppercase text-slate-500 font-mono flex justify-between items-center">
                      <span>Checklist Subtasks</span>
                      <span className="text-xs text-indigo-400 font-mono">{selectedTask.progress}%</span>
                    </h4>

                    {selectedTask.subtasks.length > 0 && (
                      <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1">
                        {selectedTask.subtasks.map(s => (
                          <div 
                            key={s.id}
                            onClick={() => handleToggleSubtask(s.id)}
                            className="flex items-center gap-3 bg-slate-950/60 p-2.5 rounded-lg border border-slate-850 hover:border-slate-800 transition-colors cursor-pointer text-xs"
                          >
                            <div className={`h-4.5 w-4.5 rounded border flex items-center justify-center transition-all ${
                              s.completed ? "bg-indigo-600 border-indigo-600 text-white" : "border-slate-700"
                            }`}>
                              {s.completed && <Check className="h-3.5 w-3.5" />}
                            </div>
                            <span className={`text-slate-300 ${s.completed ? "line-through text-slate-500" : ""}`}>
                              {s.title}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="flex gap-2 bg-slate-950 rounded-lg p-1.5 border border-slate-850">
                      <input 
                        type="text"
                        value={newSubtaskText}
                        onChange={e => setNewSubtaskText(e.target.value)}
                        placeholder="Add checklist subtask..."
                        className="bg-transparent border-none focus:outline-none flex-1 text-xs text-slate-300 px-2"
                      />
                      <button 
                        onClick={handleAddSubtask}
                        className="bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 rounded-md text-[10px] font-semibold"
                      >
                        Add
                      </button>
                    </div>
                  </div>

                  {/* Comments Feed */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-semibold uppercase text-slate-500 font-mono">Comments ({selectedTask.comments.length})</h4>
                    <div className="space-y-3 max-h-[160px] overflow-y-auto pr-1">
                      {selectedTask.comments.map(c => (
                        <div key={c.id} className="bg-slate-950/30 p-2.5 rounded-lg border border-slate-850/50 space-y-1">
                          <div className="flex justify-between items-center text-[10px]">
                            <span className="font-semibold text-indigo-400">{c.author}</span>
                            <span className="text-slate-500">{new Date(c.createdAt).toLocaleTimeString()}</span>
                          </div>
                          <p className="text-slate-300 text-xs">{c.text}</p>
                        </div>
                      ))}
                      {selectedTask.comments.length === 0 && (
                        <p className="text-slate-600 text-xs italic text-center py-4">No comments posted yet.</p>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <input 
                        type="text"
                        value={commentText}
                        onChange={e => setCommentText(e.target.value)}
                        placeholder="Type a comment or ask team member..."
                        className="bg-slate-950 border border-slate-800 rounded-lg p-2 flex-1 text-xs text-slate-300 focus:outline-none focus:border-indigo-500"
                      />
                      <button 
                        onClick={handlePostComment}
                        className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-2 rounded-lg text-xs font-semibold"
                      >
                        Post
                      </button>
                    </div>
                  </div>
                </div>

                {/* Sidebar details */}
                <div className="space-y-5 bg-slate-950/50 p-4 rounded-xl border border-slate-850 flex flex-col justify-between">
                  <div className="space-y-4 text-xs">
                    <div className="space-y-1">
                      <span className="text-[10px] uppercase font-mono text-slate-500">Due Date</span>
                      <div className="flex items-center gap-1.5 text-slate-300 font-semibold">
                        <Calendar className="h-4 w-4 text-indigo-400" />
                        {selectedTask.dueDate}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[10px] uppercase font-mono text-slate-500">Recurring Schedule</span>
                      <div className="text-slate-300 font-semibold capitalize">
                        {selectedTask.recurring === "none" ? "One-time Task" : selectedTask.recurring}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[10px] uppercase font-mono text-slate-500">Associated Project</span>
                      <div className="text-indigo-400 font-semibold">
                        {projects.find(p => p.id === selectedTask.projectId)?.name || "Standalone Task"}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[10px] uppercase font-mono text-slate-500">Tags</span>
                      <div className="flex gap-1 flex-wrap mt-1">
                        {selectedTask.tags.map(t => (
                          <span key={t} className="bg-slate-900 border border-slate-800 px-2 py-0.5 rounded text-[10px] text-slate-400">
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Activity Log Tracker */}
                  <div className="space-y-2 border-t border-slate-850 pt-4">
                    <span className="text-[10px] uppercase font-mono text-slate-500">Activity History</span>
                    <div className="space-y-2 max-h-[120px] overflow-y-auto no-scrollbar">
                      {selectedTask.activityHistory.map(log => (
                        <div key={log.id} className="text-[10px] text-slate-400 flex gap-1.5 items-start">
                          <Clock className="h-3 w-3 text-slate-600 mt-0.5 shrink-0" />
                          <div>
                            <span className="text-slate-300 font-medium">{log.action}</span>
                            <div className="text-[8px] text-slate-500 mt-0.5">{log.user} • {new Date(log.timestamp).toLocaleTimeString()}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
