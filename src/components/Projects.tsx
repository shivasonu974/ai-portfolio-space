import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Github, ExternalLink, Sparkles, Folder, Info, X, Star, GitFork, Book, Terminal } from "lucide-react";
import { Project } from "../types";

interface ProjectsProps {
  projects: Project[];
  githubRepos?: any[];
  githubLoading?: boolean;
  githubProfile?: any | null;
}

export default function Projects({ projects, githubRepos = [], githubLoading = false, githubProfile = null }: ProjectsProps) {
  const [projectSource, setProjectSource] = useState<"showcase" | "github">("showcase");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [activeModalProject, setActiveModalProject] = useState<any | null>(null);

  // Dynamically compile categories from registered project records
  const uniqueCategories = ["All", ...Array.from(new Set(projects.map(p => p.category)))];

  const filteredProjects = selectedCategory === "All"
    ? projects
    : projects.filter(p => p.category === selectedCategory);

  return (
    <section id="projects" className="py-24 px-4 md:px-8 max-w-6xl mx-auto relative">
      <div className="absolute bottom-1/4 left-0 w-[300px] h-[300px] bg-[#2dd4bf]/2 rounded-full blur-[100px] pointer-events-none" />

      {/* Header */}
      <div className="mb-12 text-center">
        <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-4">
          Project Center
        </h2>
        <div className="w-12 h-0.5 bg-[#2dd4bf] mx-auto" />
        <p className="text-zinc-400 mt-4 max-w-xl mx-auto text-sm font-light">
          Browse through curated professional product launches or sync directly with active live repositories on GitHub.
        </p>
      </div>

      {/* SOURCE SWITCH PILL */}
      <div className="flex bg-[#121214] border border-[#27272a]/80 p-1.5 rounded max-w-md mx-auto mb-12">
        <button
          onClick={() => setProjectSource("showcase")}
          className={`flex-1 py-2 text-xs font-mono font-medium rounded transition-all cursor-pointer ${
            projectSource === "showcase"
              ? "bg-[#27272a] text-[#2dd4bf] font-bold shadow-sm"
              : "text-zinc-400 hover:text-zinc-200"
          }`}
        >
          CURATED SHOWCASE
        </button>
        <button
          onClick={() => setProjectSource("github")}
          className={`flex-1 py-2 text-xs font-mono font-medium rounded transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            projectSource === "github"
              ? "bg-[#2dd4bf] text-zinc-950 font-bold shadow-md"
              : "text-zinc-400 hover:text-zinc-200"
          }`}
        >
          <Github className="w-3.5 h-3.5" />
          GITHUB LIVE REPOS {githubRepos.length > 0 && `(${githubRepos.length})`}
        </button>
      </div>

      {projectSource === "showcase" ? (
        <>
          {/* Curated Category Filter Chips */}
          <div className="flex flex-wrap items-center justify-center gap-2 mb-12 animate-fade-in">
            {uniqueCategories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded text-xs font-mono font-medium transition-all cursor-pointer border ${
                  selectedCategory === cat
                    ? "bg-[#fafafa] text-[#09090b] border-transparent shadow-md"
                    : "bg-[#18181b] text-zinc-400 border border-[#27272a] hover:text-[#fafafa] hover:border-zinc-700"
                }`}
              >
                {cat.toUpperCase()}
              </button>
            ))}
          </div>

          {/* CURATED GRID */}
          {filteredProjects.length === 0 ? (
            <div className="text-center py-20 bg-[#18181b] border border-[#27272a] rounded">
              <Folder className="w-10 h-10 text-zinc-650 mx-auto mb-4" />
              <p className="text-zinc-500 font-mono text-sm">No projects currently listed under this category.</p>
            </div>
          ) : (
            <motion.div 
              layout
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              <AnimatePresence mode="popLayout">
                {filteredProjects.map((project) => (
                  <motion.div
                    key={project.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.4 }}
                    className="group relative flex flex-col justify-between h-full rounded bg-[#18181b] hover:bg-[#18181b]/80 border border-[#27272a] hover:border-[#2dd4bf]/40 p-5 backdrop-blur-md transition-all duration-300"
                  >
                    <div>
                      {/* Category badging */}
                      <div className="flex items-center justify-between gap-2 mb-4">
                        <span className="text-[10px] font-mono uppercase bg-[#09090b] text-[#2dd4bf] px-2 py-0.5 rounded border border-[#27272a]">
                          {project.category}
                        </span>
                        {project.featured && (
                          <span className="text-[9px] font-mono uppercase bg-[#2dd4bf]/10 text-[#2dd4bf] px-2 py-0.5 rounded border border-[#2dd4bf]/20 flex items-center gap-1 font-semibold">
                            <Sparkles className="w-3 h-3 text-[#2dd4bf] animate-pulse" />
                            Featured
                          </span>
                        )}
                      </div>

                      {/* Title & Info */}
                      <h3 className="text-lg font-display font-medium text-white group-hover:text-[#2dd4bf] transition-colors duration-200 mb-2">
                        {project.title}
                      </h3>
                      <p className="text-xs text-zinc-400 font-light leading-relaxed mb-6 line-clamp-3">
                        {project.description}
                      </p>
                    </div>

                    {/* Tech Pills & Actions */}
                    <div className="space-y-4">
                      {/* Technology Tags */}
                      <div className="flex flex-wrap gap-1.5 pointer-events-none">
                        {project.techStack.slice(0, 4).map((tech, i) => (
                          <span key={i} className="text-[10px] font-mono bg-[#09090b]/80 text-zinc-400 px-2 py-0.5 rounded border border-[#27272a]/60">
                            {tech}
                          </span>
                        ))}
                        {project.techStack.length > 4 && (
                          <span className="text-[10px] font-mono text-zinc-500 bg-[#09090b]/40 px-1.5 py-0.5 rounded">
                            +{project.techStack.length - 4}
                          </span>
                        )}
                      </div>

                      {/* Action buttons footer */}
                      <div className="flex items-center justify-between border-t border-[#27272a]/60 pt-4 mt-2">
                        <button
                          onClick={() => setActiveModalProject(project)}
                          className="px-3 py-1.5 text-xs text-zinc-350 hover:text-white flex items-center gap-1.5 hover:bg-zinc-800 border border-transparent rounded font-mono transition-all cursor-pointer"
                        >
                          <Info className="w-3.5 h-3.5 text-zinc-400" />
                          DETAILS
                        </button>

                        <div className="flex items-center gap-3">
                          {project.githubUrl && (
                            <a
                              href={project.githubUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="p-1 px-2 border border-[#27272a] text-zinc-400 hover:text-white bg-[#09090b]/40 hover:bg-[#18181b] rounded flex items-center gap-1 text-[11px] font-mono transition-all"
                            >
                              <Github className="w-3.5 h-3.5" />
                              CODE
                            </a>
                          )}
                          {project.liveUrl && (
                            <a
                              href={project.liveUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="p-1 px-2 text-[#09090b] hover:text-[#09090b] bg-[#2dd4bf] hover:bg-[#2dd4bf]/90 flex items-center gap-1 text-[11px] rounded font-mono font-medium transition-all"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              LIVE
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </>
      ) : (
        /* GITHUB LIVE REPOS */
        <div className="space-y-8 animate-fade-in">
          {githubLoading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <div className="w-8 h-8 border-2 border-[#2dd4bf] border-t-transparent rounded-full animate-spin" />
              <p className="text-xs font-mono text-zinc-500 uppercase tracking-widest">Querying GitHub Public API...</p>
            </div>
          ) : githubRepos.length === 0 ? (
            <div className="text-center py-20 bg-[#18181b] border border-[#27272a] rounded">
              <Terminal className="w-10 h-10 text-zinc-650 mx-auto mb-4 animate-pulse" />
              <p className="text-zinc-500 font-mono text-sm max-w-md mx-auto">
                No active repositories found or request rate-limited. Double check the configured GitHub profile link.
              </p>
            </div>
          ) : (
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {githubRepos.map((repo: any) => (
                <div
                  key={repo.id}
                  className="flex flex-col justify-between h-full rounded bg-[#111112] hover:bg-[#18181b]/50 border border-[#27272a]/80 hover:border-[#2dd4bf]/40 p-5 transition-all duration-300 group"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-[9px] font-mono bg-[#09090b] text-[#2dd4bf] border border-[#27272a] px-2 py-0.5 rounded uppercase font-semibold">
                        {repo.techStack[0] || "Repository"}
                      </span>
                      <Book className="w-4 h-4 text-zinc-600 shrink-0" />
                    </div>

                    <a
                      href={repo.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-base font-display font-semibold text-white group-hover:text-[#2dd4bf] hover:underline transition-colors block mb-2 break-all"
                    >
                      {repo.title}
                    </a>

                    <p className="text-xs text-zinc-400 font-light leading-relaxed mb-6 line-clamp-3">
                      {repo.description}
                    </p>
                  </div>

                  <div className="border-t border-[#27272a]/40 pt-4 space-y-3 mt-2">
                    {/* Live GitHub Stats */}
                    <div className="flex items-center justify-between text-xs font-mono text-zinc-500">
                      <div className="flex items-center gap-4">
                        <span className="flex items-center gap-1 hover:text-white transition-colors" title="Stars">
                          <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500/20" />
                          {repo.stars}
                        </span>
                        <span className="flex items-center gap-1 hover:text-white transition-colors" title="Forks">
                          <GitFork className="w-3.5 h-3.5 text-zinc-500" />
                          {repo.forks}
                        </span>
                      </div>
                      
                      {repo.size && (
                        <span className="text-[10px] text-zinc-650">
                          {(repo.size / 1024).toFixed(1)} MB
                        </span>
                      )}
                    </div>

                    {/* Launch external repo code */}
                    <div className="flex justify-end gap-2 pt-1">
                      <a
                        href={repo.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="w-full text-center py-2 border border-[#27272a]/80 hover:border-zinc-700 bg-[#09090b]/40 hover:bg-[#18181b] rounded text-[11px] font-mono text-zinc-300 hover:text-white transition-all flex items-center justify-center gap-1.5"
                      >
                        <Github className="w-3.5 h-3.5" />
                        VIEW SOURCE CODE
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </div>
      )}

      {/* DETAIL MODAL OVERLAY */}
      <AnimatePresence>
        {activeModalProject && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop cover */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveModalProject(null)}
              className="absolute inset-0 bg-[#09090b]/85 backdrop-blur-md cursor-pointer"
            />

            {/* Modal Body */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: "spring", duration: 0.5 }}
              className="relative w-full max-w-xl bg-[#18181b] border border-[#27272a] rounded p-6 md:p-8 shadow-2xl z-10 overflow-hidden"
            >
              <div className="absolute top-0 right-0 left-0 h-1 bg-gradient-to-r from-[#2dd4bf] to-teal-600" />
              
              <button
                onClick={() => setActiveModalProject(null)}
                className="absolute top-4 right-4 p-1.5 hover:bg-[#27272a] border border-[#27272a] rounded-full text-zinc-400 hover:text-white cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="mb-6 mt-2">
                <span className="text-[10px] font-mono tracking-widest uppercase bg-[#09090b] text-[#2dd4bf] px-2.5 py-1 rounded border border-[#27272a]">
                  {activeModalProject.category}
                </span>
                <h3 className="text-2xl font-display font-semibold text-white mt-4">
                  {activeModalProject.title}
                </h3>
              </div>

              <div className="space-y-4">
                <div>
                  <h4 className="text-xs uppercase font-mono text-zinc-400 mb-1.5 font-bold tracking-wider">PROJECT DESCRIPTION</h4>
                  <p className="text-sm font-light text-zinc-350 leading-relaxed">
                    {activeModalProject.description}
                  </p>
                </div>

                <div>
                  <h4 className="text-xs uppercase font-mono text-zinc-400 mb-2 font-bold tracking-wider">TECHNOLOGY STACK INTEGRATED</h4>
                  <div className="flex flex-wrap gap-2">
                    {activeModalProject.techStack && activeModalProject.techStack.map((tech: string, i: number) => (
                      <span key={i} className="text-xs font-mono bg-[#09090b] border border-[#27272a] text-zinc-300 px-2.5 py-1 rounded">
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action buttons footer */}
              <div className="flex flex-col sm:flex-row gap-3 pt-8 mt-6 border-t border-[#27272a]/80">
                {activeModalProject.liveUrl && (
                  <a
                    href={activeModalProject.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full sm:w-1/2 py-3 text-center bg-[#2dd4bf] hover:bg-[#2dd4bf]/90 text-[#09090b] font-mono text-xs font-semibold rounded flex items-center justify-center gap-2 transition-all duration-200"
                  >
                    <ExternalLink className="w-4 h-4" />
                    LAUNCH ACTIVE DEPLOYMENT
                  </a>
                )}
                {activeModalProject.githubUrl && (
                  <a
                    href={activeModalProject.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full sm:w-1/2 py-3 text-center bg-transparent hover:bg-zinc-800 text-white font-mono text-xs border border-[#27272a] rounded flex items-center justify-center gap-2 transition-all"
                  >
                    <Github className="w-4 h-4" />
                    SOURCE REPOSITORY
                  </a>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
