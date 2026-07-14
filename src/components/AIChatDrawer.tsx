import React, { useState, useRef, useEffect } from "react";
import { MessageSquare, X, Send, Sparkles, Coffee, User } from "lucide-react";
import { CartItemDetails } from "../types";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface AIChatDrawerProps {
  currentCart: CartItemDetails[];
}

export default function AIChatDrawer({ currentCart }: AIChatDrawerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Hello! 🍫 Welcome to A.S Chocolate Powder RCB. I am your Virtual Chocolate Barista, crafted by Aashish Sharma. I can recommend the perfect cocoa blends, share premium hot chocolate recipes, or help you navigate our store. What are you craving today?"
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll chat
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const sendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    const userMsg: Message = { role: "user", content: textToSend };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/gemini/assist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMsg],
          currentCart
        })
      });

      if (!response.ok) {
        throw new Error("Failed to communicate with Barista AI");
      }

      const data = await response.json();
      setMessages(prev => [...prev, { role: "assistant", content: data.reply }]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [
        ...prev,
        {
          role: "assistant",
          content: "Oops! ☕ It looks like my barista milk frothed over. I couldn't reach the server right now. Feel free to call Aashish Sharma directly at +91 8360780792 for quick support!"
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const quickQuestions = [
    "Share a rich hot chocolate recipe 🥛",
    "Which blend is best for sugar control? 🌱",
    "What makes A.S Chocolate Powder premium? ✨",
    "Show me dark chocolate details 🍫"
  ];

  return (
    <>
      {/* Floating Launcher Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        id="btn-toggle-barista-ai"
        className="fixed bottom-6 right-6 z-40 bg-amber-800 hover:bg-amber-900 text-amber-50 p-4 rounded-full shadow-2xl flex items-center justify-center border-2 border-amber-300/40 hover:scale-105 transition-all duration-300 group cursor-pointer"
        title="Chat with Chocolate Barista AI"
      >
        <Coffee className="w-6 h-6 animate-pulse group-hover:rotate-12 transition-transform" />
        <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-500 ease-out whitespace-nowrap text-xs font-bold pl-0 group-hover:pl-2">
          Barista AI
        </span>
        <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold">
          Live
        </span>
      </button>

      {/* Floating Chat Drawer */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 w-full max-w-sm h-[500px] z-40 flex flex-col bg-stone-900 border border-amber-800/40 rounded-2xl shadow-2xl overflow-hidden animate-in slide-in-from-bottom duration-300">
          
          {/* Header */}
          <div className="bg-gradient-to-r from-amber-900 to-amber-950 px-4 py-3 flex items-center justify-between border-b border-amber-800/30">
            <div className="flex items-center gap-2">
              <div className="bg-amber-800 p-1.5 rounded-full border border-amber-400/30">
                <Sparkles className="text-amber-300 w-4 h-4 animate-pulse" />
              </div>
              <div>
                <h3 className="text-xs font-black tracking-wide text-amber-100 uppercase">Barista AI</h3>
                <p className="text-[9px] text-amber-300/70">A.S Velvet Assistant</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-stone-400 hover:text-white p-1 rounded-full transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages Grid */}
          <div
            ref={scrollRef}
            className="flex-1 p-4 overflow-y-auto space-y-4 bg-stone-950 text-xs leading-relaxed"
          >
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex gap-2 ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                {m.role === "assistant" && (
                  <div className="bg-amber-900/40 p-1.5 rounded-full h-7 w-7 flex items-center justify-center border border-amber-800/50 flex-shrink-0">
                    <Coffee className="text-amber-300 w-3.5 h-3.5" />
                  </div>
                )}
                <div
                  className={`max-w-[78%] p-3 rounded-2xl ${
                    m.role === "user"
                      ? "bg-amber-800 text-white rounded-tr-none"
                      : "bg-stone-900 text-stone-200 border border-stone-800 rounded-tl-none"
                  }`}
                >
                  <p className="whitespace-pre-line">{m.content}</p>
                </div>
                {m.role === "user" && (
                  <div className="bg-stone-800 p-1.5 rounded-full h-7 w-7 flex items-center justify-center border border-stone-700 flex-shrink-0">
                    <User className="text-stone-400 w-3.5 h-3.5" />
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex gap-2 justify-start">
                <div className="bg-amber-900/40 p-1.5 rounded-full h-7 w-7 flex items-center justify-center border border-amber-800/50 flex-shrink-0 animate-spin">
                  <Coffee className="text-amber-300 w-3.5 h-3.5" />
                </div>
                <div className="bg-stone-900 text-stone-400 border border-stone-800 p-3 rounded-2xl rounded-tl-none max-w-[78%]">
                  <p className="italic animate-pulse">Frothing cocoa powder...</p>
                </div>
              </div>
            )}
          </div>

          {/* Quick Suggestions list */}
          <div className="px-3 py-2 bg-stone-900 border-t border-stone-800 flex gap-1.5 overflow-x-auto no-scrollbar scroll-smooth">
            {quickQuestions.map((q, idx) => (
              <button
                key={idx}
                onClick={() => sendMessage(q)}
                className="bg-stone-950 hover:bg-amber-900/30 text-[10px] text-amber-200 hover:text-amber-100 border border-amber-900/30 px-2.5 py-1 rounded-full whitespace-nowrap transition-colors cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input form */}
          <form
            onSubmit={handleSubmit}
            className="p-3 bg-stone-900 border-t border-stone-800 flex gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask recipes, chocolate tips..."
              className="flex-1 bg-stone-950 border border-stone-800 focus:border-amber-800 focus:outline-none rounded-xl px-3 py-2 text-xs text-stone-100 placeholder-stone-500"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="bg-amber-800 hover:bg-amber-900 text-white p-2 rounded-xl transition-colors disabled:opacity-50 cursor-pointer flex items-center justify-center"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

        </div>
      )}
    </>
  );
}
