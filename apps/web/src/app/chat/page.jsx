import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  MessageSquare,
  Send,
  User,
  Bot,
  ShieldAlert,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import useHandleStreamResponse from "@/utils/useHandleStreamResponse";
import { motion, AnimatePresence } from "motion/react";

export default function ChatPage() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hello! I'm your SkinNet Assistant. How can I help you with your skin health today?",
    },
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const [streamingContent, setStreamingContent] = useState("");
  const scrollRef = useRef(null);

  const onFinish = useCallback((content) => {
    setMessages((prev) => [...prev, { role: "assistant", content }]);
    setStreamingContent("");
    setIsTyping(false);
  }, []);

  const handleStreamResponse = useHandleStreamResponse({
    onChunk: setStreamingContent,
    onFinish,
  });

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, streamingContent]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;

    const userMsg = { role: "user", content: input };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: input,
          history: messages.slice(-6), // Send last 6 messages for context
        }),
      });

      if (!response.ok) throw new Error("Chat failed");
      handleStreamResponse(response);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "I'm sorry, I'm having trouble connecting right now. Please try again.",
        },
      ]);
      setIsTyping(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] lg:h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b px-6 py-4 flex items-center justify-between shadow-sm relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
            <Bot className="text-emerald-600" size={24} />
          </div>
          <div>
            <h1 className="font-bold text-gray-900">SkinNet Assistant</h1>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs text-emerald-600 font-semibold uppercase tracking-wider">
                Online
              </span>
            </div>
          </div>
        </div>
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg text-xs font-bold border border-blue-100">
          <Sparkles size={14} />
          Graph-RAG Enabled
        </div>
      </div>

      {/* Messages Area */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6"
      >
        <div className="max-w-4xl mx-auto space-y-6">
          {messages.map((msg, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex items-start gap-4 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm
                ${msg.role === "user" ? "bg-[#2563EB] text-white" : "bg-white text-emerald-600 border border-emerald-100"}`}
              >
                {msg.role === "user" ? <User size={20} /> : <Bot size={20} />}
              </div>
              <div
                className={`max-w-[80%] p-4 rounded-2xl shadow-sm leading-relaxed
                ${
                  msg.role === "user"
                    ? "bg-[#2563EB] text-white rounded-tr-none"
                    : "bg-white text-gray-800 rounded-tl-none border border-gray-100"
                }`}
              >
                <p className="text-sm md:text-base whitespace-pre-wrap">
                  {msg.content}
                </p>
              </div>
            </motion.div>
          ))}

          {/* Streaming Message */}
          {streamingContent && (
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-white border border-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 shadow-sm">
                <Bot size={20} />
              </div>
              <div className="max-w-[80%] p-4 bg-white text-gray-800 rounded-2xl rounded-tl-none border border-gray-100 shadow-sm leading-relaxed">
                <p className="text-sm md:text-base whitespace-pre-wrap">
                  {streamingContent}
                </p>
              </div>
            </div>
          )}

          {/* Typing Indicator */}
          {isTyping && !streamingContent && (
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-white border border-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                <Bot size={20} />
              </div>
              <div className="bg-white p-4 rounded-2xl rounded-tl-none border border-gray-100 shadow-sm flex gap-1">
                <div className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce" />
                <div className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce [animation-delay:0.2s]" />
                <div className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce [animation-delay:0.4s]" />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Warning Alert */}
      <div className="px-6 py-2 bg-red-50 border-t border-red-100 flex items-center justify-center gap-2">
        <ShieldAlert className="text-red-600" size={14} />
        <span className="text-[10px] md:text-xs text-red-700 font-medium text-center">
          DISCLAIMER: AI suggestions are for informational purposes only.
          Consult a professional dermatologist.
        </span>
      </div>

      {/* Input Area */}
      <div className="bg-white border-t p-4 md:p-6">
        <form
          onSubmit={handleSubmit}
          className="max-w-4xl mx-auto flex gap-3 bg-gray-50 p-2 rounded-2xl border focus-within:border-[#2563EB] focus-within:ring-2 focus-within:ring-[#2563EB]/10 transition-all"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about skin conditions, treatments, or community tips..."
            className="flex-1 bg-transparent px-4 py-2 outline-none text-gray-700"
            disabled={isTyping}
          />
          <button
            type="submit"
            disabled={isTyping || !input.trim()}
            className="bg-[#2563EB] text-white p-3 rounded-xl shadow-lg shadow-[#2563EB]/20 hover:bg-[#1D4ED8] transition-all disabled:opacity-50 disabled:shadow-none"
          >
            <Send size={20} />
          </button>
        </form>
      </div>
    </div>
  );
}
