import React, { createContext, useContext, useState, useEffect } from "react";
import { 
  Task, Project, GoalPlan, AutomationWorkflow, KnowledgeDocument, 
  FocusSession, AppNotification, UserProfile, WorkspaceSettings, Subtask, Comment,
  AgentChatMessage, LongTermMemoryItem, PresentationAsset, ReportAsset, FeedbackItem, AuditLogItem
} from "../types";
import { auth, db } from "../firebase";
import { 
  collection, doc, setDoc, deleteDoc, onSnapshot, query, where, getDocs, updateDoc 
} from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { getGoalPlan, analyzeDocument, suggestSchedule } from "../services/api";

interface WorkspaceContextType {
  tasks: Task[];
  projects: Project[];
  goals: GoalPlan[];
  workflows: AutomationWorkflow[];
  documents: KnowledgeDocument[];
  focusSessions: FocusSession[];
  notifications: AppNotification[];
  profile: UserProfile;
  settings: WorkspaceSettings;
  loading: boolean;
  
  // Extra OS additions
  chatMessages: AgentChatMessage[];
  longTermMemories: LongTermMemoryItem[];
  presentationAssets: PresentationAsset[];
  reportAssets: ReportAsset[];
  feedbackItems: FeedbackItem[];
  auditLogs: AuditLogItem[];
  
  // Extra OS methods
  addAgentMessage: (msg: Omit<AgentChatMessage, "id" | "timestamp">) => Promise<void>;
  addLongTermMemory: (mem: Omit<LongTermMemoryItem, "id">) => Promise<void>;
  updateLongTermMemory: (id: string, updates: Partial<LongTermMemoryItem>) => Promise<void>;
  deleteLongTermMemory: (id: string) => Promise<void>;
  addPresentationAsset: (topic: string, outline: string[], slides: any[]) => Promise<void>;
  addReportAsset: (title: string, type: ReportAsset["type"], content: string) => Promise<void>;
  addFeedbackItem: (type: "bug" | "suggestion" | "compliment", comment: string) => Promise<void>;
  addAuditLog: (action: string, status: "success" | "warning" | "error") => Promise<void>;
  
  // Task operations
  addTask: (task: Omit<Task, "id" | "comments" | "activityHistory" | "progress">) => Promise<void>;
  updateTask: (taskId: string, updates: Partial<Task>) => Promise<void>;
  deleteTask: (taskId: string) => Promise<void>;
  duplicateTask: (taskId: string) => Promise<void>;
  addComment: (taskId: string, commentText: string) => Promise<void>;
  
  // Project operations
  addProject: (project: Omit<Project, "id" | "progress" | "createdAt">) => Promise<void>;
  updateProject: (projectId: string, updates: Partial<Project>) => Promise<void>;
  deleteProject: (projectId: string) => Promise<void>;
  
  // Goal plan operations
  addGoalPlan: (goal: string) => Promise<void>;
  deleteGoalPlan: (goalId: string) => Promise<void>;
  
  // Workflow automation operations
  addWorkflow: (workflow: Omit<AutomationWorkflow, "id">) => Promise<void>;
  updateWorkflow: (workflowId: string, updates: Partial<AutomationWorkflow>) => Promise<void>;
  deleteWorkflow: (workflowId: string) => Promise<void>;
  triggerAutomation: (triggerType: string, payload: any) => Promise<void>;
  
  // Document operations
  uploadDocument: (title: string, type: KnowledgeDocument["type"], content: string, size: string) => Promise<void>;
  deleteDocument: (docId: string) => Promise<void>;
  askDocQuestion: (docId: string, queryText: string) => Promise<string>;
  
  // Focus sessions
  addFocusSession: (session: Omit<FocusSession, "id" | "date">) => Promise<void>;
  
  // Notifications
  addNotification: (text: string, type: AppNotification["type"]) => Promise<void>;
  markNotificationAsRead: (id: string) => Promise<void>;
  clearNotifications: () => Promise<void>;
  
  // Profile & Settings
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  updateSettings: (updates: Partial<WorkspaceSettings>) => Promise<void>;
}

const WorkspaceContext = createContext<WorkspaceContextType | undefined>(undefined);

// Initial professional mock templates
const initialTasks: Task[] = [
  {
    id: "t1",
    title: "Optimize Firebase Security Rules",
    description: "Audit current firestore.rules and enforce strictly encapsulated scopes.",
    priority: "high",
    status: "todo",
    dueDate: new Date(Date.now() + 86400000 * 2).toISOString().split("T")[0],
    reminder: true,
    recurring: "none",
    subtasks: [
      { id: "s1", title: "Read Firebase guidelines skill", completed: true },
      { id: "s2", title: "Deploy rules to production sandbox", completed: false }
    ],
    tags: ["Security", "Database"],
    progress: 50,
    comments: [],
    activityHistory: [{ id: "h1", action: "Task created", timestamp: new Date().toISOString(), user: "Admin" }]
  },
  {
    id: "t2",
    title: "Design Landing Page Animation",
    description: "Create premium fluid layout using framer-motion library.",
    priority: "medium",
    status: "in_progress",
    dueDate: new Date(Date.now() + 86400000).toISOString().split("T")[0],
    reminder: false,
    recurring: "none",
    subtasks: [],
    tags: ["UI", "Frontend"],
    progress: 30,
    comments: [],
    activityHistory: [{ id: "h2", action: "Started development", timestamp: new Date().toISOString(), user: "Designer" }]
  },
  {
    id: "t3",
    title: "Draft Beta Launch Newsletter",
    description: "Prepare an elegant product announcement for email campaigns.",
    priority: "low",
    status: "completed",
    dueDate: new Date(Date.now() - 86400000).toISOString().split("T")[0],
    reminder: false,
    recurring: "none",
    subtasks: [],
    tags: ["Marketing"],
    progress: 100,
    comments: [],
    activityHistory: [{ id: "h3", action: "Completed newsletter draft", timestamp: new Date().toISOString(), user: "Marketer" }]
  }
];

const initialProjects: Project[] = [
  {
    id: "p1",
    name: "FlowMind AI Core",
    description: "Main development repo for the AI Productivity Operating System.",
    deadline: new Date(Date.now() + 86400000 * 15).toISOString().split("T")[0],
    progress: 45,
    members: [
      { email: "swatiparmar37248@gmail.com", role: "owner" },
      { email: "team-member@flowmind.ai", role: "admin" }
    ],
    milestones: [
      { id: "m1", title: "Setup Firebase Firestore", dueDate: new Date().toISOString(), completed: true },
      { id: "m2", title: "Build AI Knowledge Base", dueDate: new Date(Date.now() + 86400000 * 5).toISOString(), completed: false }
    ],
    notes: "Main repository of tasks and automations. High-performance containers deployed.",
    createdAt: new Date().toISOString()
  }
];

const initialWorkflows: AutomationWorkflow[] = [
  {
    id: "w1",
    name: "Auto-Summarize PDFs",
    triggerType: "file_uploaded",
    triggerDetail: ".pdf document uploaded",
    actionType: "summarize_doc",
    actionDetail: "Generate bulleted AI summaries",
    active: true
  },
  {
    id: "w2",
    name: "Auto-Project Sprints",
    triggerType: "project_created",
    triggerDetail: "New project workspace created",
    actionType: "create_tasks",
    actionDetail: "Generate task list from blueprint",
    active: false
  }
];

const initialProfile: UserProfile = {
  name: "Swati Parmar",
  email: "swatiparmar37248@gmail.com",
  occupation: "Founder & AI Engineer",
  skills: ["React", "TypeScript", "Google Gemini API", "Firebase Architecture"],
  goals: ["Launch FlowMind OS v1.0", "Save 15 hours per week using automations"],
  experienceLevel: "Expert",
  achievements: ["Early Adopter Badge", "AI Integration Pioneer"],
  badges: ["Hackathon Winner", "Productivity Beast"]
};

const initialSettings: WorkspaceSettings = {
  theme: "dark",
  language: "en",
  notificationEnabled: true,
  blocklist: ["youtube.com", "facebook.com", "reddit.com"],
  privacyMode: false
};

export const WorkspaceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [goals, setGoals] = useState<GoalPlan[]>([]);
  const [workflows, setWorkflows] = useState<AutomationWorkflow[]>(initialWorkflows);
  const [documents, setDocuments] = useState<KnowledgeDocument[]>([]);
  const [focusSessions, setFocusSessions] = useState<FocusSession[]>([
    { id: "fs1", date: new Date(Date.now() - 86400000 * 2).toISOString().split("T")[0], durationMinutes: 25, completed: true, focusScore: 92, category: "Coding" },
    { id: "fs2", date: new Date(Date.now() - 86400000).toISOString().split("T")[0], durationMinutes: 50, completed: true, focusScore: 88, category: "UI Design" },
    { id: "fs3", date: new Date().toISOString().split("T")[0], durationMinutes: 25, completed: true, focusScore: 95, category: "Documentation" }
  ]);
  const [notifications, setNotifications] = useState<AppNotification[]>([
    { id: "n1", text: "Welcome to FlowMind AI Operating System!", type: "ai", read: false, createdAt: new Date().toISOString() }
  ]);
  const [profile, setProfile] = useState<UserProfile>(initialProfile);
  const [settings, setSettings] = useState<WorkspaceSettings>(initialSettings);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);

  // Extra OS states
  const [chatMessages, setChatMessages] = useState<AgentChatMessage[]>([
    { id: "cm1", agentId: "coding_agent", sender: "agent", text: "Hello! I am your Coding Agent. Let's write some robust full-stack code today.", timestamp: new Date().toISOString() }
  ]);
  const [longTermMemories, setLongTermMemories] = useState<LongTermMemoryItem[]>([
    { id: "m1", key: "Preferred Language Tone", value: "Concise, data-driven, executive summaries", category: "preference", disabled: false },
    { id: "m2", key: "Target Audience", value: "SaaS Enterprise Buyers & High-Tier Hackathon Judges", category: "project_context", disabled: false },
    { id: "m3", key: "Core Project Metric", value: "Reduce administrative task durations by up to 14 hours weekly", category: "goal", disabled: false }
  ]);
  const [presentationAssets, setPresentationAssets] = useState<PresentationAsset[]>([
    {
      id: "pa1",
      topic: "FlowMind AI Market Feasibility",
      outline: ["Executive Keynotes", "The Silo Fragmentation Crisis", "Unified RAG Workspace", "ROI Trajectory Projections", "Next Sprint Milestones"],
      slides: [
        { slideNum: 1, title: "Executive Keynotes", bulletPoints: ["Welcome stakeholders to FlowMind presentation", "Integrating modern cognitive artificial intelligence seamlessly"], speakerNotes: "Welcome stakeholders.", iconName: "Sparkles" }
      ],
      generatedAt: new Date().toISOString()
    }
  ]);
  const [reportAssets, setReportAssets] = useState<ReportAsset[]>([
    {
      id: "ra1",
      title: "FlowMind Cognitive Security Strategy",
      type: "business",
      content: `# FlowMind Security Brief\n\nEnforcing strictly encapsulated Firebase security scopes and securing sensitive API key routes.`,
      generatedAt: new Date().toISOString()
    }
  ]);
  const [feedbackItems, setFeedbackItems] = useState<FeedbackItem[]>([
    { id: "fb1", user: "Lead Reviewer", email: "reviewer@hackathon.com", type: "suggestion", comment: "Add visual slides generator and multi-agent pipeline logs.", timestamp: new Date().toISOString() }
  ]);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([
    { id: "al1", user: "Kernel Monitor", action: "Instantiated FlowMind Secure Sandbox Client", status: "success", timestamp: new Date().toISOString() }
  ]);

  // Synchronize Auth and Firestore State
  useEffect(() => {
    let unsubTasks: (() => void) | null = null;
    let unsubProj: (() => void) | null = null;
    let unsubGoals: (() => void) | null = null;
    let unsubWorkflows: (() => void) | null = null;
    let unsubDocs: (() => void) | null = null;
    let unsubNotif: (() => void) | null = null;
    let unsubSessions: (() => void) | null = null;

    const cleanUpListeners = () => {
      if (unsubTasks) { unsubTasks(); unsubTasks = null; }
      if (unsubProj) { unsubProj(); unsubProj = null; }
      if (unsubGoals) { unsubGoals(); unsubGoals = null; }
      if (unsubWorkflows) { unsubWorkflows(); unsubWorkflows = null; }
      if (unsubDocs) { unsubDocs(); unsubDocs = null; }
      if (unsubNotif) { unsubNotif(); unsubNotif = null; }
      if (unsubSessions) { unsubSessions(); unsubSessions = null; }
    };

    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      // Clean up previous listeners if auth state changes
      cleanUpListeners();

      if (user) {
        setUserId(user.uid);
        // Load settings / profile from Firebase or create them
        setProfile((prev) => ({
          ...prev,
          name: user.displayName || prev.name,
          email: user.email || prev.email,
          avatarUrl: user.photoURL || undefined
        }));

        // Fetch Tasks from firestore (using uid)
        const qTasks = query(collection(db, "tasks"), where("userId", "==", user.uid));
        unsubTasks = onSnapshot(qTasks, (snapshot) => {
          if (!snapshot.empty) {
            const list: Task[] = [];
            snapshot.forEach((doc) => {
              list.push({ id: doc.id, ...doc.data() } as Task);
            });
            setTasks(list);
          } else {
            // Seed initial tasks if empty
            initialTasks.forEach(async (t) => {
              try {
                await setDoc(doc(db, "tasks", t.id), { ...t, userId: user.uid });
              } catch (e) {
                console.error("Error seeding task:", e);
              }
            });
          }
        }, (error) => {
          console.error("Snapshot error for tasks:", error);
        });

        // Fetch Projects from firestore
        const qProj = query(collection(db, "projects"), where("userId", "==", user.uid));
        unsubProj = onSnapshot(qProj, (snapshot) => {
          if (!snapshot.empty) {
            const list: Project[] = [];
            snapshot.forEach((doc) => {
              list.push({ id: doc.id, ...doc.data() } as Project);
            });
            setProjects(list);
          } else {
            initialProjects.forEach(async (p) => {
              try {
                await setDoc(doc(db, "projects", p.id), { ...p, userId: user.uid });
              } catch (e) {
                console.error("Error seeding project:", e);
              }
            });
          }
        }, (error) => {
          console.error("Snapshot error for projects:", error);
        });

        // Fetch GoalPlans
        const qGoals = query(collection(db, "goals"), where("userId", "==", user.uid));
        unsubGoals = onSnapshot(qGoals, (snapshot) => {
          const list: GoalPlan[] = [];
          snapshot.forEach((doc) => {
            list.push({ id: doc.id, ...doc.data() } as GoalPlan);
          });
          setGoals(list);
        }, (error) => {
          console.error("Snapshot error for goals:", error);
        });

        // Fetch Workflows
        const qWorkflows = query(collection(db, "workflows"), where("userId", "==", user.uid));
        unsubWorkflows = onSnapshot(qWorkflows, (snapshot) => {
          if (!snapshot.empty) {
            const list: AutomationWorkflow[] = [];
            snapshot.forEach((doc) => {
              list.push({ id: doc.id, ...doc.data() } as AutomationWorkflow);
            });
            setWorkflows(list);
          } else {
            initialWorkflows.forEach(async (w) => {
              try {
                await setDoc(doc(db, "workflows", w.id), { ...w, userId: user.uid });
              } catch (e) {
                console.error("Error seeding workflow:", e);
              }
            });
          }
        }, (error) => {
          console.error("Snapshot error for workflows:", error);
        });

        // Fetch Documents
        const qDocs = query(collection(db, "documents"), where("userId", "==", user.uid));
        unsubDocs = onSnapshot(qDocs, (snapshot) => {
          const list: KnowledgeDocument[] = [];
          snapshot.forEach((doc) => {
            list.push({ id: doc.id, ...doc.data() } as KnowledgeDocument);
          });
          setDocuments(list);
        }, (error) => {
          console.error("Snapshot error for documents:", error);
        });

        // Fetch Notifications
        const qNotif = query(collection(db, "notifications"), where("userId", "==", user.uid));
        unsubNotif = onSnapshot(qNotif, (snapshot) => {
          const list: AppNotification[] = [];
          snapshot.forEach((doc) => {
            list.push({ id: doc.id, ...doc.data() } as AppNotification);
          });
          setNotifications(list.sort((a,b) => b.createdAt.localeCompare(a.createdAt)));
        }, (error) => {
          console.error("Snapshot error for notifications:", error);
        });

        // Fetch Focus Sessions
        const qSessions = query(collection(db, "focusSessions"), where("userId", "==", user.uid));
        unsubSessions = onSnapshot(qSessions, (snapshot) => {
          const list: FocusSession[] = [];
          snapshot.forEach((doc) => {
            list.push({ id: doc.id, ...doc.data() } as FocusSession);
          });
          setFocusSessions(list);
        }, (error) => {
          console.error("Snapshot error for focusSessions:", error);
        });

        setLoading(false);
      } else {
        // Not logged in: fallback to localStorage
        setUserId(null);
        const lTasks = localStorage.getItem("fm_tasks");
        const lProjects = localStorage.getItem("fm_projects");
        const lGoals = localStorage.getItem("fm_goals");
        const lWorkflows = localStorage.getItem("fm_workflows");
        const lDocs = localStorage.getItem("fm_docs");
        const lNotifs = localStorage.getItem("fm_notifs");
        const lSessions = localStorage.getItem("fm_sessions");
        const lProfile = localStorage.getItem("fm_profile");
        const lSettings = localStorage.getItem("fm_settings");

        if (lTasks) setTasks(JSON.parse(lTasks));
        if (lProjects) setProjects(JSON.parse(lProjects));
        if (lGoals) setGoals(JSON.parse(lGoals));
        if (lWorkflows) setWorkflows(JSON.parse(lWorkflows));
        if (lDocs) setDocuments(JSON.parse(lDocs));
        if (lNotifs) setNotifications(JSON.parse(lNotifs));
        if (lSessions) setFocusSessions(JSON.parse(lSessions));
        if (lProfile) setProfile(JSON.parse(lProfile));
        if (lSettings) setSettings(JSON.parse(lSettings));

        setLoading(false);
      }
    });

    return () => {
      unsubscribeAuth();
      cleanUpListeners();
    };
  }, []);

  // Sync state back to localStorage when in offline/guest mode (userId === null)
  useEffect(() => {
    if (!userId && !loading) {
      localStorage.setItem("fm_tasks", JSON.stringify(tasks));
      localStorage.setItem("fm_projects", JSON.stringify(projects));
      localStorage.setItem("fm_goals", JSON.stringify(goals));
      localStorage.setItem("fm_workflows", JSON.stringify(workflows));
      localStorage.setItem("fm_docs", JSON.stringify(documents));
      localStorage.setItem("fm_notifs", JSON.stringify(notifications));
      localStorage.setItem("fm_sessions", JSON.stringify(focusSessions));
      localStorage.setItem("fm_profile", JSON.stringify(profile));
      localStorage.setItem("fm_settings", JSON.stringify(settings));
    }
  }, [tasks, projects, goals, workflows, documents, notifications, focusSessions, profile, settings, userId, loading]);

  // TASK OPERATIONS
  const addTask = async (task: Omit<Task, "id" | "comments" | "activityHistory" | "progress">) => {
    const id = "t_" + Math.random().toString(36).substring(2, 11);
    const newTask: Task = {
      ...task,
      id,
      progress: 0,
      comments: [],
      activityHistory: [
        { id: "h_" + Date.now(), action: "Task created", timestamp: new Date().toISOString(), user: profile.name }
      ]
    };

    if (userId) {
      await setDoc(doc(db, "tasks", id), { ...newTask, userId });
    } else {
      setTasks((prev) => [...prev, newTask]);
    }

    addNotification(`Task created: ${task.title}`, "status");
  };

  const updateTask = async (taskId: string, updates: Partial<Task>) => {
    const current = tasks.find(t => t.id === taskId);
    if (!current) return;

    let updatedHistory = [...current.activityHistory];
    const userString = profile.name;
    
    if (updates.status && updates.status !== current.status) {
      updatedHistory.push({
        id: "h_" + Date.now(),
        action: `Status updated to: ${updates.status}`,
        timestamp: new Date().toISOString(),
        user: userString
      });
    }
    if (updates.priority && updates.priority !== current.priority) {
      updatedHistory.push({
        id: "h_" + Date.now(),
        action: `Priority changed to: ${updates.priority}`,
        timestamp: new Date().toISOString(),
        user: userString
      });
    }

    const nextProgress = updates.subtasks 
      ? Math.round((updates.subtasks.filter(s => s.completed).length / updates.subtasks.length) * 100) || 0
      : updates.progress !== undefined ? updates.progress : current.progress;

    const finalUpdates = {
      ...updates,
      progress: nextProgress,
      activityHistory: updatedHistory
    };

    if (userId) {
      await updateDoc(doc(db, "tasks", taskId), finalUpdates);
    } else {
      setTasks((prev) => prev.map(t => t.id === taskId ? { ...t, ...finalUpdates } : t));
    }

    if (updates.status === "completed") {
      addNotification(`Completed: "${current.title}"! Excellent job.`, "status");
    }
  };

  const deleteTask = async (taskId: string) => {
    const current = tasks.find(t => t.id === taskId);
    if (userId) {
      await deleteDoc(doc(db, "tasks", taskId));
    } else {
      setTasks((prev) => prev.filter(t => t.id !== taskId));
    }
    if (current) {
      addNotification(`Task deleted: ${current.title}`, "status");
    }
  };

  const duplicateTask = async (taskId: string) => {
    const current = tasks.find(t => t.id === taskId);
    if (!current) return;
    const duplicated: Task = {
      ...current,
      id: "t_" + Math.random().toString(36).substring(2, 11),
      title: `${current.title} (Copy)`,
      activityHistory: [
        { id: "h_" + Date.now(), action: "Duplicated from original", timestamp: new Date().toISOString(), user: profile.name }
      ]
    };

    if (userId) {
      await setDoc(doc(db, "tasks", duplicated.id), { ...duplicated, userId });
    } else {
      setTasks((prev) => [...prev, duplicated]);
    }
    addNotification(`Duplicated: ${current.title}`, "status");
  };

  const addComment = async (taskId: string, commentText: string) => {
    const current = tasks.find(t => t.id === taskId);
    if (!current) return;

    const newComment: Comment = {
      id: "c_" + Date.now(),
      author: profile.name,
      authorEmail: profile.email,
      text: commentText,
      createdAt: new Date().toISOString()
    };

    const finalComments = [...current.comments, newComment];

    if (userId) {
      await updateDoc(doc(db, "tasks", taskId), { comments: finalComments });
    } else {
      setTasks((prev) => prev.map(t => t.id === taskId ? { ...t, comments: finalComments } : t));
    }
  };

  // PROJECT OPERATIONS
  const addProject = async (project: Omit<Project, "id" | "progress" | "createdAt">) => {
    const id = "p_" + Math.random().toString(36).substring(2, 11);
    const newProject: Project = {
      ...project,
      id,
      progress: 0,
      createdAt: new Date().toISOString()
    };

    if (userId) {
      await setDoc(doc(db, "projects", id), { ...newProject, userId });
    } else {
      setProjects((prev) => [...prev, newProject]);
    }

    addNotification(`New project initialized: ${project.name}`, "team");
    
    // Trigger Automation: Project Created
    await triggerAutomation("project_created", newProject);
  };

  const updateProject = async (projectId: string, updates: Partial<Project>) => {
    const current = projects.find(p => p.id === projectId);
    if (!current) return;

    const finalUpdates = {
      ...updates
    };

    if (userId) {
      await updateDoc(doc(db, "projects", projectId), finalUpdates);
    } else {
      setProjects((prev) => prev.map(p => p.id === projectId ? { ...p, ...finalUpdates } : p));
    }
  };

  const deleteProject = async (projectId: string) => {
    if (userId) {
      await deleteDoc(doc(db, "projects", projectId));
    } else {
      setProjects((prev) => prev.filter(p => p.id !== projectId));
    }
  };

  // GOAL PLAN OPERATIONS
  const addGoalPlan = async (goal: string) => {
    addNotification(`AI Planner started mapping steps for: "${goal}"`, "ai");
    try {
      const plan = await getGoalPlan(goal);
      if (userId) {
        await setDoc(doc(db, "goals", plan.id), { ...plan, userId });
      } else {
        setGoals((prev) => [...prev, plan]);
      }
      addNotification(`AI execution plan successfully mapped for "${goal}"!`, "ai");
    } catch (err) {
      console.error(err);
      addNotification("AI Planner encountered an error, fallbacks mapped.", "ai");
    }
  };

  const deleteGoalPlan = async (goalId: string) => {
    if (userId) {
      await deleteDoc(doc(db, "goals", goalId));
    } else {
      setGoals((prev) => prev.filter(g => g.id !== goalId));
    }
  };

  // WORKFLOWS AUTOMATION
  const addWorkflow = async (workflow: Omit<AutomationWorkflow, "id">) => {
    const id = "w_" + Math.random().toString(36).substring(2, 11);
    const newW = { ...workflow, id };
    if (userId) {
      await setDoc(doc(db, "workflows", id), { ...newW, userId });
    } else {
      setWorkflows((prev) => [...prev, newW]);
    }
  };

  const updateWorkflow = async (workflowId: string, updates: Partial<AutomationWorkflow>) => {
    if (userId) {
      await updateDoc(doc(db, "workflows", workflowId), updates);
    } else {
      setWorkflows((prev) => prev.map(w => w.id === workflowId ? { ...w, ...updates } : w));
    }
  };

  const deleteWorkflow = async (workflowId: string) => {
    if (userId) {
      await deleteDoc(doc(db, "workflows", workflowId));
    } else {
      setWorkflows((prev) => prev.filter(w => w.id !== workflowId));
    }
  };

  const triggerAutomation = async (triggerType: string, payload: any) => {
    const activeRules = workflows.filter(w => w.triggerType === triggerType && w.active);
    for (const rule of activeRules) {
      addNotification(`Automation Triggered: ${rule.name}`, "ai");

      if (rule.actionType === "summarize_doc" && triggerType === "file_uploaded") {
        // Summarize Doc automation
        try {
          const result = await analyzeDocument(payload.title, payload.contentRaw);
          const updatedDoc = {
            ...payload,
            contentSummary: result.summary,
            actionItems: result.actionItems
          };
          if (userId) {
            await setDoc(doc(db, "documents", payload.id), { ...updatedDoc, userId });
          } else {
            setDocuments((prev) => prev.map(d => d.id === payload.id ? updatedDoc : d));
          }
          addNotification(`Workflow Automation successfully generated summary for "${payload.title}"`, "ai");
        } catch (err) {
          console.error("Workflow Summary Generation Failed", err);
        }
      }

      if (rule.actionType === "create_tasks" && triggerType === "project_created") {
        // Create auto Tasks automation
        const autoTasks = [
          { title: `Initialize ${payload.name} layout`, description: `Core scaffolding for ${payload.name}.`, priority: "high", status: "todo", tags: ["Sprint 1"], reminder: false, recurring: "none", subtasks: [] },
          { title: `Audit ${payload.name} variables`, description: `Verify configuration parameters match schemas.`, priority: "medium", status: "todo", tags: ["Audit"], reminder: false, recurring: "none", subtasks: [] }
        ];

        for (const t of autoTasks) {
          await addTask({
            title: t.title,
            description: t.description,
            priority: t.priority as any,
            status: t.status as any,
            dueDate: new Date(Date.now() + 86400000 * 3).toISOString().split("T")[0],
            reminder: t.reminder,
            recurring: t.recurring as any,
            subtasks: t.subtasks,
            tags: t.tags,
            projectId: payload.id
          });
        }
        addNotification(`Workflow Automation auto-generated tasks for "${payload.name}"!`, "ai");
      }
    }
  };

  // DOCUMENTS
  const uploadDocument = async (title: string, type: KnowledgeDocument["type"], content: string, size: string) => {
    const id = "doc_" + Math.random().toString(36).substring(2, 11);
    const newDoc: KnowledgeDocument = {
      id,
      title,
      type,
      size,
      uploadedAt: new Date().toISOString(),
      contentRaw: content
    };

    if (userId) {
      await setDoc(doc(db, "documents", id), { ...newDoc, userId });
    } else {
      setDocuments((prev) => [...prev, newDoc]);
    }

    addNotification(`Document uploaded: ${title}`, "status");

    // Trigger automations!
    await triggerAutomation("file_uploaded", newDoc);
  };

  const deleteDocument = async (docId: string) => {
    if (userId) {
      await deleteDoc(doc(db, "documents", docId));
    } else {
      setDocuments((prev) => prev.filter(d => d.id !== docId));
    }
  };

  const askDocQuestion = async (docId: string, queryText: string): Promise<string> => {
    const docItem = documents.find(d => d.id === docId);
    if (!docItem) return "Document context not found.";
    try {
      const res = await analyzeDocument(docItem.title, docItem.contentRaw || "Empty content", queryText);
      return res.answer || "No response received.";
    } catch (err) {
      return "Unable to access Gemini AI at this time.";
    }
  };

  // FOCUS SESSION
  const addFocusSession = async (session: Omit<FocusSession, "id" | "date">) => {
    const id = "fs_" + Math.random().toString(36).substring(2, 11);
    const newSession: FocusSession = {
      ...session,
      id,
      date: new Date().toISOString().split("T")[0]
    };

    if (userId) {
      await setDoc(doc(db, "focusSessions", id), { ...newSession, userId });
    } else {
      setFocusSessions((prev) => [...prev, newSession]);
    }

    addNotification(`Focus Mode Completed! Saved ${session.durationMinutes} focus minutes.`, "status");
  };

  // NOTIFICATIONS
  const addNotification = async (text: string, type: AppNotification["type"]) => {
    const id = "n_" + Date.now() + Math.random().toString(36).substring(7);
    const notif: AppNotification = {
      id,
      text,
      type,
      read: false,
      createdAt: new Date().toISOString()
    };

    if (userId) {
      await setDoc(doc(db, "notifications", id), { ...notif, userId });
    } else {
      setNotifications((prev) => [notif, ...prev]);
    }
  };

  const markNotificationAsRead = async (id: string) => {
    if (userId) {
      await updateDoc(doc(db, "notifications", id), { read: true });
    } else {
      setNotifications((prev) => prev.map(n => n.id === id ? { ...n, read: true } : n));
    }
  };

  const clearNotifications = async () => {
    if (userId) {
      const q = query(collection(db, "notifications"), where("userId", "==", userId));
      const snap = await getDocs(q);
      snap.forEach(async (d) => {
        await deleteDoc(doc(db, "notifications", d.id));
      });
    } else {
      setNotifications([]);
    }
  };

  // PROFILE & SETTINGS
  const updateProfile = async (updates: Partial<UserProfile>) => {
    setProfile((prev) => ({ ...prev, ...updates }));
    addNotification("User Profile successfully updated.", "status");
  };

  const updateSettings = async (updates: Partial<WorkspaceSettings>) => {
    setSettings((prev) => ({ ...prev, ...updates }));
  };

  // EXTRA OS IMPLEMENTATIONS
  const addAgentMessage = async (msg: Omit<AgentChatMessage, "id" | "timestamp">) => {
    const newMessage: AgentChatMessage = {
      id: "cm_" + Date.now() + Math.random().toString(36).substring(7),
      ...msg,
      timestamp: new Date().toISOString()
    };
    setChatMessages((prev) => [...prev, newMessage]);
  };

  const addLongTermMemory = async (mem: Omit<LongTermMemoryItem, "id">) => {
    const newMem: LongTermMemoryItem = {
      id: "mem_" + Date.now() + Math.random().toString(36).substring(7),
      ...mem
    };
    setLongTermMemories((prev) => [...prev, newMem]);
    addNotification(`Long-term memory logged: "${mem.key}"`, "ai");
  };

  const updateLongTermMemory = async (id: string, updates: Partial<LongTermMemoryItem>) => {
    setLongTermMemories((prev) => prev.map(m => m.id === id ? { ...m, ...updates } : m));
  };

  const deleteLongTermMemory = async (id: string) => {
    setLongTermMemories((prev) => prev.filter(m => m.id !== id));
  };

  const addPresentationAsset = async (topic: string, outline: string[], slides: any[]) => {
    const newAsset: PresentationAsset = {
      id: "pa_" + Date.now() + Math.random().toString(36).substring(7),
      topic,
      outline,
      slides,
      generatedAt: new Date().toISOString()
    };
    setPresentationAssets((prev) => [newAsset, ...prev]);
    addNotification(`AI Presentation generated: "${topic}"`, "ai");
  };

  const addReportAsset = async (title: string, type: ReportAsset["type"], content: string) => {
    const newAsset: ReportAsset = {
      id: "ra_" + Date.now() + Math.random().toString(36).substring(7),
      title,
      type,
      content,
      generatedAt: new Date().toISOString()
    };
    setReportAssets((prev) => [newAsset, ...prev]);
    addNotification(`AI Executive Report generated: "${title}"`, "ai");
  };

  const addFeedbackItem = async (type: "bug" | "suggestion" | "compliment", comment: string) => {
    const newItem: FeedbackItem = {
      id: "fb_" + Date.now() + Math.random().toString(36).substring(7),
      user: profile.name,
      email: profile.email,
      type,
      comment,
      timestamp: new Date().toISOString()
    };
    setFeedbackItems((prev) => [newItem, ...prev]);
    addNotification("Thank you! Feedback received by Enterprise Admins.", "status");
  };

  const addAuditLog = async (action: string, status: "success" | "warning" | "error") => {
    const log: AuditLogItem = {
      id: "al_" + Date.now() + Math.random().toString(36).substring(7),
      user: profile.name,
      action,
      status,
      timestamp: new Date().toISOString()
    };
    setAuditLogs((prev) => [log, ...prev]);
  };

  return (
    <WorkspaceContext.Provider value={{
      tasks, projects, goals, workflows, documents, focusSessions, notifications, profile, settings, loading,
      chatMessages, longTermMemories, presentationAssets, reportAssets, feedbackItems, auditLogs,
      addAgentMessage, addLongTermMemory, updateLongTermMemory, deleteLongTermMemory, addPresentationAsset, addReportAsset, addFeedbackItem, addAuditLog,
      addTask, updateTask, deleteTask, duplicateTask, addComment,
      addProject, updateProject, deleteProject,
      addGoalPlan, deleteGoalPlan,
      addWorkflow, updateWorkflow, deleteWorkflow, triggerAutomation,
      uploadDocument, deleteDocument, askDocQuestion,
      addFocusSession,
      addNotification, markNotificationAsRead, clearNotifications,
      updateProfile, updateSettings
    }}>
      {children}
    </WorkspaceContext.Provider>
  );
};

export const useWorkspace = () => {
  const context = useContext(WorkspaceContext);
  if (context === undefined) {
    throw new Error("useWorkspace must be used within a WorkspaceProvider");
  }
  return context;
};
