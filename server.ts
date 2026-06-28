import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

// Initialize server-side Gemini client
const aiKey = process.env.GEMINI_API_KEY || "";
const ai = new GoogleGenAI({
  apiKey: aiKey,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build"
    }
  }
});

const modelName = "gemini-3.5-flash";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Health Check
  app.get("/api/health", (req, res) => {
    res.json({
      status: "ok",
      timestamp: new Date().toISOString(),
      hasGeminiKey: !!aiKey
    });
  });

  // Mock Workspace Templates
  app.get("/api/workspace/templates", (req, res) => {
    res.json([
      { id: "1", title: "Smart Content Writer", description: "Generate SEO articles, emails, or blogs.", category: "Marketing", icon: "FileText" },
      { id: "2", title: "Code Helper", description: "Explain code, find bugs, or write tests.", category: "Development", icon: "Code" },
      { id: "3", title: "Document Summarizer", description: "Extract key points from PDFs or long text.", category: "Research", icon: "BookOpen" },
      { id: "4", title: "Task Automator", description: "Create workflow pipelines with steps.", category: "Automation", icon: "Cpu" }
    ]);
  });

  // Mock Statistics (Initial Fallback)
  app.get("/api/usage/stats", (req, res) => {
    res.json({
      wordsGenerated: 14200,
      wordsLimit: 50000,
      requestsCount: 142,
      requestsLimit: 500,
      activeAgents: 3,
      recentActivity: [
        { id: "a1", action: "Generated blog post", date: "2 hours ago", status: "Success" },
        { id: "a2", action: "Refactored React component", date: "5 hours ago", status: "Success" },
        { id: "a3", action: "Summarized user_feedback.pdf", date: "Yesterday", status: "Success" }
      ]
    });
  });

  // MODULE 2: AI Planner
  app.post("/api/ai/plan-goal", async (req, res) => {
    const { goal } = req.body;
    if (!goal) {
      return res.status(400).json({ error: "Goal parameter is required" });
    }

    if (!aiKey) {
      // Fallback response for missing API Key to ensure the UI still functions perfectly
      return res.json({
        goal,
        dailyPlan: [
          "Define startup core value proposition and create landing page draft.",
          "Identify and document primary target audience segment and keywords.",
          "Set up Git repository, install boilerplate packages, and verify deployment."
        ],
        weeklyPlan: [
          "Draft UI mockups for core features and conduct user interviews with prototypes.",
          "Integrate backend storage schemas and establish basic authentication logic."
        ],
        monthlyPlan: [
          "Perform beta launch to first 50 users and gather detailed event logs.",
          "Analyze product analytics, squash top critical bugs, and optimize marketing pipelines."
        ],
        estTime: "4-6 Weeks",
        difficulty: "Medium",
        resources: [
          "Google AI Studio Gemini Documentation",
          "Firebase Firestore Security Rules Guide",
          "Tailwind UI components reference library"
        ],
        milestones: [
          "Core MVP built and running on dev container (Day 15)",
          "Beta feedback integrated with 95% crash-free rate (Day 30)"
        ],
        riskAnalysis: "Resource constraints and potential scopes expansion are major risks. Mitigate by prioritizing strict MVP feature limits."
      });
    }

    try {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: `Create a structured productivity execution plan for this goal: "${goal}".
        Respond ONLY with a valid JSON object matching this structure (no markdown, no backticks, no other text):
        {
          "goal": "the goal name",
          "dailyPlan": ["step 1", "step 2", "step 3"],
          "weeklyPlan": ["week 1 plan", "week 2 plan"],
          "monthlyPlan": ["month 1 focus", "month 2 focus"],
          "estTime": "estimated duration (e.g. 3 Weeks)",
          "difficulty": "Easy, Medium, Hard, or Expert",
          "resources": ["resource link or name 1", "resource 2"],
          "milestones": ["milestone 1", "milestone 2"],
          "riskAnalysis": "a short summary of risks and mitigations"
        }`
      });

      const text = response.text || "{}";
      // Clean markdown block wrappers if model ignores instructions
      const cleanJson = text.replace(/```json/gi, "").replace(/```/g, "").trim();
      res.json(JSON.parse(cleanJson));
    } catch (err: any) {
      console.error("Gemini Goal Plan API Error:", err);
      res.status(500).json({ error: err.message || "Failed to generate goal plan" });
    }
  });

  // MODULE 3: AI Schedule / Calendar Organizer
  app.post("/api/ai/suggest-schedule", async (req, res) => {
    const { tasks } = req.body; // Array of task titles/durations
    if (!tasks || !Array.isArray(tasks)) {
      return res.status(400).json({ error: "Tasks array is required" });
    }

    if (!aiKey) {
      return res.json({
        suggestions: tasks.map((t, idx) => ({
          taskTitle: typeof t === 'string' ? t : t.title || "Task",
          bestTime: `${9 + (idx * 2)}:00 AM`,
          justification: "Assigned early to optimize cognitive energy limits."
        }))
      });
    }

    try {
      const prompt = `Below is a list of tasks. Recommend the best time of day to schedule each task to maximize focus and cognitive efficiency.
      Tasks: ${JSON.stringify(tasks)}
      Respond strictly with a valid JSON array of objects (no markdown, no backticks, no other text) like:
      [
        { "taskTitle": "task 1 title", "bestTime": "10:00 AM", "justification": "why this time is perfect" }
      ]`;

      const response = await ai.models.generateContent({
        model: modelName,
        contents: prompt
      });

      const cleanJson = (response.text || "[]").replace(/```json/gi, "").replace(/```/g, "").trim();
      res.json(JSON.parse(cleanJson));
    } catch (err: any) {
      console.error("Gemini Suggest Schedule API Error:", err);
      res.status(500).json({ error: err.message || "Failed to generate schedule suggestion" });
    }
  });

  // MODULE 8: AI Knowledge Base Assistant
  app.post("/api/ai/doc-analyze", async (req, res) => {
    const { docTitle, docContent, query } = req.body;
    if (!docTitle || !docContent) {
      return res.status(400).json({ error: "docTitle and docContent are required" });
    }

    if (!aiKey) {
      return res.json({
        summary: `This is a simulated analysis of "${docTitle}". The document contains content about productivity workflows and systems automation.`,
        actionItems: [
          "Map initial triggers to correct pipeline endpoints.",
          "Check firestore security rules to guarantee data encapsulation.",
          "Verify visual layout sizes against mobile viewport parameters."
        ],
        answer: query ? `Answering query "${query}": This is the sandbox reply explaining that FlowMind AI works perfectly offline and can be upgraded with a Gemini API key for live cognitive answers.` : undefined
      });
    }

    try {
      let prompt = "";
      if (query) {
        prompt = `You are a cognitive knowledge assistant. Below is the content of document "${docTitle}":
        ---
        ${docContent}
        ---
        The user has this question about the document: "${query}".
        Answer the question accurately, in clear markdown, referencing relevant details from the text. Keep it brief.`;
      } else {
        prompt = `You are a cognitive knowledge assistant. Below is the content of document "${docTitle}":
        ---
        ${docContent}
        ---
        Generate:
        1. A brief summary of this document (2-3 sentences)
        2. A list of 3 actionable items extracted from the content.
        Respond STRICTLY with a valid JSON object matching this structure (no markdown, no backticks):
        {
          "summary": "the summary text here",
          "actionItems": ["action item 1", "action item 2", "action item 3"]
        }`;
      }

      const response = await ai.models.generateContent({
        model: modelName,
        contents: prompt
      });

      const text = response.text || "";
      if (query) {
        res.json({ answer: text });
      } else {
        const cleanJson = text.replace(/```json/gi, "").replace(/```/g, "").trim();
        res.json(JSON.parse(cleanJson));
      }
    } catch (err: any) {
      console.error("Gemini Doc Analyze API Error:", err);
      res.status(500).json({ error: err.message || "Failed to analyze document" });
    }
  });

  // MODULE 4: Weekly Insights Generator
  app.post("/api/ai/weekly-insights", async (req, res) => {
    const { completedTasksCount, activeProjectsCount, focusHours } = req.body;

    if (!aiKey) {
      return res.json({
        insights: [
          "Outstanding velocity! You have completed multiple tasks this week.",
          "Try dedicating high-priority morning blocks to complex project milestones.",
          "Your current productivity index is highly optimized. Keep up the momentum!"
        ]
      });
    }

    try {
      const prompt = `Generate 3 personalized, actionable productivity insights for a user who completed ${completedTasksCount || 5} tasks, has ${activeProjectsCount || 2} active projects, and recorded ${focusHours || 12} focus hours this week.
      Respond strictly with a JSON array of strings (no markdown, no backticks):
      ["insight 1", "insight 2", "insight 3"]`;

      const response = await ai.models.generateContent({
        model: modelName,
        contents: prompt
      });

      const cleanJson = (response.text || "[]").replace(/```json/gi, "").replace(/```/g, "").trim();
      res.json(JSON.parse(cleanJson));
    } catch (err: any) {
      console.error("Gemini Weekly Insights API Error:", err);
      res.status(500).json({ error: err.message || "Failed to generate weekly insights" });
    }
  });

  // NEW MODULE 1: Specialized Agent Chat Endpoint
  app.post("/api/ai/agent-chat", async (req, res) => {
    const { agentName, agentInstructions, userMessage, memoryContext, chatHistory } = req.body;
    if (!userMessage) {
      return res.status(400).json({ error: "userMessage is required" });
    }

    if (!aiKey) {
      return res.json({
        response: `[DEMO MODE: ${agentName}] I received your message: "${userMessage}". Since the Gemini API key is not configured, I'm responding using local simulation instructions. My guidelines say: "${agentInstructions?.slice(0, 100)}...". I also remember that: "${memoryContext || "no active memory"}".`
      });
    }

    try {
      const contextPrompt = `You are ${agentName}, a specialized cognitive agent. 
      Your instructions are: "${agentInstructions}". 
      Here is your long-term memories/preferences context: "${memoryContext || "None"}".
      
      Here is the recent conversation history:
      ${(chatHistory || []).map((msg: any) => `${msg.sender === 'user' ? 'User' : 'Agent'}: ${msg.text}`).join('\n')}
      
      User Message: "${userMessage}"
      
      Provide a highly detailed, professional response aligned with your agent identity, capabilities, and goals.`;

      const response = await ai.models.generateContent({
        model: modelName,
        contents: contextPrompt
      });

      res.json({ response: response.text || "" });
    } catch (err: any) {
      console.error("Gemini Agent Chat API Error:", err);
      res.status(500).json({ error: err.message || "Agent chat execution failed" });
    }
  });

  // NEW MODULE 2: Multi-Agent Collaboration Simulation & Generation
  app.post("/api/ai/agent-collab", async (req, res) => {
    const { taskDescription } = req.body;
    if (!taskDescription) {
      return res.status(400).json({ error: "taskDescription is required" });
    }

    if (!aiKey) {
      return res.json({
        timeline: [
          { agent: "Research Agent", thought: "Analyzing task scope and locating core sources.", status: "completed", duration: "1.2s" },
          { agent: "Business Agent", thought: "Formulating business strategy models and prioritizing value streams.", status: "completed", duration: "1.5s" },
          { agent: "Writing Agent", thought: "Drafting formal reports, executive brief, and editing tone.", status: "completed", duration: "1.1s" },
          { agent: "Coding Agent", thought: "Translating architecture specs into clean modular code structures.", status: "completed", duration: "2.1s" },
          { agent: "Productivity Agent", thought: "Structuring daily timelines, key milestone checklists, and risk charts.", status: "completed", duration: "0.9s" }
        ],
        finalResult: `### Enterprise Collaboration Strategy for: "${taskDescription}"
        
1. **Research Discovery** (Research Agent):
   - Located key customer segment requirements and analyzed competitive trends.
   
2. **Value Stream Strategy** (Business Agent):
   - Structured premium ROI goals and mapped visual pricing tiers.
   
3. **Draft Executive Brief** (Writing Agent):
   - Authored formal layout draft focusing on high-converting value propositions.
   
4. **Technical Architecture Code** (Coding Agent):
   - Formulated robust schema models and encapsulated CRUD state handlers.
   
5. **Timeline Milestones** (Productivity Agent):
   - Divided workflow into 3 sprint cycles with risk mitigation plans.`,
        progress: 100
      });
    }

    try {
      const prompt = `Develop a multi-agent collaborative execution plan to accomplish this enterprise task: "${taskDescription}".
      The participating agents are: Research Agent, Business Agent, Writing Agent, Coding Agent, and Productivity Agent.
      
      You must respond with a valid JSON object matching this structure:
      {
        "timeline": [
          { "agent": "Research Agent", "thought": "Briefly describe research task", "status": "completed", "duration": "1.1s" },
          { "agent": "Business Agent", "thought": "Briefly describe business strategy", "status": "completed", "duration": "1.4s" },
          { "agent": "Writing Agent", "thought": "Briefly describe writing execution", "status": "completed", "duration": "0.9s" },
          { "agent": "Coding Agent", "thought": "Briefly describe coding execution", "status": "completed", "duration": "1.8s" },
          { "agent": "Productivity Agent", "thought": "Briefly describe project scheduling", "status": "completed", "duration": "0.7s" }
        ],
        "finalResult": "A detailed, beautiful markdown report compiling the joint output of all 5 agents, with clear headers and professional structure.",
        "progress": 100
      }`;

      const response = await ai.models.generateContent({
        model: modelName,
        contents: prompt
      });

      const cleanJson = (response.text || "{}").replace(/```json/gi, "").replace(/```/g, "").trim();
      res.json(JSON.parse(cleanJson));
    } catch (err: any) {
      console.error("Gemini Agent Collaboration API Error:", err);
      res.status(500).json({ error: err.message || "Failed to execute agent collaboration" });
    }
  });

  // NEW MODULE 9: Presentation Outline & Slide Generator
  app.post("/api/ai/presentation-generate", async (req, res) => {
    const { topic } = req.body;
    if (!topic) {
      return res.status(400).json({ error: "topic is required" });
    }

    if (!aiKey) {
      return res.json({
        topic,
        outline: [
          "Slide 1: Executive Keynotes",
          "Slide 2: Core Problem Definition & Market Fit",
          "Slide 3: Proposed Architecture Solution",
          "Slide 4: Financial Trajectory & ROI Projections",
          "Slide 5: Execution Roadmaps & Deliverables"
        ],
        slides: [
          {
            slideNum: 1,
            title: "Executive Keynotes",
            bulletPoints: [
              "Welcome stakeholders to FlowMind presentation",
              "Enabling automated daily workflows in single dashboard view",
              "Integrating modern cognitive artificial intelligence seamlessly"
            ],
            speakerNotes: "Welcome everyone. Today we are launching the next phase of FlowMind OS.",
            iconName: "Sparkles"
          },
          {
            slideNum: 2,
            title: "Core Problem Definition & Market Fit",
            bulletPoints: [
              "Information siloed across 10 disconnected browser tabs",
              "No long term contextual memory across different task agents",
              "Manual RAG setup requires expensive infrastructure configuration"
            ],
            speakerNotes: "The biggest bottleneck facing enterprise teams today is context fragmentation.",
            iconName: "AlertCircle"
          },
          {
            slideNum: 3,
            title: "Proposed Architecture Solution",
            bulletPoints: [
              "Unified client workspace with encapsulated local memory states",
              "Drag-and-drop workflow automations with instant summary triggers",
              "Secure role-based controls with Firestore cloud sync"
            ],
            speakerNotes: "Our proposed solution encapsulates task boards, calendars, document QA, and agent execution paths into one hub.",
            iconName: "Layers"
          },
          {
            slideNum: 4,
            title: "Financial Trajectory & ROI Projections",
            bulletPoints: [
              "Saves an average of 14 focus hours per user weekly",
              "Reduces documentation lookup costs by up to 45%",
              "Boosts sprint completion rates with automatic AI planners"
            ],
            speakerNotes: "These efficiencies translate directly into massive cost savings.",
            iconName: "BarChart2"
          },
          {
            slideNum: 5,
            title: "Execution Roadmaps & Deliverables",
            bulletPoints: [
              "Phase 1: Roll out multi-agent chat and RAG collections",
              "Phase 2: Integrate secure administrative monitoring analytics",
              "Phase 3: Launch visual timeline schedules and task board sync"
            ],
            speakerNotes: "Let's align on these milestones for the next quarter. I'm happy to answer any questions.",
            iconName: "ArrowRight"
          }
        ]
      });
    }

    try {
      const prompt = `Generate a comprehensive presentation structure about: "${topic}".
      Provide exactly 5 highly structured, distinct slides.
      
      You must respond strictly with a valid JSON object matching this structure (no markdown, no backticks, no other text):
      {
        "topic": "topic name",
        "outline": ["Slide 1 title", "Slide 2 title", "Slide 3 title", "Slide 4 title", "Slide 5 title"],
        "slides": [
          {
            "slideNum": 1,
            "title": "Slide Title",
            "bulletPoints": ["bullet 1", "bullet 2", "bullet 3"],
            "speakerNotes": "Brief speaker notes text here",
            "iconName": "Sparkles or AlertCircle or Layers or BarChart2 or ArrowRight"
          }
        ]
      }`;

      const response = await ai.models.generateContent({
        model: modelName,
        contents: prompt
      });

      const cleanJson = (response.text || "{}").replace(/```json/gi, "").replace(/```/g, "").trim();
      res.json(JSON.parse(cleanJson));
    } catch (err: any) {
      console.error("Gemini Presentation Generate API Error:", err);
      res.status(500).json({ error: err.message || "Failed to generate presentation" });
    }
  });

  // NEW MODULE 8: AI Report Generator
  app.post("/api/ai/report-generate", async (req, res) => {
    const { title, type, keywords } = req.body;
    if (!title || !type) {
      return res.status(400).json({ error: "title and type are required" });
    }

    if (!aiKey) {
      return res.json({
        content: `# Executive Cognitive Report: ${title}
        
## 1. Executive Summary
This professional report is compiled using FlowMind's advanced document generation engine. It addresses core goals related to **${keywords || "general productivity"}** and outlines strategic recommendations for teams.

## 2. Market Trend Analysis & Analysis Parameters
* Enforces structural security to guarantee enterprise safety.
* Organizes files into distinct, searchable cognitive directories.
* Promotes deep focal blocks using integrated Pomodoro mechanisms.

## 3. Findings & Recommendations
Based on the current input keywords, we recommend initiating a quarterly review of task progress and deploying RAG pipelines to streamline internal data queries.`
      });
    }

    try {
      const prompt = `Write a comprehensive, professional, highly-detailed report titled: "${title}".
      Report Type: ${type}
      Keywords/Focus: ${keywords || "None provided"}
      
      Format the output beautifully in clean markdown, with a formal title, multiple distinct numbered subheadings, detailed bullet points, and highly professional language. Provide a thorough, 3-to-4 paragraph layout.`;

      const response = await ai.models.generateContent({
        model: modelName,
        contents: prompt
      });

      res.json({ content: response.text || "" });
    } catch (err: any) {
      console.error("Gemini Report Generate API Error:", err);
      res.status(500).json({ error: err.message || "Failed to generate report" });
    }
  });

  // Vite development middleware
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[FlowMind AI] Server running on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start full-stack server", err);
});
