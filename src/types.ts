export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Comment {
  id: string;
  author: string;
  authorEmail?: string;
  text: string;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  action: string;
  timestamp: string;
  user: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: "low" | "medium" | "high" | "urgent";
  status: "todo" | "in_progress" | "completed" | "cancelled";
  dueDate: string;
  reminder: boolean;
  recurring: "none" | "daily" | "weekly" | "monthly";
  subtasks: Subtask[];
  tags: string[];
  progress: number; // 0 to 100
  projectId?: string;
  assignedTo?: string; // User email or ID
  comments: Comment[];
  activityHistory: ActivityLog[];
}

export interface ProjectMember {
  email: string;
  role: "owner" | "admin" | "member" | "guest";
}

export interface ProjectMilestone {
  id: string;
  title: string;
  dueDate: string;
  completed: boolean;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  deadline: string;
  progress: number;
  members: ProjectMember[];
  milestones: ProjectMilestone[];
  notes: string;
  createdAt: string;
}

export interface GoalPlan {
  id: string;
  goal: string;
  dailyPlan: string[];
  weeklyPlan: string[];
  monthlyPlan: string[];
  estTime: string;
  difficulty: "Easy" | "Medium" | "Hard" | "Expert";
  resources: string[];
  milestones: string[];
  riskAnalysis: string;
}

export interface AutomationWorkflow {
  id: string;
  name: string;
  triggerType: "file_uploaded" | "email_received" | "meeting_transcript" | "project_created";
  triggerDetail: string;
  actionType: "summarize_doc" | "generate_reply" | "generate_notes" | "create_tasks";
  actionDetail: string;
  active: boolean;
}

export interface KnowledgeDocument {
  id: string;
  title: string;
  type: "pdf" | "docx" | "txt" | "md" | "image";
  size: string;
  contentSummary?: string;
  actionItems?: string[];
  uploadedAt: string;
  contentRaw?: string;
}

export interface FocusSession {
  id: string;
  date: string;
  durationMinutes: number;
  completed: boolean;
  focusScore: number; // 0-100
  category: string;
}

export interface AppNotification {
  id: string;
  text: string;
  type: "deadline" | "status" | "ai" | "team";
  read: boolean;
  createdAt: string;
}

export interface UserProfile {
  name: string;
  email: string;
  occupation: string;
  skills: string[];
  goals: string[];
  experienceLevel: "Beginner" | "Intermediate" | "Advanced" | "Expert";
  avatarUrl?: string;
  achievements: string[];
  badges: string[];
}

export interface WorkspaceSettings {
  theme: "dark" | "light";
  language: "en" | "es" | "de" | "fr" | "ja";
  notificationEnabled: boolean;
  blocklist: string[]; // Site domains to block in Focus Mode
  privacyMode: boolean;
}

export interface AiAgent {
  id: string;
  name: string;
  role: "research" | "coding" | "writing" | "business" | "marketing" | "productivity" | "learning" | "data_analyst" | "resume" | "career_coach";
  avatar: string;
  description: string;
  capabilities: string[];
  promptInstructions: string;
  memory: string[];
}

export interface AgentChatMessage {
  id: string;
  agentId: string;
  sender: "user" | "agent";
  text: string;
  timestamp: string;
}

export interface LongTermMemoryItem {
  id: string;
  key: string;
  value: string;
  category: "preference" | "writing_style" | "goal" | "project_context" | "faq" | "custom";
  disabled: boolean;
}

export interface PresentationSlide {
  slideNum: number;
  title: string;
  bulletPoints: string[];
  speakerNotes: string;
  iconName: string;
}

export interface PresentationAsset {
  id: string;
  topic: string;
  outline: string[];
  slides: PresentationSlide[];
  generatedAt: string;
}

export interface ReportAsset {
  id: string;
  title: string;
  type: "business" | "research" | "weekly" | "monthly" | "meeting" | "project" | "performance";
  content: string;
  generatedAt: string;
}

export interface AuditLogItem {
  id: string;
  user: string;
  action: string;
  status: "success" | "warning" | "error";
  timestamp: string;
}

export interface FeedbackItem {
  id: string;
  user: string;
  email: string;
  type: "bug" | "suggestion" | "compliment";
  comment: string;
  timestamp: string;
}
