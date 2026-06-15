import express from "express";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini API client if API key is present
const geminiApiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;
if (geminiApiKey) {
  try {
    ai = new GoogleGenAI({
      apiKey: geminiApiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  } catch (error) {
    console.error("Failed to initialize GoogleGenAI client:", error);
  }
}

// Database directory & file configuration
const DATA_DIR = path.join(__dirname, "data");
const DB_FILE = path.join(DATA_DIR, "portfolio.json");

// Structure of our JSON storage database
interface PortfolioDB {
  config: {
    name: string;
    title: string;
    bio: string;
    email: string;
    github: string;
    linkedin: string;
    passcode: string;
    customPrompt: string;
  };
  projects: Array<{
    id: string;
    title: string;
    description: string;
    category: string;
    techStack: string[];
    liveUrl?: string;
    githubUrl?: string;
    featured: boolean;
  }>;
  skills: Array<{
    id: string;
    name: string;
    category: "frontend" | "backend" | "database" | "other";
    level: number;
  }>;
  experiences: Array<{
    id: string;
    role: string;
    company: string;
    duration: string;
    description: string;
    type: "work" | "education";
  }>;
  messages: Array<{
    id: string;
    senderName: string;
    senderEmail: string;
    content: string;
    timestamp: number;
  }>;
}

// Ensure database file and directories exist with clean seed data
function initializeDatabase() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (!fs.existsSync(DB_FILE)) {
    const seedData: PortfolioDB = {
      config: {
        name: "Shiva Sonu",
        title: "Full-Stack Engineer & AI Craftsman",
        bio: "Hi, I'm Shiva! I design and build robust full-stack platforms, engineering intelligent AI systems and highly tactical web applications with flawless UI micro-interactions.",
        email: "shivasonu974@gmail.com",
        github: "https://github.com/shivasonu974",
        linkedin: "https://linkedin.com/in/shivasonu974",
        passcode: "admin123",
        customPrompt: "You are the AI Assistant representing Shiva Sonu, a skilled Full-Stack Engineer. Answer questions about Shiva's credentials, project portfolio, skills, and work history. Be professional, direct, friendly, and speak in the first person singular (e.g. 'I built DevFlow because...'). Keep answers concise and strictly accurate based on Shiva's actual portfolio data."
      },
      projects: [
        {
          id: "proj_1",
          title: "DevFlow: Smart Code Hub",
          description: "An AI-powered workspace organizer that integrates with task managers to index repositories, prioritize tickets, and generate smart markdown summaries of developer progress.",
          category: "AI & Full-Stack",
          techStack: ["React", "Express", "Node.js", "Gemini API", "Tailwind CSS"],
          liveUrl: "https://github.com",
          githubUrl: "https://github.com",
          featured: true
        },
        {
          id: "proj_2",
          title: "Aura: Collaborative Board",
          description: "Real-time vector whiteboarding workspace supporting visual diagram exports, live cursor presence, shape grouping, and infinite responsive grids.",
          category: "Frontend engineering",
          techStack: ["React", "TypeScript", "Vite", "Canvas API", "Lucide React"],
          liveUrl: "https://github.com",
          githubUrl: "https://github.com",
          featured: true
        },
        {
          id: "proj_3",
          title: "QuantJS: Interactive Finance Dashboard",
          description: "A fast data visualization analytics pipeline mapping mock financial aggregates, complete with customized multi-axis charting, spreadsheet imports, and trend reporting models.",
          category: "Data Visualization",
          techStack: ["React", "Recharts", "Express", "D3.js", "Tailwind CSS"],
          liveUrl: "https://github.com",
          githubUrl: "https://github.com",
          featured: false
        }
      ],
      skills: [
        { id: "sk_1", name: "React / Next.js", category: "frontend", level: 95 },
        { id: "sk_2", name: "TypeScript", category: "frontend", level: 90 },
        { id: "sk_3", name: "Tailwind CSS & Motion", category: "frontend", level: 95 },
        { id: "sk_4", name: "Node.js / Express", category: "backend", level: 88 },
        { id: "sk_5", name: "Python / FastAPI", category: "backend", level: 80 },
        { id: "sk_6", name: "PostgreSQL & SQLite", category: "database", level: 85 },
        { id: "sk_7", name: "MongoDB & Cloud Firestore", category: "database", level: 82 },
        { id: "sk_8", name: "Google GenAI SDK Integration", category: "other", level: 92 },
        { id: "sk_9", name: "System Architecture Design", category: "other", level: 85 }
      ],
      experiences: [
        {
          id: "exp_1",
          role: "Senior Full-Stack Engineer",
          company: "Nexus AI Solutions",
          duration: "2024 - Present",
          description: "Architected micro-frontends and robust data pipelines. Led development on responsive developer tooling and deployed high-traffic node services. Integrated smart model logic boosting team throughput by 40%.",
          type: "work"
        },
        {
          id: "exp_2",
          role: "Software Engineer",
          company: "Buildlabs Studio",
          duration: "2022 - 2024",
          description: "Authored fluid components, reduced client load times by 25% via visual lazy-loading, and implemented local offline fallback repositories on mobile web-views.",
          type: "work"
        },
        {
          id: "exp_3",
          role: "B.S. in Computer Science",
          company: "Tech State University",
          duration: "2018 - 2022",
          description: "Specialized in software-engineering principles, systems architecture, and web development. Graduate assistant for frontend web development labs.",
          type: "education"
        }
      ],
      messages: [
        {
          id: "msg_init",
          senderName: "Jessica Lin (Product Manager)",
          senderEmail: "jessica@example.com",
          content: "Hi Alex, I was deeply impressed with your DevFlow project. We have an opening for a Senior Engineer with Gemini integration skills in our group. Let's schedule a brief sync!",
          timestamp: 1781290000000
        }
      ]
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(seedData, null, 2), "utf8");
    console.log("Database initialized with seed data at", DB_FILE);
  }
}

initializeDatabase();

// Middleware helper to read and write database
function getDB(): PortfolioDB {
  try {
    const raw = fs.readFileSync(DB_FILE, "utf8");
    return JSON.parse(raw);
  } catch (e) {
    console.error("Error reading DB file:", e);
    // If corruption happens, reinitialize
    fs.unlinkSync(DB_FILE);
    initializeDatabase();
    const raw = fs.readFileSync(DB_FILE, "utf8");
    return JSON.parse(raw);
  }
}

function writeDB(data: PortfolioDB) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf8");
}

// Passcode auth checking helper
function checkAuth(req: express.Request): boolean {
  const passcode = req.headers["x-admin-passcode"] || req.body?.passcode;
  const db = getDB();
  return passcode === db.config.passcode;
}

// Helper to extract username from github URL
function extractUsername(githubUrl: string): string {
  if (!githubUrl) return "shivasonu974";
  const cleaned = githubUrl.trim().replace(/\/$/, ""); 
  const parts = cleaned.split("/");
  return parts[parts.length - 1] || "shivasonu974";
}

// GitHub API memory caching to prevent rate-limit blocks
interface CacheEntry<T> {
  data: T;
  timestamp: number;
}
const profileCache: Record<string, CacheEntry<any>> = {};
const reposCache: Record<string, CacheEntry<any[]>> = {};
const CACHE_TTL = 15 * 60 * 1000; // Cache TTL is 15 minutes

// API Routes

// GitHub Profile endpoint
app.get("/api/github/profile", async (req, res) => {
  const db = getDB();
  const username = extractUsername(db.config.github);
  const now = Date.now();

  if (profileCache[username] && (now - profileCache[username].timestamp < CACHE_TTL)) {
    res.json(profileCache[username].data);
    return;
  }

  try {
    const response = await fetch(`https://api.github.com/users/${username}`, {
      headers: {
        "User-Agent": "aistudio-build-shiva-portfolio",
        "Accept": "application/vnd.github.v3+json"
      }
    });
    if (!response.ok) {
      throw new Error(`GitHub Profile API returned status ${response.status}`);
    }
    const data = await response.json();
    const cleanProfile = {
      username: data.login,
      name: data.name || data.login,
      avatarUrl: data.avatar_url,
      bio: data.bio || "",
      publicRepos: data.public_repos,
      followers: data.followers,
      following: data.following,
      location: data.location || "",
      blog: data.blog || "",
      htmlUrl: data.html_url,
    };
    profileCache[username] = { data: cleanProfile, timestamp: now };
    res.json(cleanProfile);
  } catch (err: any) {
    console.error("GitHub profile fetch proxy failed:", err.message);
    res.json({
      username,
      name: db.config.name,
      avatarUrl: `https://avatars.githubusercontent.com/u/148538965?v=4`,
      bio: db.config.bio,
      publicRepos: 15,
      followers: 8,
      following: 10,
      location: "San Francisco, CA",
      blog: "https://github.com/" + username,
      htmlUrl: "https://github.com/" + username,
      isFallback: true
    });
  }
});

// GitHub Repositories endpoint
app.get("/api/github/repos", async (req, res) => {
  const db = getDB();
  const username = extractUsername(db.config.github);
  const now = Date.now();

  if (reposCache[username] && (now - reposCache[username].timestamp < CACHE_TTL)) {
    res.json(reposCache[username].data);
    return;
  }

  try {
    const response = await fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=30`, {
      headers: {
        "User-Agent": "aistudio-build-shiva-portfolio",
        "Accept": "application/vnd.github.v3+json"
      }
    });
    if (!response.ok) {
      throw new Error(`GitHub Repos API returned status ${response.status}`);
    }
    const data = (await response.json()) as any[];
    
    const repos = data
      .filter((repo: any) => !repo.fork)
      .map((repo: any) => ({
        id: String(repo.id),
        title: repo.name,
        description: repo.description || "Public repository fetched directly from active GitHub source.",
        category: "GitHub Repository",
        techStack: repo.language ? [repo.language] : ["JavaScript"],
        liveUrl: repo.homepage || "",
        githubUrl: repo.html_url,
        stars: repo.stargazers_count,
        forks: repo.forks_count,
        updatedAt: repo.updated_at,
        size: repo.size,
      }));

    reposCache[username] = { data: repos, timestamp: now };
    res.json(repos);
  } catch (err: any) {
    console.error("GitHub repos fetch proxy failed:", err.message);
    res.json([
      {
        id: "gh_fall_1",
        title: "smart-ai-agent-framework",
        description: "Pluggable autonomous execution blocks integrating the modern Google Gemini API with native state engines.",
        category: "GitHub Repository",
        techStack: ["TypeScript", "Node.js"],
        githubUrl: `https://github.com/${username}`,
        stars: 3,
        forks: 1,
        isFallback: true
      },
      {
        id: "gh_fall_2",
        title: "portfolio-space-engine",
        description: "This full-stack developer portfolio application with background Express services and interactive chatbot controls.",
        category: "GitHub Repository",
        techStack: ["React", "TypeScript", "Tailwind"],
        githubUrl: `https://github.com/${username}`,
        stars: 1,
        forks: 0,
        isFallback: true
      }
    ]);
  }
});

// 1. Get entire public portfolio configuration (omitting passcode)
app.get("/api/portfolio", (req, res) => {
  const db = getDB();
  const publicConfig = { ...db.config, passcode: undefined };
  res.json({
    config: publicConfig,
    projects: db.projects,
    skills: db.skills,
    experiences: db.experiences
  });
});

// 2. Verify admin passcode
app.post("/api/verify-passcode", (req, res) => {
  const { passcode } = req.body;
  if (!passcode) {
    res.status(400).json({ success: false, error: "Passcode is required" });
    return;
  }
  const db = getDB();
  const matches = passcode === db.config.passcode;
  res.json({ success: matches });
});

// 3. Update public config (requires auth)
app.post("/api/portfolio/config", (req, res) => {
  if (!checkAuth(req)) {
    res.status(401).json({ error: "Unauthorized passcode" });
    return;
  }
  const { name, title, bio, email, github, linkedin, passcode, customPrompt } = req.body;
  const db = getDB();

  db.config = {
    name: name || db.config.name,
    title: title || db.config.title,
    bio: bio || db.config.bio,
    email: email || db.config.email,
    github: github || db.config.github,
    linkedin: linkedin || db.config.linkedin,
    passcode: passcode || db.config.passcode, // Update passcode if provided
    customPrompt: customPrompt || db.config.customPrompt
  };

  writeDB(db);
  const publicConfig = { ...db.config, passcode: undefined };
  res.json({ success: true, config: publicConfig });
});

// 4. CRUD Projects
app.post("/api/projects", (req, res) => {
  if (!checkAuth(req)) {
    res.status(401).json({ error: "Unauthorized passcode" });
    return;
  }
  const { project } = req.body;
  if (!project) {
    res.status(400).json({ error: "Project data is required" });
    return;
  }

  const db = getDB();
  const existingIndex = db.projects.findIndex((p) => p.id === project.id);

  if (existingIndex > -1) {
    // Update existing project
    db.projects[existingIndex] = {
      ...db.projects[existingIndex],
      ...project
    };
  } else {
    // Add new project
    const newProject = {
      ...project,
      id: "proj_" + Date.now()
    };
    db.projects.push(newProject);
  }

  writeDB(db);
  res.json({ success: true, projects: db.projects });
});

app.delete("/api/projects/:id", (req, res) => {
  if (!checkAuth(req)) {
    res.status(401).json({ error: "Unauthorized passcode" });
    return;
  }
  const { id } = req.params;
  const db = getDB();
  db.projects = db.projects.filter((p) => p.id !== id);
  writeDB(db);
  res.json({ success: true, projects: db.projects });
});

// 5. CRUD Skills
app.post("/api/skills", (req, res) => {
  if (!checkAuth(req)) {
    res.status(401).json({ error: "Unauthorized passcode" });
    return;
  }
  const { skill } = req.body;
  if (!skill) {
    res.status(400).json({ error: "Skill data is required" });
    return;
  }

  const db = getDB();
  const existingIndex = db.skills.findIndex((s) => s.id === skill.id);

  if (existingIndex > -1) {
    db.skills[existingIndex] = {
      ...db.skills[existingIndex],
      ...skill,
      level: Number(skill.level)
    };
  } else {
    const newSkill = {
      ...skill,
      id: "sk_" + Date.now(),
      level: Number(skill.level)
    };
    db.skills.push(newSkill);
  }

  writeDB(db);
  res.json({ success: true, skills: db.skills });
});

app.delete("/api/skills/:id", (req, res) => {
  if (!checkAuth(req)) {
    res.status(401).json({ error: "Unauthorized passcode" });
    return;
  }
  const { id } = req.params;
  const db = getDB();
  db.skills = db.skills.filter((s) => s.id !== id);
  writeDB(db);
  res.json({ success: true, skills: db.skills });
});

// 6. CRUD Experiences
app.post("/api/experiences", (req, res) => {
  if (!checkAuth(req)) {
    res.status(401).json({ error: "Unauthorized passcode" });
    return;
  }
  const { experience } = req.body;
  if (!experience) {
    res.status(400).json({ error: "Experience data is required" });
    return;
  }

  const db = getDB();
  const existingIndex = db.experiences.findIndex((e) => e.id === experience.id);

  if (existingIndex > -1) {
    db.experiences[existingIndex] = {
      ...db.experiences[existingIndex],
      ...experience
    };
  } else {
    const newExperience = {
      ...experience,
      id: "exp_" + Date.now()
    };
    db.experiences.push(newExperience);
  }

  writeDB(db);
  res.json({ success: true, experiences: db.experiences });
});

app.delete("/api/experiences/:id", (req, res) => {
  if (!checkAuth(req)) {
    res.status(401).json({ error: "Unauthorized passcode" });
    return;
  }
  const { id } = req.params;
  const db = getDB();
  db.experiences = db.experiences.filter((e) => e.id !== id);
  writeDB(db);
  res.json({ success: true, experiences: db.experiences });
});

// 7. Contact Messages
app.post("/api/contact", (req, res) => {
  const { senderName, senderEmail, content } = req.body;
  if (!senderName || !senderEmail || !content) {
    res.status(400).json({ error: "Sender name, email and message content are required" });
    return;
  }

  const db = getDB();
  const newMessage = {
    id: "msg_" + Date.now(),
    senderName,
    senderEmail,
    content,
    timestamp: Date.now()
  };

  db.messages.unshift(newMessage); // Keep list descending
  writeDB(db);
  res.json({ success: true, message: "Thank you! Your message was saved on the server database successfully." });
});

// Admin endpoint to get messages (requires passcode)
app.post("/api/messages", (req, res) => {
  if (!checkAuth(req)) {
    res.status(401).json({ error: "Unauthorized passcode" });
    return;
  }
  const db = getDB();
  res.json({ messages: db.messages });
});

// Admin endpoint to delete a message
app.delete("/api/messages/:id", (req, res) => {
  if (!checkAuth(req)) {
    res.status(401).json({ error: "Unauthorized passcode" });
    return;
  }
  const { id } = req.params;
  const db = getDB();
  db.messages = db.messages.filter((m) => m.id !== id);
  writeDB(db);
  res.json({ success: true, messages: db.messages });
});

// 8. Gemini Chat Helper Proxy
app.post("/api/chat", async (req, res) => {
  const { message, history } = req.body;
  if (!message) {
    res.status(400).json({ error: "User message is empty" });
    return;
  }

  const db = getDB();
  const skillsListStr = db.skills.map((s) => `- ${s.name} (${s.category}, level: ${s.level}%)`).join("\n");
  const projectsListStr = db.projects.map((p) => `- **${p.title}** Category: ${p.category}. Tech: ${p.techStack.join(", ")}. Description: ${p.description}`).join("\n");
  const expListStr = db.experiences.map((e) => `- **${e.role}** at ${e.company} (${e.duration}). Details: ${e.description}`).join("\n");

  const systemInstructions = `
${db.config.customPrompt}

ABOUT ALEX MORGAN:
- Full Name: ${db.config.name}
- Profession: ${db.config.title}
- Email: ${db.config.email}
- GitHub: ${db.config.github}
- LinkedIn: ${db.config.linkedin}
- Short Biography: ${db.config.bio}

SKILLS PATHWAY:
${skillsListStr}

KEY COMPLETED PROJECTS:
${projectsListStr}

WORK & ACADEMIC BACKPLANE CHRONIQUE:
${expListStr}

IMPORTANT RESPONSE INSTRUCTIONS:
- Directly answer questions. Avoid talking about folders, code paths, JSON databases, or configuration objects.
- Keep responses relatively brief (1-3 small paragraphs), clear, highly articulate and friendly.
- If they ask how to contact you, offer your email: ${db.config.email}.
- If the visitor types about topics completely unrelated to your portfolio or soft-skills/engineering queries, politely guide them back to asking about Alex's portfolio, experiences, and career capabilities.
`;

  if (!ai) {
    // If Gemini client is not initialized due to missing key, return a smart default mock response from the server mimicking the persona
    res.json({
      reply: `[AI Portfolio Agent Mode: Offline / Key Setup Required]` +
             `\n\nHello! I am ${db.config.name}'s AI Agent. While the full live Gemini API connection is being initialized with your GEMINI_API_KEY secret, here is a concise answer using my local cached database profile:` +
             `\n\nI specialize in ${db.config.title}. I have built core projects like ${db.projects.map(p => p.title).join(", ")}, specializing in ${db.skills.slice(0,4).map(s => s.name).join(", ")}. Contact me at ${db.config.email} for partnerships!`
    });
    return;
  }

  try {
    // Format conversation history into contents format required by @google/genai SDK
    // It takes chat history as array of objects or strings, let's map it:
    // With chats.create we can preserve session, or we can use models.generateContent with current query and context.
    // Let's use simple prompt construction orchats block. Let's do generateContent with conversational prompt:
    const chatHistoryContext = history && history.length > 0 
      ? history.map((h: any) => `${h.sender === 'user' ? 'Visitor' : 'AI Assistant'}: ${h.text}`).join("\n") + `\nVisitor: ${message}`
      : `Visitor: ${message}`;

    const promptText = `
Below is the conversation with the Visitor. Please generate a response matching your system persona:

${chatHistoryContext}

AI Assistant:`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
      config: {
        systemInstruction: systemInstructions,
        temperature: 0.7,
      },
    });

    const reply = response.text || "I was unable to formulate a response at this moment. Please double check our portfolio details!";
    res.json({ reply });
  } catch (error: any) {
    console.error("Gemini API server failure:", error);
    res.status(500).json({ 
      error: "Failed to fetch response from Gemini API service. Please make sure the GEMINI_API_KEY is configured under Settings > Secrets.",
      reply: `Hi there! I encountered a service communication error. Details: ${error.message || "Unknown API Connection issue"}`
    });
  }
});

// Vite server setup for development or static server for production
async function startServer() {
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
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
