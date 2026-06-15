import { motion } from "motion/react";
import { Github, Linkedin, Mail, ArrowRight, Sparkles, Terminal } from "lucide-react";
import { PortfolioConfig } from "../types";

interface HeroProps {
  config: PortfolioConfig;
  githubProfile: any | null;
  onNavigate: (sectionId: string) => void;
}

export default function Hero({ config, githubProfile, onNavigate }: HeroProps) {
  return (
    <section id="home" className="relative min-h-[85vh] flex items-center justify-center py-20 px-4 md:px-8 overflow-hidden">
      {/* Background radial glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#2dd4bf]/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-[300px] h-[300px] bg-[#2dd4bf]/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-4xl mx-auto text-center relative z-10">
        {/* Profile Avatar Badge with animated ring */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, cubicBezier: [0.16, 1, 0.3, 1] }}
          className="inline-flex items-center justify-center p-1 rounded-full bg-[#18181b]/90 border border-[#27272a] backdrop-blur-md mb-4 shadow-xl"
        >
          <div className="w-20 h-20 rounded-full bg-[#09090b] overflow-hidden flex items-center justify-center border-2 border-[#2dd4bf]/60">
            {githubProfile?.avatarUrl ? (
              <img
                src={githubProfile.avatarUrl}
                alt={config.name}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              /* Elegant initials-based placeholder avatar */
              <div className="text-xl font-display font-bold text-[#fafafa] tracking-wider animate-pulse">
                {config.name.split(" ").map(n => n[0]).join("")}
              </div>
            )}
          </div>
        </motion.div>

        {/* GitHub Live statistics pill */}
        {githubProfile && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="flex items-center justify-center gap-3 text-[11px] font-mono text-zinc-400 mb-6 bg-[#18181b]/40 border border-[#27272a]/50 py-1.5 px-4 rounded-full max-w-sm mx-auto"
          >
            <span className="flex items-center gap-1">
              <span className="text-[#2dd4bf] font-extrabold">{githubProfile.publicRepos}</span> repositories
            </span>
            <span className="text-zinc-700">|</span>
            <span className="flex items-center gap-1">
              <span className="text-[#2dd4bf] font-extrabold">{githubProfile.followers}</span> followers
            </span>
            {githubProfile.location && (
              <>
                <span className="text-zinc-700">|</span>
                <span className="text-zinc-500">{githubProfile.location}</span>
              </>
            )}
          </motion.div>
        )}

        {/* Dynamic availability badge */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded bg-[#2dd4bf]/10 border border-[#2dd4bf]/20 text-[#2dd4bf] text-xs font-medium font-mono mb-6"
        >
          <span className="w-2 h-2 rounded-full bg-[#2dd4bf] shadow-[0_0_8px_#2dd4bf]" />
          AVAILABLE FOR FULL-STACK & AI PROJECTS
        </motion.div>

        {/* Catchy headline */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="text-4xl sm:text-5xl md:text-6xl font-display font-extrabold tracking-tight text-white mb-6 leading-tight"
        >
          I build engineered web platforms with{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#2dd4bf] via-teal-100 to-white">
            Smart AI Agents
          </span>
        </motion.h1>

        {/* Subtitle / Bio */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="text-lg md:text-xl text-[#a1a1aa] font-light max-w-2xl mx-auto mb-10 leading-relaxed"
        >
          {config.bio}
        </motion.p>

        {/* Call to Actions & Social Links */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12"
        >
          <button
            onClick={() => onNavigate("projects")}
            className="w-full sm:w-auto px-7 py-3 rounded bg-[#fafafa] hover:bg-zinc-200 text-[#09090b] font-semibold transition-all duration-250 flex items-center justify-center gap-2 group cursor-pointer"
          >
            Explore My Projects
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
          
          <button
            onClick={() => onNavigate("contact")}
            className="w-full sm:w-auto px-7 py-3 rounded bg-transparent hover:bg-[#18181b] text-white border border-[#27272a] hover:border-zinc-700 transition-all font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >
            Get In Touch
          </button>
        </motion.div>

        {/* Quick social bar */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.6 }}
          className="flex items-center justify-center gap-6 text-[#a1a1aa]"
        >
          <a
            href={config.github}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#2dd4bf] transition-colors duration-200 flex items-center gap-1 text-sm font-mono"
            title="GitHub Profile"
          >
            <Github className="w-4 h-4 text-zinc-500 hover:text-[#2dd4bf] transition-colors" />
            <span className="hidden sm:inline">github</span>
          </a>
          <span className="text-zinc-800">/</span>
          <a
            href={config.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#2dd4bf] transition-colors duration-200 flex items-center gap-1 text-sm font-mono"
            title="LinkedIn Profile"
          >
            <Linkedin className="w-4 h-4 text-zinc-500 hover:text-[#2dd4bf] transition-colors" />
            <span className="hidden sm:inline">linkedin</span>
          </a>
          <span className="text-zinc-800">/</span>
          <a
            href={`mailto:${config.email}`}
            className="hover:text-[#2dd4bf] transition-colors duration-200 flex items-center gap-1 text-sm font-mono"
            title="Email Address"
          >
            <Mail className="w-4 h-4 text-zinc-500 hover:text-[#2dd4bf] transition-colors" />
            <span className="hidden sm:inline">email</span>
          </a>
        </motion.div>
      </div>

      {/* Modern bottom divider */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#27272a] to-transparent" />
    </section>
  );
}
