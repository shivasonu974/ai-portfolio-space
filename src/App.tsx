import { useState, useEffect, useCallback } from "react";
import { LayoutDashboard, User, Eye, Sparkles, MessageCircle, RefreshCw } from "lucide-react";
import Hero from "./components/Hero";
import About from "./components/About";
import Projects from "./components/Projects";
import Contact from "./components/Contact";
import AdminPanel from "./components/AdminPanel";
import Chatbot from "./components/Chatbot";
import { Project, Skill, Experience, Message, PortfolioConfig } from "./types";

export default function App() {
  const [activeTab, setActiveTab] = useState<"portfolio" | "admin">("portfolio");
  
  // Loaded portfolio entities from SQLite/JSON Database
  const [portfolioData, setPortfolioData] = useState<{
    config: PortfolioConfig;
    projects: Project[];
    skills: Skill[];
    experiences: Experience[];
  } | null>(null);
  
  // Received contact messages for Admin
  const [messages, setMessages] = useState<Message[]>([]);
  
  // GitHub Real-Time Integration States
  const [githubProfile, setGithubProfile] = useState<any | null>(null);
  const [githubRepos, setGithubRepos] = useState<any[]>([]);
  const [githubLoading, setGithubLoading] = useState<boolean>(false);
  
  const [loading, setLoading] = useState<boolean>(true);
  const [errorText, setErrorText] = useState<string | null>(null);

  // Core database getter function
  const fetchAllData = useCallback(async () => {
    try {
      setLoading(true);
      setErrorText(null);
      const res = await fetch("/api/portfolio");
      if (!res.ok) {
        throw new Error("Failed to receive database state from express server.");
      }
      const data = await res.json();
      setPortfolioData(data);
    } catch (err: any) {
      console.error(err);
      setErrorText(err.message || "Could not read backend database. Verify server is online.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch admin messages securely
  const fetchMessages = useCallback(async (passcodeString: string) => {
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ passcode: passcodeString })
      });
      if (res.ok) {
        const data = await res.json();
        setMessages(data.messages || []);
      }
    } catch (err) {
      console.error("Error fetching admin messages:", err);
    }
  }, []);

  // Fetch live GitHub integration details
  const fetchGithubData = useCallback(async () => {
    try {
      setGithubLoading(true);
      const [profileRes, reposRes] = await Promise.all([
        fetch("/api/github/profile"),
        fetch("/api/github/repos")
      ]);
      if (profileRes.ok) {
        const profile = await profileRes.json();
        setGithubProfile(profile);
      }
      if (reposRes.ok) {
        const repos = await reposRes.json();
        setGithubRepos(repos);
      }
    } catch (err) {
      console.error("Error fetching GitHub integration:", err);
    } finally {
      setGithubLoading(false);
    }
  }, []);

  // Fetch portfolio content on mount
  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  // Hook into portfolioData changes to sync active GitHub profile 
  useEffect(() => {
    if (portfolioData) {
      fetchGithubData();
    }
  }, [portfolioData, fetchGithubData]);

  // Handle section scrolling within standard view
  const handleScrollToSection = (sectionId: string) => {
    setActiveTab("portfolio");
    setTimeout(() => {
      const element = document.getElementById(sectionId);
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 100);
  };

  if (loading && !portfolioData) {
    return (
      <div className="min-h-screen bg-[#09090b] flex flex-col items-center justify-center gap-4 text-zinc-100">
        <div className="w-10 h-10 border-2 border-[#2dd4bf] border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-mono text-[#2dd4bf] uppercase tracking-widest animate-pulse">Initializing Full-Stack Database Portfolio...</p>
      </div>
    );
  }

  if (errorText || !portfolioData) {
    return (
      <div className="min-h-screen bg-[#09090b] flex flex-col items-center justify-center gap-4 p-4 text-center">
        <MessageCircle className="w-12 h-12 text-red-400 animate-bounce" />
        <h3 className="text-lg font-display font-semibold text-white">Database Sync Failure</h3>
        <p className="text-xs text-zinc-400 font-mono max-w-md bg-[#18181b]/90 p-3.5 border border-[#27272a] rounded-xl">
          {errorText || "Data is uninitialized"}
        </p>
        <button
          onClick={fetchAllData}
          className="px-6 py-2 bg-[#18181b] hover:bg-[#27272a] text-[#2dd4bf] text-xs font-mono font-bold border border-[#27272a] hover:border-zinc-700 rounded-xl transition-all flex items-center gap-2 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          RETRY TUNNEL SYNC
        </button>
      </div>
    );
  }

  const { config, projects, skills, experiences } = portfolioData;

  const handleAdminReload = () => {
    fetchAllData();
    // Re-verify and fetch inbox if passcode exists in storage/headers, let admin handle its own re-fetch
    const activeCode = sessionStorage.getItem("admin_auth_code") || "admin123";
    fetchMessages(activeCode);
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 selection:bg-[#2dd4bf]/25 selection:text-[#2dd4bf]">
      
      {/* GLOBAL HEADER BAR */}
      <header className="sticky top-0 z-30 bg-[#09090b]/80 backdrop-blur-md border-b border-[#27272a]/85">
        <div className="max-w-6xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
          
          {/* Logo badge */}
          <div 
            onClick={() => handleScrollToSection("home")}
            className="flex items-center gap-2 cursor-pointer group"
          >
            <div className="w-8 h-8 rounded bg-[#2dd4bf] flex items-center justify-center font-display font-extrabold text-zinc-950 shadow-md group-hover:scale-105 transition-transform">
              {config.name ? config.name[0] : "A"}
            </div>
            <div>
              <span className="text-sm font-semibold text-white tracking-tight group-hover:text-[#2dd4bf] transition-colors uppercase font-mono">
                {config.name || "Alex Morgan"}
              </span>
              <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest block -mt-1 font-bold">PORTFOLIO</span>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="flex items-center gap-1 sm:gap-4 text-xs font-mono">
            {activeTab === "portfolio" ? (
              <div className="hidden md:flex items-center gap-1 text-zinc-400">
                <button 
                  onClick={() => handleScrollToSection("home")} 
                  className="px-3 py-1.5 hover:text-white rounded transition-colors cursor-pointer"
                >
                  home
                </button>
                <button 
                  onClick={() => handleScrollToSection("about")} 
                  className="px-3 py-1.5 hover:text-white rounded transition-colors cursor-pointer"
                >
                  skills
                </button>
                <button 
                  onClick={() => handleScrollToSection("projects")} 
                  className="px-3 py-1.5 hover:text-white rounded transition-colors cursor-pointer"
                >
                  projects
                </button>
                <button 
                  onClick={() => handleScrollToSection("contact")} 
                  className="px-3 py-1.5 hover:text-white rounded transition-colors cursor-pointer"
                >
                  contact
                </button>
                <span className="text-zinc-800 px-1">|</span>
              </div>
            ) : (
              <button
                onClick={() => setActiveTab("portfolio")}
                className="px-3.5 py-1.5 bg-[#18181b] border border-[#27272a] hover:text-white rounded transition-colors cursor-pointer flex items-center gap-1.5 text-zinc-300 mr-4 font-bold"
              >
                <Eye className="w-3.5 h-3.5" />
                PREVIEW PORTFOLIO
              </button>
            )}

            {/* TAB TOGGLES */}
            <div className="flex bg-[#18181b] p-1 rounded border border-[#27272a]">
              <button
                onClick={() => setActiveTab("portfolio")}
                className={`px-3.5 py-1.5 rounded flex items-center gap-1.5 transition-all text-[11px] font-mono cursor-pointer ${
                  activeTab === "portfolio"
                    ? "bg-[#27272a] text-[#2dd4bf] border border-[#27272a] shadow-md font-bold"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                <User className="w-3.5 h-3.5" />
                PORTFOLIO
              </button>
              <button
                onClick={() => {
                  setActiveTab("admin");
                  // Fetch messages on click as default admin data fetch
                  const code = config.passcode || "admin123";
                  fetchMessages(code); 
                }}
                className={`px-3.5 py-1.5 rounded flex items-center gap-1.5 transition-all text-[11px] font-mono cursor-pointer ${
                  activeTab === "admin"
                    ? "bg-[#2dd4bf] text-zinc-950 font-bold shadow-md"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                CONSOLE
              </button>
            </div>
          </nav>
        </div>
      </header>

      {/* CORE VIEW PORTS */}
      <main className="relative min-h-[80vh]">
        {activeTab === "portfolio" ? (
          // MAIN SHOWCASE PAGE VIEW
          <div className="divide-y divide-zinc-800/40">
            <Hero config={config} githubProfile={githubProfile} onNavigate={handleScrollToSection} />
            <About skills={skills} experiences={experiences} />
            <Projects 
              projects={projects} 
              githubRepos={githubRepos} 
              githubLoading={githubLoading} 
              githubProfile={githubProfile}
            />
            <Contact config={config} />
          </div>
        ) : (
          // SECURE PANEL VIEW
          <AdminPanel
            portfolioConfig={config}
            projects={projects}
            skills={skills}
            experiences={experiences}
            messages={messages}
            onReload={handleAdminReload}
          />
        )}
      </main>

      {/* INTERACTIVE GEMINI CHAT OVERLAY */}
      <Chatbot />

      {/* FOOTER */}
      <footer className="bg-zinc-950 py-10 px-4 text-center border-t border-[#27272a]/80 mt-20 relative">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-xs font-mono text-zinc-500">
          <p>© 2026 {config.name || "Alex Morgan"}. Built with Full-Stack Node and SQLite backend.</p>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1 text-[#2dd4bf] font-medium">
              <Sparkles className="w-3 h-3 text-[#2dd4bf]" />
              INTEGRATED GEMINI CHAT AGENT ACTIVE
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
