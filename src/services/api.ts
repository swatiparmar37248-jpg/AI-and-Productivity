import { GoalPlan, KnowledgeDocument } from "../types";

export const getGoalPlan = async (goal: string): Promise<GoalPlan> => {
  const response = await fetch("/api/ai/plan-goal", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ goal })
  });
  if (!response.ok) {
    throw new Error("Failed to generate goal plan");
  }
  const data = await response.json();
  return {
    id: Math.random().toString(),
    goal: data.goal || goal,
    dailyPlan: data.dailyPlan || [],
    weeklyPlan: data.weeklyPlan || [],
    monthlyPlan: data.monthlyPlan || [],
    estTime: data.estTime || "N/A",
    difficulty: data.difficulty || "Medium",
    resources: data.resources || [],
    milestones: data.milestones || [],
    riskAnalysis: data.riskAnalysis || ""
  };
};

export const suggestSchedule = async (tasks: any[]): Promise<any[]> => {
  const response = await fetch("/api/ai/suggest-schedule", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ tasks })
  });
  if (!response.ok) {
    throw new Error("Failed to suggest scheduling");
  }
  return response.json();
};

export const analyzeDocument = async (
  docTitle: string,
  docContent: string,
  query?: string
): Promise<{ summary?: string; actionItems?: string[]; answer?: string }> => {
  const response = await fetch("/api/ai/doc-analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ docTitle, docContent, query })
  });
  if (!response.ok) {
    throw new Error("Failed to analyze document");
  }
  return response.json();
};

export const getWeeklyInsights = async (
  completedTasksCount: number,
  activeProjectsCount: number,
  focusHours: number
): Promise<string[]> => {
  const response = await fetch("/api/ai/weekly-insights", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ completedTasksCount, activeProjectsCount, focusHours })
  });
  if (!response.ok) {
    throw new Error("Failed to fetch weekly insights");
  }
  return response.json();
};

export const runAgentChat = async (
  agentName: string,
  agentInstructions: string,
  userMessage: string,
  memoryContext?: string,
  chatHistory?: any[]
): Promise<string> => {
  const response = await fetch("/api/ai/agent-chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ agentName, agentInstructions, userMessage, memoryContext, chatHistory })
  });
  if (!response.ok) {
    throw new Error("Failed agent chat query");
  }
  const data = await response.json();
  return data.response;
};

export const runAgentCollab = async (taskDescription: string): Promise<any> => {
  const response = await fetch("/api/ai/agent-collab", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ taskDescription })
  });
  if (!response.ok) {
    throw new Error("Failed agent collaboration task");
  }
  return response.json();
};

export const generatePresentation = async (topic: string): Promise<any> => {
  const response = await fetch("/api/ai/presentation-generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ topic })
  });
  if (!response.ok) {
    throw new Error("Failed to generate presentation");
  }
  return response.json();
};

export const generateReport = async (title: string, type: string, keywords?: string): Promise<any> => {
  const response = await fetch("/api/ai/report-generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, type, keywords })
  });
  if (!response.ok) {
    throw new Error("Failed to generate report");
  }
  return response.json();
};
