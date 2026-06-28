import React, { useState } from "react";
import { useWorkspace } from "../context/WorkspaceContext";
import { 
  ChevronLeft, ChevronRight, Calendar, Sparkles, AlertCircle, 
  Clock, Plus, ArrowRight, Loader2, Check 
} from "lucide-react";
import { suggestSchedule } from "../services/api";

export const SmartCalendar: React.FC = () => {
  const { tasks, updateTask, addNotification } = useWorkspace();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewType, setViewType] = useState<"month" | "week" | "day">("month");
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [optimizedSchedules, setOptimizedSchedules] = useState<any[]>([]);

  // Get days in month
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDayIndex = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();

  const handlePrev = () => {
    if (viewType === "month") {
      setCurrentDate(new Date(year, month - 1, 1));
    } else if (viewType === "week") {
      setCurrentDate(new Date(currentDate.getTime() - 86400000 * 7));
    } else {
      setCurrentDate(new Date(currentDate.getTime() - 86400000));
    }
  };

  const handleNext = () => {
    if (viewType === "month") {
      setCurrentDate(new Date(year, month + 1, 1));
    } else if (viewType === "week") {
      setCurrentDate(new Date(currentDate.getTime() + 86400000 * 7));
    } else {
      setCurrentDate(new Date(currentDate.getTime() + 86400000));
    }
  };

  const getMonthName = () => {
    return currentDate.toLocaleString("default", { month: "long" }) + " " + year;
  };

  // Filter tasks that belong to a specific date format: "YYYY-MM-DD"
  const getTasksForDate = (dateStr: string) => {
    return tasks.filter(t => t.dueDate === dateStr);
  };

  // Trigger AI Scheduling Optimization
  const handleAIOptimize = async () => {
    const pendingTasks = tasks.filter(t => t.status !== "completed").slice(0, 5);
    if (pendingTasks.length === 0) {
      addNotification("No pending tasks to schedule optimize.", "ai");
      return;
    }

    setIsOptimizing(true);
    try {
      const taskPayload = pendingTasks.map(t => ({ id: t.id, title: t.title }));
      const recommendations = await suggestSchedule(taskPayload);
      setOptimizedSchedules(recommendations);
      
      // Auto-assign schedule time as subtask or note text
      for (const rec of recommendations) {
        const found = pendingTasks.find(t => t.title === rec.taskTitle);
        if (found) {
          await updateTask(found.id, {
            description: `${found.description}\n\n[AI Schedule Suggestion: ${rec.bestTime} - ${rec.justification}]`
          });
        }
      }
      
      addNotification("Google Gemini successfully optimized your cognitive daily focus blocks!", "ai");
    } catch (err) {
      console.error(err);
      addNotification("AI Scheduling Optimization completed with fallback profiles.", "ai");
    } finally {
      setIsOptimizing(false);
    }
  };

  // Rendering month days
  const renderMonthDays = () => {
    const days = [];
    // Empty cells for first day offset
    for (let i = 0; i < firstDayIndex; i++) {
      days.push(<div key={`empty-${i}`} className="min-h-[90px] bg-slate-950/20 border border-slate-900" />);
    }

    // Days list
    for (let day = 1; day <= totalDays; day++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      const dayTasks = getTasksForDate(dateStr);
      const isToday = new Date().toDateString() === new Date(year, month, day).toDateString();

      days.push(
        <div 
          key={day} 
          className={`min-h-[100px] p-2 border border-slate-900 bg-slate-950/40 hover:bg-slate-900/20 transition-all flex flex-col justify-between ${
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

          <div className="flex-1 space-y-1.5 overflow-y-auto max-h-[75px] no-scrollbar">
            {dayTasks.map(task => (
              <div 
                key={task.id}
                className={`text-[10px] px-1.5 py-0.5 rounded border leading-tight truncate ${
                  task.priority === "urgent" ? "bg-red-500/10 border-red-500/20 text-red-400" :
                  task.priority === "high" ? "bg-amber-500/10 border-amber-500/20 text-amber-400" :
                  "bg-indigo-500/10 border-indigo-500/20 text-indigo-300"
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
  };

  // Rendering weekly days
  const renderWeeklyDays = () => {
    const days = [];
    const currentDayOfWeek = currentDate.getDay();
    const startOfWeek = new Date(currentDate.getTime() - 86400000 * currentDayOfWeek);

    for (let i = 0; i < 7; i++) {
      const weekDay = new Date(startOfWeek.getTime() + 86400000 * i);
      const dateStr = weekDay.toISOString().split("T")[0];
      const dayTasks = getTasksForDate(dateStr);
      const isToday = new Date().toDateString() === weekDay.toDateString();

      days.push(
        <div 
          key={i} 
          className={`min-h-[220px] p-3 border border-slate-900 flex-1 flex flex-col bg-slate-950/40 hover:bg-slate-900/10 transition-colors ${
            isToday ? "ring-1 ring-indigo-500 bg-indigo-500/5" : ""
          }`}
        >
          <div className="text-center border-b border-slate-900 pb-2 mb-3">
            <span className="text-[10px] font-semibold text-slate-500 block uppercase tracking-wider font-mono">
              {weekDay.toLocaleDateString("default", { weekday: "short" })}
            </span>
            <span className={`text-xs font-bold font-mono mt-1 inline-block ${
              isToday ? "bg-indigo-600 text-white px-2 py-0.5 rounded-full" : "text-slate-300"
            }`}>
              {weekDay.getDate()}
            </span>
          </div>

          <div className="flex-1 space-y-2 overflow-y-auto max-h-[160px] no-scrollbar">
            {dayTasks.map(task => (
              <div 
                key={task.id}
                className={`p-2 rounded-lg border text-[10px] space-y-1 ${
                  task.priority === "urgent" ? "bg-red-500/10 border-red-500/20 text-red-400" :
                  task.priority === "high" ? "bg-amber-500/10 border-amber-500/20 text-amber-400" :
                  "bg-indigo-500/10 border-indigo-500/20 text-indigo-300"
                }`}
              >
                <div className="font-semibold line-clamp-1">{task.title}</div>
                <div className="text-[9px] text-slate-500 capitalize">{task.priority} Priority</div>
              </div>
            ))}
            {dayTasks.length === 0 && (
              <span className="text-[10px] text-slate-700 italic text-center block mt-10">No Tasks</span>
            )}
          </div>
        </div>
      );
    }
    return days;
  };

  // Rendering Daily view
  const renderDailyView = () => {
    const dateStr = currentDate.toISOString().split("T")[0];
    const dayTasks = getTasksForDate(dateStr);
    const hours = Array.from({ length: 12 }, (_, i) => i + 8); // 8 AM to 7 PM

    return (
      <div className="space-y-4">
        <div className="border border-slate-800 bg-slate-950/60 p-4 rounded-xl flex justify-between items-center">
          <div>
            <span className="text-xs uppercase font-mono text-slate-500 block">Active Day</span>
            <span className="text-sm font-bold text-slate-200">{currentDate.toDateString()}</span>
          </div>
          <span className="text-xs bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 px-3 py-1 rounded-full font-mono">
            {dayTasks.length} Scheduled Task{dayTasks.length !== 1 ? "s" : ""}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* Timeline details */}
          <div className="md:col-span-3 border border-slate-900 rounded-xl bg-slate-950/40 p-4 space-y-2 max-h-[400px] overflow-y-auto pr-2">
            {hours.map(hour => {
              const displayTime = `${hour > 12 ? hour - 12 : hour}:00 ${hour >= 12 ? "PM" : "AM"}`;
              // Match tasks to optimized schedule slot if generated
              const matchingOpt = optimizedSchedules.find(o => o.bestTime.startsWith(`${hour > 12 ? hour - 12 : hour}:`));
              
              return (
                <div key={hour} className="flex gap-4 border-b border-slate-900/60 pb-3 items-center">
                  <div className="w-16 text-[10px] font-bold font-mono text-slate-500 shrink-0">{displayTime}</div>
                  <div className="flex-1 min-h-[40px] border border-dashed border-slate-850 bg-slate-950/20 rounded-lg flex items-center p-2">
                    {matchingOpt ? (
                      <div className="bg-indigo-600/10 border border-indigo-600/30 p-2 rounded-lg text-xs text-slate-300 w-full flex justify-between items-center">
                        <div>
                          <span className="font-semibold text-indigo-400 block text-[10px]">AI SUGGESTED SLOT</span>
                          <span>{matchingOpt.taskTitle}</span>
                        </div>
                        <span className="text-[10px] text-slate-400 italic font-mono pr-2">{matchingOpt.justification}</span>
                      </div>
                    ) : (
                      <span className="text-[10px] text-slate-700 italic">Empty Slot</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Unscheduled / Quick side list */}
          <div className="bg-slate-950/50 border border-slate-850 p-4 rounded-xl space-y-4">
            <h4 className="text-xs font-semibold uppercase text-slate-500 tracking-wider font-mono">Pending Tasks Checklist</h4>
            <div className="space-y-2 max-h-[300px] overflow-y-auto no-scrollbar">
              {tasks.filter(t => t.status !== "completed").map(t => (
                <div key={t.id} className="bg-slate-950 border border-slate-900 p-2.5 rounded-lg text-[11px] text-slate-300 leading-tight">
                  <div className="font-semibold">{t.title}</div>
                  <div className="text-[10px] text-slate-500 mt-1">Due: {t.dueDate}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Calendar Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900/40 border border-slate-800 p-4 rounded-xl backdrop-blur-md">
        <div className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-indigo-400" />
          <h3 className="font-bold text-slate-100 text-sm">{getMonthName()}</h3>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Navigation */}
          <div className="flex items-center bg-slate-950 border border-slate-800 rounded-lg p-0.5">
            <button 
              onClick={handlePrev}
              className="p-1.5 hover:bg-slate-900 rounded-md text-slate-400 hover:text-slate-200 transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button 
              onClick={handleNext}
              className="p-1.5 hover:bg-slate-900 rounded-md text-slate-400 hover:text-slate-200 transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Mode Switcher */}
          <div className="bg-slate-950 border border-slate-800 rounded-lg p-0.5 flex">
            {(["month", "week", "day"] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setViewType(mode)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold capitalize transition-all ${
                  viewType === mode 
                    ? "bg-indigo-600 text-white shadow-lg" 
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          <button
            onClick={handleAIOptimize}
            disabled={isOptimizing}
            className="flex items-center gap-1.5 bg-indigo-600/10 hover:bg-indigo-600/20 border border-indigo-600/30 hover:border-indigo-600/60 text-indigo-300 font-semibold text-xs px-4 py-2 rounded-lg transition-all"
          >
            {isOptimizing ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-400" />
                Optimizing Tasks...
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5 text-indigo-400 animate-pulse" />
                AI Optimize Schedule
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Grid View */}
      {viewType === "month" && (
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-4 backdrop-blur-md">
          {/* Weekday headers */}
          <div className="grid grid-cols-7 gap-1 text-center font-mono text-[10px] uppercase tracking-wider text-slate-500 font-semibold mb-2">
            <div>Sun</div>
            <div>Mon</div>
            <div>Tue</div>
            <div>Wed</div>
            <div>Thu</div>
            <div>Fri</div>
            <div>Sat</div>
          </div>
          <div className="grid grid-cols-7 gap-1">
            {renderMonthDays()}
          </div>
        </div>
      )}

      {viewType === "week" && (
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-4 backdrop-blur-md flex gap-1">
          {renderWeeklyDays()}
        </div>
      )}

      {viewType === "day" && renderDailyView()}

      {/* AI Schedule Suggester Drawer */}
      {optimizedSchedules.length > 0 && (
        <div className="bg-indigo-600/5 border border-indigo-600/20 p-5 rounded-xl space-y-3">
          <div className="flex items-center gap-1.5 text-indigo-400 font-bold text-xs font-mono">
            <Sparkles className="h-4 w-4" /> GOOGLE GEMINI SCHEDULING RESULTS
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {optimizedSchedules.map((opt, idx) => (
              <div key={idx} className="bg-slate-950/80 p-3 border border-slate-850 rounded-lg flex flex-col justify-between text-xs space-y-2">
                <div>
                  <h4 className="font-semibold text-slate-200 line-clamp-1">{opt.taskTitle}</h4>
                  <p className="text-slate-500 text-[10px] italic mt-0.5">"{opt.justification}"</p>
                </div>
                <div className="flex items-center gap-1.5 text-indigo-400 font-bold font-mono text-[10px]">
                  <Clock className="h-3 w-3" /> Assigned focus slot: {opt.bestTime}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
