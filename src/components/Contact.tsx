import React, { useState } from "react";
import { Send, CheckCircle, Mail, MapPin, MessageCircle } from "lucide-react";
import { PortfolioConfig } from "../types";

interface ContactProps {
  config: PortfolioConfig;
}

export default function Contact({ config }: ContactProps) {
  const [senderName, setSenderName] = useState<string>("");
  const [senderEmail, setSenderEmail] = useState<string>("");
  const [content, setContent] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [success, setSuccess] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!senderName || !senderEmail || !content) return;

    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ senderName, senderEmail, content })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to deliver message.");
      }

      setSuccess(true);
      setSenderName("");
      setSenderEmail("");
      setContent("");
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="contact" className="py-24 px-4 md:px-8 max-w-6xl mx-auto relative">
      <div className="absolute top-1/2 left-1/4 w-[400px] h-[400px] bg-[#2dd4bf]/2 rounded-full blur-[120px] pointer-events-none" />

      {/* Header */}
      <div className="mb-16 text-center">
        <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-4">
          Get In Touch
        </h2>
        <div className="w-12 h-0.5 bg-[#2dd4bf] mx-auto" />
        <p className="text-zinc-400 mt-4 max-w-xl mx-auto text-sm font-light">
          Have an exciting project opening, or want to build smart full-stack features together? Drop a line!
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* CONTACT CHANNELS */}
        <div className="lg:col-span-5 bg-[#18181b] border border-[#27272a] rounded p-6 md:p-8 backdrop-blur-md flex flex-col justify-between space-y-8">
          <div>
            <h3 className="text-lg font-display font-medium text-white mb-2">
              Let's open a conversation
            </h3>
            <p className="text-xs text-zinc-400 leading-relaxed font-light">
              Don't hesitate to reach out! I track my server inbox daily and will get back to you within 24 hours. Alternatively, send an inquiry directly via email.
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex gap-4 items-start">
              <div className="w-10 h-10 rounded bg-[#09090b] border border-[#27272a] flex items-center justify-center shrink-0">
                <Mail className="w-4 h-4 text-[#2dd4bf]" />
              </div>
              <div>
                <h4 className="text-xs font-mono uppercase text-zinc-500 tracking-wider">Direct Email</h4>
                <a href={`mailto:${config.email}`} className="text-sm font-mono text-zinc-200 hover:text-[#2dd4bf] transition-colors">
                  {config.email}
                </a>
              </div>
            </div>

            <div className="flex gap-4 items-start">
              <div className="w-10 h-10 rounded bg-[#09090b] border border-[#27272a] flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4 text-[#2dd4bf]" />
              </div>
              <div>
                <h4 className="text-xs font-mono uppercase text-zinc-500 tracking-wider">Location Profile</h4>
                <p className="text-sm text-zinc-200">
                  San Francisco, CA (Remote Friendly)
                </p>
              </div>
            </div>

            <div className="flex gap-4 items-start">
              <div className="w-10 h-10 rounded bg-[#09090b] border border-[#27272a] flex items-center justify-center shrink-0">
                <MessageCircle className="w-4 h-4 text-[#2dd4bf]" />
              </div>
              <div>
                <h4 className="text-xs font-mono uppercase text-zinc-500 tracking-wider">Social channels</h4>
                <div className="flex items-center gap-3 mt-1 text-zinc-400">
                  <a href={config.github} target="_blank" rel="noreferrer" className="hover:text-[#2dd4bf] transition-colors font-mono text-xs">
                    GitHub
                  </a>
                  <span className="text-zinc-800 font-mono text-xs">|</span>
                  <a href={config.linkedin} target="_blank" rel="noreferrer" className="hover:text-[#2dd4bf] transition-colors font-mono text-xs">
                    LinkedIn
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Quick aesthetic note */}
          <div className="text-[10px] font-mono p-3 bg-[#09090b]/60 border border-[#27272a] text-zinc-500 rounded">
            ⚡ MESSAGE PERSISTENCE GUARANTEE: Inquiries are dispatched and saved in our Node server memory database securely.
          </div>
        </div>

        {/* FEED INBOX MESSAGE FORM */}
        <div className="lg:col-span-7 bg-[#18181b]/40 border border-[#27272a] rounded p-6 md:p-8 backdrop-blur-md">
          {success ? (
            <div className="py-12 text-center space-y-4">
              <div className="w-16 h-16 bg-[#2dd4bf]/10 border-2 border-[#2dd4bf]/30 rounded-full flex items-center justify-center mx-auto text-[#2dd4bf]">
                <CheckCircle className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-display font-semibold text-white">Message Delivered!</h3>
              <p className="text-xs text-zinc-400 max-w-sm mx-auto leading-relaxed">
                Thank you so much! Your query was written to the server's database successfully. Check back under the 'Console' to view your messages!
              </p>
              <button
                onClick={() => setSuccess(false)}
                className="px-5 py-2.5 bg-transparent hover:bg-zinc-800 border border-[#27272a] cursor-pointer text-zinc-200 text-xs font-mono rounded transition-all"
              >
                SEND ANOTHER MESSAGE
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <h3 className="text-lg font-display font-medium text-white">Send a Message Details</h3>

              {errorMsg && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-mono rounded">
                  {errorMsg}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="name-input" className="block text-xs font-mono text-zinc-400 uppercase tracking-wider">Your Name <span className="text-[#2dd4bf]">*</span></label>
                  <input
                    id="name-input"
                    type="text"
                    required
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder="Jessica Doe"
                    className="w-full bg-[#09090b] border border-[#27272a] focus:border-[#2dd4bf]/50 focus:outline-none transition-all px-4 py-3 text-xs rounded text-zinc-100 placeholder:text-zinc-650"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="email-input" className="block text-xs font-mono text-zinc-400 uppercase tracking-wider">Your Email <span className="text-[#2dd4bf]">*</span></label>
                  <input
                    id="email-input"
                    type="email"
                    required
                    value={senderEmail}
                    onChange={(e) => setSenderEmail(e.target.value)}
                    placeholder="jessica@company.com"
                    className="w-full bg-[#09090b] border border-[#27272a] focus:border-[#2dd4bf]/50 focus:outline-none transition-all px-4 py-3 text-xs rounded text-zinc-100 placeholder:text-zinc-650"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="message-input" className="block text-xs font-mono text-zinc-400 uppercase tracking-wider">Your Message Content <span className="text-[#2dd4bf]">*</span></label>
                <textarea
                  id="message-input"
                  required
                  rows={4}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Tell me about your product timelines, team positions, or architectural questions..."
                  className="w-full bg-[#09090b] border border-[#27272a] focus:border-[#2dd4bf]/50 focus:outline-none transition-all px-4 py-3 text-xs rounded text-zinc-100 placeholder:text-zinc-650"
                />
              </div>

              <button
                type="submit"
                disabled={loading || !senderName || !senderEmail || !content}
                className="w-full py-3 rounded bg-[#fafafa] hover:bg-zinc-200 disabled:bg-[#18181b]/50 disabled:text-zinc-500 text-[#09090b] font-mono font-semibold text-xs transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading ? (
                  "DELIVERING TO BACKEND DATABASE..."
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    DELIVER SECURE MESSAGE
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
