import { motion } from "motion/react";
import { Briefcase, GraduationCap, Award, Terminal, Code, Database, Cpu } from "lucide-react";
import { Skill, Experience } from "../types";

interface AboutProps {
  skills: Skill[];
  experiences: Experience[];
}

export default function About({ skills, experiences }: AboutProps) {
  // Categorize skills
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "frontend":
        return <Code className="w-4 h-4 text-[#2dd4bf]" />;
      case "backend":
        return <Terminal className="w-4 h-4 text-[#2dd4bf]" />;
      case "database":
        return <Database className="w-4 h-4 text-[#2dd4bf]" />;
      default:
        return <Cpu className="w-4 h-4 text-[#2dd4bf]" />;
    }
  };

  const getCategoryTitle = (category: string) => {
    switch (category) {
      case "frontend":
        return "Frontend Orchestration";
      case "backend":
        return "Backend & Infrastructure";
      case "database":
        return "Data Engineering & DBs";
      default:
        return "AI Products & Strategy";
    }
  };

  const skillGroups = ["frontend", "backend", "database", "other"] as const;

  const workExp = experiences.filter((e) => e.type === "work");
  const eduExp = experiences.filter((e) => e.type === "education");

  return (
    <section id="about" className="py-24 px-4 md:px-8 max-w-6xl mx-auto relative">
      <div className="absolute top-1/2 right-0 w-[400px] h-[400px] bg-[#2dd4bf]/2 rounded-full blur-[100px] pointer-events-none" />

      {/* Subsection Title */}
      <div className="mb-16 text-center">
        <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-4">
          Core Skills & Experience
        </h2>
        <div className="w-12 h-0.5 bg-[#2dd4bf] mx-auto" />
        <p className="text-zinc-400 mt-4 max-w-xl mx-auto text-sm font-light">
          A granular view of my development competencies, technical proficiencies, and career journey.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-20">
        {/* SKILLS BOXED COLUMN */}
        <div className="bg-[#18181b] border border-[#27272a] rounded p-6 backdrop-blur-md">
          <h3 className="text-xl font-display font-semibold text-white mb-6 flex items-center gap-2">
            <Award className="w-5 h-5 text-[#2dd4bf]" />
            Technical Superpowers
          </h3>

          <div className="space-y-6">
            {skillGroups.map((cat) => {
              const items = skills.filter((s) => s.category === cat);
              if (items.length === 0) return null;

              return (
                <div key={cat} className="space-y-3.5">
                  <div className="flex items-center gap-2 text-xs font-mono tracking-wider uppercase text-zinc-400 border-b border-[#27272a]/60 pb-1.5">
                    {getCategoryIcon(cat)}
                    {getCategoryTitle(cat)}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {items.map((skill) => (
                      <div 
                        key={skill.id} 
                        className="p-3 rounded bg-[#09090b]/40 border border-[#27272a] hover:border-[#2dd4bf]/40 transition-[#2dd4bf] transition-all"
                      >
                        <div className="flex justify-between items-center mb-1.5">
                          <span className="text-xs font-semibold text-zinc-200">{skill.name}</span>
                          <span className="text-[10px] font-mono text-[#2dd4bf] font-bold">{skill.level}%</span>
                        </div>
                        {/* Custom visual progress bar */}
                        <div className="w-full bg-zinc-800 h-1.5 rounded overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            whileInView={{ width: `${skill.level}%` }}
                            viewport={{ once: true }}
                            transition={{ duration: 1, ease: "easeOut" }}
                            className="bg-[#2dd4bf] h-full shadow-[0_0_8px_rgba(45,212,191,0.3)]"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* TIMELINE COLUMN */}
        <div className="space-y-8">
          {/* Work Chronology */}
          <div className="bg-[#18181b] border border-[#27272a] rounded p-6 backdrop-blur-md">
            <h3 className="text-xl font-display font-semibold text-white mb-6 flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-[#2dd4bf]" />
              Work History
            </h3>

            {workExp.length === 0 ? (
              <p className="text-zinc-500 font-mono text-xs">No experience items registered.</p>
            ) : (
              <div className="space-y-6 relative before:absolute before:left-3.5 before:top-2 before:bottom-2 before:w-px before:bg-[#27272a]">
                {workExp.map((exp, idx) => (
                  <div key={exp.id || idx} className="relative pl-8 group">
                    {/* Circle timeline beacon */}
                    <div className="absolute left-1.5 top-1.5 w-4 h-4 rounded-full bg-[#09090b] border-2 border-[#2dd4bf] flex items-center justify-center group-hover:scale-110 transition-transform">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#2dd4bf] shadow-[0_0_8px_#2dd4bf]" />
                    </div>

                    <div className="space-y-1">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                        <h4 className="text-sm font-semibold text-white">{exp.role}</h4>
                        <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 border border-[#27272a]/40">
                          {exp.duration}
                        </span>
                      </div>
                      <p className="text-xs text-[#2dd4bf] font-medium font-mono">{exp.company}</p>
                      <p className="text-xs text-zinc-400 font-light mt-1.5 leading-relaxed">
                        {exp.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Academic & Certifications Timeline */}
          <div className="bg-[#18181b] border border-[#27272a] rounded p-6 backdrop-blur-md">
            <h3 className="text-xl font-display font-semibold text-white mb-6 flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-[#2dd4bf]" />
              Education & Certifications
            </h3>

            {eduExp.length === 0 ? (
              <p className="text-zinc-500 font-mono text-xs">No educational items listed.</p>
            ) : (
              <div className="space-y-6 relative before:absolute before:left-3.5 before:top-2 before:bottom-2 before:w-px before:bg-[#27272a]">
                {eduExp.map((edu, idx) => (
                  <div key={edu.id || idx} className="relative pl-8 group">
                    <div className="absolute left-1.5 top-1.5 w-4 h-4 rounded-full bg-[#09090b] border-2 border-[#2dd4bf] flex items-center justify-center group-hover:scale-110 transition-transform">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#2dd4bf]" />
                    </div>

                    <div className="space-y-1">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                        <h4 className="text-sm font-semibold text-white">{edu.role}</h4>
                        <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 border border-[#27272a]/40">
                          {edu.duration}
                        </span>
                      </div>
                      <p className="text-xs text-[#2dd4bf] font-medium font-mono">{edu.company}</p>
                      <p className="text-xs text-zinc-400 font-light mt-1.5 leading-relaxed">
                        {edu.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
