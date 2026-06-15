export interface Project {
  id: string;
  title: string;
  description: string;
  category: string;
  techStack: string[];
  liveUrl?: string;
  githubUrl?: string;
  featured: boolean;
}

export interface Skill {
  id: string;
  name: string;
  category: "frontend" | "backend" | "database" | "other";
  level: number; // 0 to 100
}

export interface Experience {
  id: string;
  role: string;
  company: string;
  duration: string;
  description: string;
  type: "work" | "education";
}

export interface Message {
  id: string;
  senderName: string;
  senderEmail: string;
  content: string;
  timestamp: number;
}

export interface PortfolioConfig {
  name: string;
  title: string;
  bio: string;
  email: string;
  github: string;
  linkedin: string;
  passcode: string;
  customPrompt: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: number;
}
