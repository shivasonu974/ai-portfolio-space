import React, { useState } from "react";
import { Lock, Unlock, Settings, MessageSquare, Trash, Plus, Pencil, Save, X, Sparkles, Check, ChevronRight } from "lucide-react";
import { Project, Skill, Experience, Message, PortfolioConfig } from "../types";

interface AdminPanelProps {
  portfolioConfig: PortfolioConfig;
  projects: Project[];
  skills: Skill[];
  experiences: Experience[];
  messages: Message[];
  onReload: () => void;
}

export default function AdminPanel({
  portfolioConfig,
  projects,
  skills,
  experiences,
  messages,
  onReload
}: AdminPanelProps) {
  const [passcode, setPasscode] = useState<string>("");
  const [isAuthorized, setIsAuthorized] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Active Admin Sub-tab
  const [activeSubTab, setActiveSubTab] = useState<"config" | "projects" | "skills" | "experiences" | "inbox">("config");

  // Editing structures
  const [configForm, setConfigForm] = useState<PortfolioConfig>({ ...portfolioConfig, passcode: "" });
  const [projectForm, setProjectForm] = useState<Partial<Project>>({});
  const [skillForm, setSkillForm] = useState<Partial<Skill>>({});
  const [experienceForm, setExperienceForm] = useState<Partial<Experience>>({});

  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [editingSkillId, setEditingSkillId] = useState<string | null>(null);
  const [editingExperienceId, setEditingExperienceId] = useState<string | null>(null);

  const [notification, setNotification] = useState<{ text: string; type: "success" | "error" } | null>(null);

  const showNotification = (text: string, type: "success" | "error" = "success") => {
    setNotification({ text, type });
    setTimeout(() => setNotification(null), 4000);
  };

  // 1. Password Verification
  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passcode) return;

    try {
      const res = await fetch("/api/verify-passcode", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode })
      });
      const data = await res.json();
      if (data.success) {
        setIsAuthorized(true);
        setAuthError(null);
        setConfigForm({ ...portfolioConfig, passcode: passcode }); // Populate config edit form with active passcode
        showNotification("Welcome back, Commander! Access validated.");
      } else {
        setAuthError("Incorrect passcode. Try again.");
      }
    } catch {
      setAuthError("Failed to talk with Node.js server authentication proxy.");
    }
  };

  // Headers helper with passcode included
  const getHeaders = () => {
    return {
      "Content-Type": "application/json",
      "x-admin-passcode": passcode
    };
  };

  // 2. Save public config
  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/portfolio/config", {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(configForm)
      });
      const data = await res.json();
      if (res.ok) {
        showNotification("Portfolio biography and system cues saved on server database!");
        // If passcode was changed, we must update active passcode in state
        if (configForm.passcode) {
          setPasscode(configForm.passcode);
        }
        onReload();
      } else {
        showNotification(data.error || "Configuration update failed.", "error");
      }
    } catch (err: any) {
      showNotification("Communication failure: " + err.message, "error");
    }
  };

  // 3. Project CRUD operations
  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectForm.title || !projectForm.description || !projectForm.category) {
      showNotification("Please fill in project title, summary, and category headers.", "error");
      return;
    }

    try {
      const payload = {
        ...projectForm,
        id: editingProjectId || undefined,
        featured: !!projectForm.featured,
        techStack: typeof projectForm.techStack === "string" 
          ? (projectForm.techStack as string).split(",").map(t => t.trim()).filter(Boolean)
          : projectForm.techStack || []
      };

      const res = await fetch("/api/projects", {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({ project: payload })
      });
      
      const data = await res.json();
      if (res.ok) {
        showNotification(`Project record "${payload.title}" successfully written to file database!`);
        setProjectForm({});
        setEditingProjectId(null);
        onReload();
      } else {
        showNotification(data.error || "Failed to commit project.", "error");
      }
    } catch (err: any) {
      showNotification("Error: " + err.message, "error");
    }
  };

  const handleDeleteProject = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete "${name}" from the JSON database?`)) return;

    try {
      const res = await fetch(`/api/projects/${id}`, {
        method: "DELETE",
        headers: getHeaders()
      });
      if (res.ok) {
        showNotification("Project deleted from the local database storage.");
        onReload();
      } else {
        showNotification("Failed to delete project.", "error");
      }
    } catch (err: any) {
      showNotification(err.message, "error");
    }
  };

  // 4. Skill CRUD
  const handleSaveSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!skillForm.name || !skillForm.category) {
      showNotification("Skill name and category properties are required.", "error");
      return;
    }

    try {
      const payload = {
        ...skillForm,
        id: editingSkillId || undefined,
        level: Number(skillForm.level ?? 80)
      };

      const res = await fetch("/api/skills", {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({ skill: payload })
      });
      
      if (res.ok) {
        showNotification(`Skill competency "${payload.name}" updated!`);
        setSkillForm({});
        setEditingSkillId(null);
        onReload();
      } else {
        showNotification("Failed to write skill record.", "error");
      }
    } catch (err: any) {
      showNotification(err.message, "error");
    }
  };

  const handleDeleteSkill = async (id: string) => {
    try {
      const res = await fetch(`/api/skills/${id}`, {
        method: "DELETE",
        headers: getHeaders()
      });
      if (res.ok) {
        showNotification("Skill deleted from storage.");
        onReload();
      }
    } catch (err: any) {
      showNotification(err.message, "error");
    }
  };

  // 5. Experience CRUD
  const handleSaveExperience = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!experienceForm.role || !experienceForm.company || !experienceForm.duration || !experienceForm.type) {
      showNotification("All description headers are required.", "error");
      return;
    }

    try {
      const payload = {
        ...experienceForm,
        id: editingExperienceId || undefined
      };

      const res = await fetch("/api/experiences", {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({ experience: payload })
      });

      if (res.ok) {
        showNotification(`Timeline listing updated!`);
        setExperienceForm({});
        setEditingExperienceId(null);
        onReload();
      }
    } catch (err: any) {
      showNotification(err.message, "error");
    }
  };

  const handleDeleteExperience = async (id: string) => {
    try {
      const res = await fetch(`/api/experiences/${id}`, {
        method: "DELETE",
        headers: getHeaders()
      });
      if (res.ok) {
        showNotification("Timeline milestone popped from records.");
        onReload();
      }
    } catch (err: any) {
      showNotification(err.message, "error");
    }
  };

  // 6. Delete Contact message
  const handleDeleteMessage = async (id: string) => {
    try {
      const res = await fetch(`/api/messages/${id}`, {
        method: "DELETE",
        headers: getHeaders()
      });
      if (res.ok) {
        showNotification("Contact inquiry deleted from server database.");
        onReload();
      } else {
        showNotification("Authorization passcode rejected on message deletion.", "error");
      }
    } catch (err: any) {
      showNotification(err.message, "error");
    }
  };

  if (!isAuthorized) {
    return (
      <section className="py-24 px-4 max-w-md mx-auto relative min-h-[70vh] flex items-center justify-center">
        <div className="w-full bg-[#18181b] border border-[#27272a] rounded p-6 md:p-8 shadow-2xl relative">
          <div className="absolute top-0 right-0 left-0 h-1 bg-[#2dd4bf]" />
          
          <div className="text-center mb-6">
            <div className="w-12 h-12 bg-[#09090b] border border-[#27272a] rounded flex items-center justify-center mx-auto mb-4 text-[#2dd4bf]">
              <Lock className="w-5 h-5 text-[#2dd4bf]" />
            </div>
            <h3 className="text-lg font-display font-medium text-white">Admin Authentication Access</h3>
            <p className="text-[11px] font-mono text-zinc-500 uppercase mt-1">Durable database writing dashboard</p>
          </div>

          <form onSubmit={handleVerify} className="space-y-4">
            {authError && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-mono rounded">
                {authError}
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="passcode-input" className="block text-[11px] font-mono text-zinc-400 uppercase">Input Admin Passcode</label>
              <input
                id="passcode-input"
                type="password"
                required
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Database write passcode, e.g. admin123"
                className="w-full bg-[#09090b] border border-[#27272a] focus:border-[#2dd4bf]/50 focus:outline-none px-3.5 py-2.5 text-xs font-mono rounded text-zinc-100 placeholder:text-zinc-650 transition-all"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-[#fafafa] hover:bg-zinc-200 text-[#09090b] font-mono font-bold text-xs uppercase tracking-wider rounded transition-all cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Unlock className="w-4 h-4" />
              Unlock Portfolio Admin Panel
            </button>
          </form>

          <p className="text-[10px] text-center text-zinc-600 mt-6 font-mono border-t border-[#27272a]/50 pt-4">
            💡 DEFAULT SEED PASSCODE: <span className="text-[#2dd4bf] font-bold select-all">admin123</span>
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 px-4 md:px-8 max-w-6xl mx-auto relative min-h-[80vh]">
      {/* Toast Notification */}
      {notification && (
        <div className={`fixed bottom-6 left-6 z-50 flex items-center gap-2 px-4 py-3 rounded-xl border text-xs font-mono shadow-2xl ${
          notification.type === "success" 
            ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
            : "bg-red-500/10 border-red-500/30 text-red-400"
        }`}>
          <div className={`w-2 h-2 rounded-full ${notification.type === "success" ? "bg-emerald-500 animate-pulse" : "bg-red-500"}`} />
          {notification.text}
        </div>
      )}

      {/* Admin Panel Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-4 border-b border-slate-800/80">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-950 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <Settings className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <h2 className="text-xl font-display font-semibold text-white">Portfolio Admin Workspace</h2>
            <p className="text-[10px] font-mono text-emerald-500 uppercase tracking-widest flex items-center gap-1 font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Durable SQLite/JSON Database Connected
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            setIsAuthorized(false);
            setPasscode("");
            showNotification("Port lock applied.");
          }}
          className="px-4 py-2 border border-slate-800 hover:border-slate-700 hover:bg-slate-900 rounded-xl text-xs font-mono text-slate-400 hover:text-white transition-all cursor-pointer flex items-center gap-1.5 self-start sm:self-center"
        >
          <Lock className="w-3.5 h-3.5" />
          Lock Database Console
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* SIDE BAR NAVIGATION */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-4 h-fit space-y-1.5">
          <button
            onClick={() => setActiveSubTab("config")}
            className={`w-full px-4 py-3 rounded-xl text-xs font-mono font-medium transition-all text-left flex items-center justify-between cursor-pointer ${
              activeSubTab === "config" ? "bg-emerald-500/10 text-emerald-300 border border-emerald-500/20" : "text-slate-400 hover:text-slate-200 hover:bg-slate-950/30 border border-transparent"
            }`}
          >
            <span className="flex items-center gap-2">
              <Settings className="w-4 h-4" />
              BIOGRAPHY & AI PRECEPTS
            </span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => setActiveSubTab("projects")}
            className={`w-full px-4 py-3 rounded-xl text-xs font-mono font-medium transition-all text-left flex items-center justify-between cursor-pointer ${
              activeSubTab === "projects" ? "bg-emerald-500/10 text-emerald-300 border border-emerald-500/20" : "text-slate-400 hover:text-slate-200 hover:bg-slate-950/30 border border-transparent"
            }`}
          >
            <span className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              MANAGE PROJECTS ({projects.length})
            </span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => setActiveSubTab("skills")}
            className={`w-full px-4 py-3 rounded-xl text-xs font-mono font-medium transition-all text-left flex items-center justify-between cursor-pointer ${
              activeSubTab === "skills" ? "bg-emerald-500/10 text-emerald-300 border border-emerald-500/20" : "text-slate-400 hover:text-slate-200 hover:bg-slate-950/30 border border-transparent"
            }`}
          >
            <span className="flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              EDIT SYSTEM SKILLS ({skills.length})
            </span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => setActiveSubTab("experiences")}
            className={`w-full px-4 py-3 rounded-xl text-xs font-mono font-medium transition-all text-left flex items-center justify-between cursor-pointer ${
              activeSubTab === "experiences" ? "bg-emerald-500/10 text-emerald-300 border border-emerald-500/20" : "text-slate-400 hover:text-slate-200 hover:bg-slate-950/30 border border-transparent"
            }`}
          >
            <span className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              TIMELINE EXPERIENCES ({experiences.length})
            </span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => setActiveSubTab("inbox")}
            className={`w-full px-4 py-3 rounded-xl text-xs font-mono font-medium transition-all text-left flex items-center justify-between cursor-pointer ${
              activeSubTab === "inbox" ? "bg-emerald-500/10 text-emerald-300 border border-emerald-500/20" : "text-slate-400 hover:text-slate-200 hover:bg-slate-950/30 border border-transparent"
            }`}
          >
            <span className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4" />
              INBOX MESSAGES ({messages.length})
            </span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* ACTIVE WORKING SUBPAGE FORM CONTAINER */}
        <div className="lg:col-span-3 space-y-6">
          {/* TAB 1: PORTFOLIO CONFIG */}
          {activeSubTab === "config" && (
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 md:p-8 backdrop-blur-md">
              <h3 className="text-lg font-display text-white mb-6 font-semibold flex items-center gap-2 border-b border-slate-800 pb-3">
                <Settings className="w-5 h-5 text-emerald-400" />
                Durable Personal Profile Details
              </h3>

              <form onSubmit={handleSaveConfig} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="fullname-input" className="block text-xs font-mono text-slate-400 uppercase">Author Full Name</label>
                    <input
                      id="fullname-input"
                      type="text"
                      value={configForm.name}
                      onChange={(e) => setConfigForm({ ...configForm, name: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-100"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="jobtitle-input" className="block text-xs font-mono text-slate-400 uppercase">Engineering Job Title</label>
                    <input
                      id="jobtitle-input"
                      type="text"
                      value={configForm.title}
                      onChange={(e) => setConfigForm({ ...configForm, title: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-100"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="publicemail-input" className="block text-xs font-mono text-slate-400 uppercase">Public Email</label>
                    <input
                      id="publicemail-input"
                      type="email"
                      value={configForm.email}
                      onChange={(e) => setConfigForm({ ...configForm, email: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-100"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="github-input" className="block text-xs font-mono text-slate-400 uppercase">GitHub URL</label>
                    <input
                      id="github-input"
                      type="url"
                      value={configForm.github}
                      onChange={(e) => setConfigForm({ ...configForm, github: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-100"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="linkedin-input" className="block text-xs font-mono text-slate-400 uppercase">LinkedIn URL</label>
                    <input
                      id="linkedin-input"
                      type="url"
                      value={configForm.linkedin}
                      onChange={(e) => setConfigForm({ ...configForm, linkedin: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-100"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="biography-textarea" className="block text-xs font-mono text-slate-400 uppercase">Biography Intro Paragraph</label>
                  <textarea
                    id="biography-textarea"
                    rows={3}
                    value={configForm.bio}
                    onChange={(e) => setConfigForm({ ...configForm, bio: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 leading-relaxed font-light"
                  />
                </div>

                <div className="p-4 bg-slate-950/80 border border-slate-850 rounded-xl space-y-4">
                  <div className="text-xs font-mono text-emerald-400 border-b border-slate-900 pb-1.5 font-bold uppercase tracking-wide">
                    🤖 GEMINI PORTFOLIO AGENT SETTINGS
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="botprompt-textarea" className="block text-[11px] font-mono text-slate-400 uppercase">Chatbot Persona System Prompt Instructions</label>
                    <textarea
                      id="botprompt-textarea"
                      rows={4}
                      value={configForm.customPrompt}
                      onChange={(e) => setConfigForm({ ...configForm, customPrompt: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 leading-relaxed font-light font-sans"
                    />
                    <p className="text-[10px] text-slate-500 font-mono">This prompt dictates the exact conversation style and behavior boundaries of your Gemini AI representative widget.</p>
                  </div>

                  <div className="space-y-1.5 pt-2">
                    <label htmlFor="passcode-edit-input" className="block text-[11px] font-mono text-slate-400 uppercase">Update Dashboard Secret Admin Passcode</label>
                    <input
                      id="passcode-edit-input"
                      type="text"
                      value={configForm.passcode}
                      onChange={(e) => setConfigForm({ ...configForm, passcode: e.target.value })}
                      placeholder="Input a new passcode to lock this dashboard"
                      className="w-full bg-slate-900 border border-slate-800 focus:border-slate-700 focus:outline-none px-3.5 py-2 text-xs font-mono rounded-xl text-slate-100"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl font-mono text-xs font-bold transition-all cursor-pointer flex items-center gap-2 shadow-lg hover:shadow-emerald-500/10"
                >
                  <Save className="w-4 h-4" />
                  SAVE CHANGES TO DATABASE
                </button>
              </form>
            </div>
          )}

          {/* TAB 2: PROJECTS LIST & ADD/UPDATE */}
          {activeSubTab === "projects" && (
            <div className="space-y-6">
              {/* Add / Edit Form */}
              <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-md">
                <h3 className="text-sm font-mono text-white mb-4 uppercase tracking-wider font-semibold border-b border-slate-800 pb-2">
                  {editingProjectId ? "Update Project Details" : "Register New Project"}
                </h3>

                <form onSubmit={handleSaveProject} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="proj-title" className="block text-[11px] font-mono text-slate-400 uppercase">Project Title</label>
                      <input
                        id="proj-title"
                        type="text"
                        placeholder="My AI Chat tool"
                        value={projectForm.title || ""}
                        onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-200"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="proj-category" className="block text-[11px] font-mono text-slate-400 uppercase">Category Tag</label>
                      <input
                        id="proj-category"
                        type="text"
                        placeholder="AI & Full-Stack"
                        value={projectForm.category || ""}
                        onChange={(e) => setProjectForm({ ...projectForm, category: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-200"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="proj-desc" className="block text-[11px] font-mono text-slate-400 uppercase">Description Details</label>
                    <textarea
                      id="proj-desc"
                      rows={3}
                      placeholder="Explain features, backend architecture and business logic in 2-3 brief lines..."
                      value={projectForm.description || ""}
                      onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-200 leading-normal"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="proj-tech" className="block text-[11px] font-mono text-slate-400 uppercase">Tech Stack (comma separated)</label>
                    <input
                      id="proj-tech"
                      type="text"
                      placeholder="React, Express, Node.js, SQLite, Gemini API"
                      value={typeof projectForm.techStack === "string" ? projectForm.techStack : (projectForm.techStack || []).join(", ")}
                      onChange={(e) => setProjectForm({ ...projectForm, techStack: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-200 font-mono"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="proj-live" className="block text-[11px] font-mono text-slate-400 uppercase">Deployed Live Demo URL (optional)</label>
                      <input
                        id="proj-live"
                        type="url"
                        placeholder="https://example.com"
                        value={projectForm.liveUrl || ""}
                        onChange={(e) => setProjectForm({ ...projectForm, liveUrl: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-200"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="proj-git" className="block text-[11px] font-mono text-slate-400 uppercase">GitHub Source Repo URL (optional)</label>
                      <input
                        id="proj-git"
                        type="url"
                        placeholder="https://github.com/profile/repo"
                        value={projectForm.githubUrl || ""}
                        onChange={(e) => setProjectForm({ ...projectForm, githubUrl: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-200"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2 py-1 select-none">
                    <input
                      id="proj-featured"
                      type="checkbox"
                      checked={!!projectForm.featured}
                      onChange={(e) => setProjectForm({ ...projectForm, featured: e.target.checked })}
                      className="w-4 h-4 text-emerald-500 bg-slate-950 border-slate-800 rounded cursor-pointer"
                    />
                    <label htmlFor="proj-featured" className="text-xs font-mono text-slate-350 cursor-pointer">Feature on Highlights Grid (Featured badge)</label>
                  </div>

                  <div className="flex justify-end gap-3 pt-4 border-t border-slate-800/60">
                    {editingProjectId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingProjectId(null);
                          setProjectForm({});
                        }}
                        className="px-4 py-2 border border-slate-800 text-slate-400 hover:text-white rounded-xl text-xs font-mono cursor-pointer transition-colors"
                      >
                        Cancel
                      </button>
                    )}
                    <button
                      type="submit"
                      className="px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl text-xs font-mono font-bold cursor-pointer"
                    >
                      {editingProjectId ? "UPDATE PROJECT" : "SAVE NEW PROJECT"}
                    </button>
                  </div>
                </form>
              </div>

              {/* List Grid */}
              <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-md">
                <h3 className="text-xs font-mono text-slate-400 uppercase tracking-widest mb-4">Database Project Records</h3>
                <div className="divide-y divide-slate-850">
                  {projects.map((proj) => (
                    <div key={proj.id} className="py-3 flex items-center justify-between gap-4 group">
                      <div>
                        <h4 className="text-xs font-mono font-medium text-white flex items-center gap-1.5 uppercase">
                          {proj.title}
                          {proj.featured && <span className="text-[8px] bg-emerald-500/10 text-emerald-400 font-bold px-1.5 py-0.5 rounded border border-emerald-500/20">featured</span>}
                        </h4>
                        <p className="text-[10px] text-slate-500 mt-0.5 truncate max-w-sm font-sans font-light">{proj.description}</p>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => {
                            setEditingProjectId(proj.id);
                            setProjectForm(proj);
                          }}
                          className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-emerald-400 rounded-lg cursor-pointer transition-colors"
                          title="Edit project"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteProject(proj.id, proj.title)}
                          className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-red-400 rounded-lg cursor-pointer transition-colors"
                          title="Delete project"
                        >
                          <Trash className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: SYSTEM SKILLS CHIPS */}
          {activeSubTab === "skills" && (
            <div className="space-y-6">
              {/* Form card */}
              <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-md">
                <h3 className="text-sm font-mono text-white mb-4 uppercase tracking-wider font-semibold border-b border-slate-800 pb-2">
                  {editingSkillId ? "Edit Competency" : "Add Skill Competency"}
                </h3>

                <form onSubmit={handleSaveSkill} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="sk-name" className="block text-[11px] font-mono text-slate-400">Skill Name / System</label>
                      <input
                        id="sk-name"
                        type="text"
                        placeholder="Webpack / Vite"
                        value={skillForm.name || ""}
                        onChange={(e) => setSkillForm({ ...skillForm, name: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-250"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="sk-cat" className="block text-[11px] font-mono text-slate-400">Skills Group Category</label>
                      <select
                        id="sk-cat"
                        value={skillForm.category || "frontend"}
                        onChange={(e) => setSkillForm({ ...skillForm, category: e.target.value as any })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-250 font-mono"
                      >
                        <option value="frontend">Frontend Orchestration</option>
                        <option value="backend">Backend & Infrastructure</option>
                        <option value="database">Data Engineering & DBs</option>
                        <option value="other">AI Products & Strategy</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-[11px] font-mono text-slate-400">
                      <span>Proficiency Level Percentage</span>
                      <span className="text-emerald-400 font-bold">{skillForm.level ?? 80}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={skillForm.level ?? 80}
                      onChange={(e) => setSkillForm({ ...skillForm, level: Number(e.target.value) })}
                      className="w-full h-1.5 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                    />
                  </div>

                  <div className="flex justify-end gap-3 pt-3">
                    {editingSkillId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingSkillId(null);
                          setSkillForm({});
                        }}
                        className="px-4 py-2 border border-slate-800 text-slate-400 rounded-xl text-xs font-mono cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                    <button
                      type="submit"
                      className="px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl text-xs font-mono font-bold cursor-pointer"
                    >
                      {editingSkillId ? "UPDATE LEVEL" : "SAVE SKILL"}
                    </button>
                  </div>
                </form>
              </div>

              {/* Skills records list */}
              <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-md">
                <h3 className="text-xs font-mono text-slate-450 uppercase tracking-widest mb-4">Core Skills Registry</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {skills.map((skill) => (
                    <div key={skill.id} className="p-3 bg-slate-955/60 rounded-xl border border-slate-850 flex items-center justify-between">
                      <div>
                        <p className="text-xs font-semibold text-slate-100">{skill.name}</p>
                        <p className="text-[9px] font-mono text-slate-500 uppercase mt-0.5">{skill.category} group / level: {skill.level}%</p>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => {
                            setEditingSkillId(skill.id);
                            setSkillForm(skill);
                          }}
                          className="p-1 hover:bg-slate-800 text-slate-400 hover:text-emerald-400 rounded cursor-pointer transition-colors"
                        >
                          <Pencil className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => handleDeleteSkill(skill.id)}
                          className="p-1 hover:bg-slate-800 text-slate-400 hover:text-red-400 rounded cursor-pointer transition-colors"
                        >
                          <Trash className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: EXPERIENCE TIMELINE CRUD */}
          {activeSubTab === "experiences" && (
            <div className="space-y-6">
              {/* Add form */}
              <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-md">
                <h3 className="text-sm font-mono text-white mb-4 uppercase tracking-wider font-semibold border-b border-slate-800 pb-2">
                  {editingExperienceId ? "Update Experience details" : "Add Experience Detail"}
                </h3>

                <form onSubmit={handleSaveExperience} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="exp-role" className="block text-[11px] font-mono text-slate-400">Position / Academic Degree</label>
                      <input
                        id="exp-role"
                        type="text"
                        placeholder="Senior Full Stack Developer"
                        value={experienceForm.role || ""}
                        onChange={(e) => setExperienceForm({ ...experienceForm, role: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-200"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="exp-company" className="block text-[11px] font-mono text-slate-400">Company / University Name</label>
                      <input
                        id="exp-company"
                        type="text"
                        placeholder="TechCorp Innovations"
                        value={experienceForm.company || ""}
                        onChange={(e) => setExperienceForm({ ...experienceForm, company: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-200"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="exp-duration" className="block text-[11px] font-mono text-slate-400">Duration Range</label>
                      <input
                        id="exp-duration"
                        type="text"
                        placeholder="2024 - Present"
                        value={experienceForm.duration || ""}
                        onChange={(e) => setExperienceForm({ ...experienceForm, duration: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-200 font-mono"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="exp-type" className="block text-[11px] font-mono text-slate-400">Milestone Type Classification</label>
                      <select
                        id="exp-type"
                        value={experienceForm.type || "work"}
                        onChange={(e) => setExperienceForm({ ...experienceForm, type: e.target.value as any })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-200 font-mono"
                      >
                        <option value="work">Professional employment (Work)</option>
                        <option value="education">Academic achievement (Education)</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="exp-desc" className="block text-[11px] font-mono text-slate-400">Milestone Description details</label>
                    <textarea
                      id="exp-desc"
                      rows={3}
                      placeholder="Duties performed, core languages deployed, key outcomes completed..."
                      value={experienceForm.description || ""}
                      onChange={(e) => setExperienceForm({ ...experienceForm, description: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-200"
                    />
                  </div>

                  <div className="flex justify-end gap-3 pt-2">
                    {editingExperienceId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingExperienceId(null);
                          setExperienceForm({});
                        }}
                        className="px-4 py-2 border border-slate-800 text-slate-400 rounded-xl text-xs font-mono cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                    <button
                      type="submit"
                      className="px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl text-xs font-mono font-bold cursor-pointer"
                    >
                      {editingExperienceId ? "UPDATE RECORD" : "SAVE RECORD"}
                    </button>
                  </div>
                </form>
              </div>

              {/* Timeline list */}
              <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-md">
                <h3 className="text-xs font-mono text-slate-450 uppercase tracking-widest mb-4">Milestones Timeline Registry</h3>
                <div className="divide-y divide-slate-850">
                  {experiences.map((exp) => (
                    <div key={exp.id} className="py-3 flex items-center justify-between gap-4 group">
                      <div>
                        <h4 className="text-xs font-mono font-medium text-white flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${exp.type === "work" ? "bg-emerald-500" : "bg-teal-500"}`} />
                          {exp.role} @ {exp.company}
                        </h4>
                        <p className="text-[10px] text-slate-500 font-mono mt-0.5">{exp.duration} / classification: {exp.type}</p>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => {
                            setEditingExperienceId(exp.id);
                            setExperienceForm(exp);
                          }}
                          className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-emerald-400 rounded-lg cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteExperience(exp.id)}
                          className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-red-400 rounded-lg cursor-pointer"
                        >
                          <Trash className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: INCOMING INBOX EMAIL MESSAGES */}
          {activeSubTab === "inbox" && (
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 md:p-8 backdrop-blur-md">
              <h3 className="text-sm font-mono text-slate-400 uppercase tracking-wider mb-6 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-emerald-400" />
                Durable Inbox Messages
              </h3>

              {messages.length === 0 ? (
                <div className="text-center py-16 border border-dashed border-slate-800 rounded-xl">
                  <p className="text-slate-500 font-mono text-xs">No contact inquiries found in database storage.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {messages.map((m) => (
                    <div key={m.id} className="p-4 bg-slate-950 border border-slate-850 rounded-xl space-y-3 relative hover:border-slate-800 transition-all group">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                        <div>
                          <p className="text-xs font-semibold text-slate-200">{m.senderName}</p>
                          <a href={`mailto:${m.senderEmail}`} className="text-[10px] font-mono text-emerald-400 hover:underline">{m.senderEmail}</a>
                        </div>
                        <span className="text-[9px] font-mono text-slate-500 self-start sm:self-center">
                          {new Date(m.timestamp).toLocaleString()}
                        </span>
                      </div>

                      <p className="text-xs font-light text-slate-300 leading-normal bg-slate-900 border border-slate-850 rounded-lg p-3 whitespace-pre-wrap">
                        {m.content}
                      </p>

                      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-all">
                        <button
                          onClick={() => handleDeleteMessage(m.id)}
                          className="p-1 px-1.5 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 text-slate-500 hover:text-red-400 rounded-lg cursor-pointer transition-all flex items-center gap-1 text-[10px] font-mono"
                          title="Delete message"
                        >
                          <Trash className="w-3.5 h-3.5" />
                          DELETE
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
