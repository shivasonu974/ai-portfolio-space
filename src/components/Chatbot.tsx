import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Send, Sparkles, AlertCircle, Bot, User } from "lucide-react";
import { ChatMessage } from "../types";

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      sender: "bot",
      text: "Hi there! I am Alex's AI Portfolio Agent, powered by Google Gemini. Would you like to know about my projects, frontend stacks, skill timeline, or how to contact me directly?",
      timestamp: Date.now()
    }
  ]);
  const [inputVal, setInputVal] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Auto scroll to bottom when new messages arrive
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, loading]);

  const suggestions = [
    "What projects have you built?",
    "Tell me about your tech experiences",
    "How can I contact you?",
    "What AI integration skills do you have?"
  ];

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    setErrorText(null);
    const userMessage: ChatMessage = {
      id: "msg_" + Date.now(),
      sender: "user",
      text: textToSend,
      timestamp: Date.now()
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputVal("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: textToSend,
          history: messages.slice(-8) // Send recent message slots to preserve some conversation flow
        })
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || "Communication failed.");
      }

      const botMessage: ChatMessage = {
        id: "bot_msg_" + Date.now(),
        sender: "bot",
        text: data.reply || "I've processed your prompt. Ask me anything else!",
        timestamp: Date.now()
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (err: any) {
      console.error(err);
      setErrorText(err.message || "Failed to reach Gemini proxy.");
      
      // Fallback response inside the chat bubble
      const errorFallbackMsg: ChatMessage = {
        id: "err_fallback_" + Date.now(),
        sender: "bot",
        text: "My backend is resting. Please ensure that you have your GEMINI_API_KEY environment variable provided in AI Studio secrets dashboard so I can formulate a real-time smart answering profile!",
        timestamp: Date.now()
      };
      setMessages((prev) => [...prev, errorFallbackMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-40 font-sans">
      <AnimatePresence>
        {!isOpen && (
          // COLLAPSED LAUNCHER BUTTON
          <motion.button
            layoutId="chatbot_card"
            onClick={() => setIsOpen(true)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center gap-2 px-5 py-3 bg-[#09090b] text-[#2dd4bf] hover:text-[#2dd4bf]/90 border border-[#2dd4bf]/60 rounded shadow-2xl hover:bg-[#18181b]/80 transition-all text-sm font-mono cursor-pointer"
          >
            <Sparkles className="w-4 h-4 animate-pulse relative -top-0.5 text-[#2dd4bf]" />
            CHAT WITH MY AI AGENT
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isOpen && (
          // EXPANDED CHAT CONTAINERCARD
          <motion.div
            layoutId="chatbot_card"
            className="w-[92vw] sm:w-[420px] h-[550px] bg-[#18181b] border border-[#27272a] rounded shadow-2xl flex flex-col justify-between overflow-hidden"
          >
            {/* Header */}
            <div className="p-4 bg-[#09090b] border-b border-[#27272a] flex items-center justify-between relative">
              <div className="absolute top-0 right-0 left-0 h-0.5 bg-[#2dd4bf]" />
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded bg-[#2dd4bf]/10 border border-[#2dd4bf]/20 flex items-center justify-center">
                  <Bot className="w-5 h-5 text-[#2dd4bf]" />
                </div>
                <div>
                  <h3 className="text-xs font-mono font-medium text-white tracking-wide uppercase flex items-center gap-1.5">
                    Alex's Portfolio Agent
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#2dd4bf] animate-ping" />
                  </h3>
                  <p className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest">Powered by Gemini 3.5</p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 hover:bg-[#27272a] border border-[#27272a] rounded text-zinc-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* MESSAGE FEED SCROLLCONTAINER */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#09090b]/20">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex gap-2.5 max-w-[85%] ${
                    msg.sender === "user" ? "ml-auto flex-row-reverse" : ""
                  }`}
                >
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 border ${
                      msg.sender === "user"
                        ? "bg-[#27272a] border-[#27272a]"
                        : "bg-[#2dd4bf]/10 border-[#2dd4bf]/20"
                    }`}
                  >
                    {msg.sender === "user" ? (
                      <User className="w-3.5 h-3.5 text-zinc-350" />
                    ) : (
                      <Bot className="w-3.5 h-3.5 text-[#2dd4bf]" />
                    )}
                  </div>
                  <div
                    className={`p-3 rounded text-xs leading-relaxed font-light ${
                      msg.sender === "user"
                        ? "bg-[#27272a] text-zinc-100 rounded-tr-none border border-[#27272a]/60"
                        : "bg-[#09090b] text-zinc-200 rounded-tl-none border border-[#27272a]/60"
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}

              {/* Loader */}
              {loading && (
                <div className="flex gap-2.5 max-w-[80%]">
                  <div className="w-6 h-6 rounded-full bg-[#2dd4bf]/10 border border-[#2dd4bf]/20 flex items-center justify-center shrink-0">
                    <Bot className="w-3.5 h-3.5 text-[#2dd4bf]" />
                  </div>
                  <div className="p-3 bg-[#09090b] text-zinc-400 rounded rounded-tl-none border border-[#27272a]/60 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#2dd4bf] animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#2dd4bf] animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#2dd4bf] animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              )}

              {errorText && (
                <div className="flex items-center gap-2 px-3 py-2 bg-red-500/10 border border-red-500/20 rounded text-red-400 text-xs font-mono">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  API offline model proxy warning
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Suggestion Prompt Chips */}
            {messages.length < 4 && (
              <div className="px-4 pt-2 pb-1 flex flex-wrap gap-1.5 bg-[#09090b]/20 border-t border-[#27272a]/40">
                {suggestions.map((s, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendMessage(s)}
                    className="px-2.5 py-1 text-[10px] text-zinc-400 hover:text-[#2dd4bf] bg-[#09090b] border border-[#27272a] rounded hover:border-[#2dd4bf]/40 cursor-pointer select-none transition-all font-mono"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}

            {/* Form Input Footer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage(inputVal);
              }}
              className="p-3 bg-[#09090b] border-t border-[#27272a] flex items-center gap-2"
            >
              <input
                type="text"
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                placeholder="Ask about project tech or career..."
                className="flex-1 bg-[#18181b] border border-[#27272a] focus:border-[#2dd4bf]/50 focus:outline-none transition-all px-3 py-2 text-xs rounded text-zinc-100 placeholder:text-zinc-650"
              />
              <button
                type="submit"
                disabled={!inputVal.trim() || loading}
                className="p-2.5 bg-[#fafafa] hover:bg-zinc-200 disabled:bg-[#18181b] disabled:text-zinc-600 text-[#09090b] rounded flex items-center justify-center transition-all cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
