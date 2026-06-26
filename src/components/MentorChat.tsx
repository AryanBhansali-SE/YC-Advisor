import React from "react";
import { Send, RefreshCw, Sparkles, MessageSquare, ArrowRight, ShieldAlert } from "lucide-react";
import { ChatMessage } from "../types";

interface MentorChatProps {
  chatMessages: ChatMessage[];
  currentUserMsg: string;
  setCurrentUserMsg: (text: string) => void;
  sendChatMessage: (e?: React.FormEvent) => void;
  isLoading: boolean;
  chatBottomRef: React.RefObject<HTMLDivElement | null>;
}

export default function MentorChat({
  chatMessages,
  currentUserMsg,
  setCurrentUserMsg,
  sendChatMessage,
  isLoading,
  chatBottomRef,
}: MentorChatProps) {
  // Suggest some quick trade-offs for immediate testing
  const suggestions = [
    {
      label: "Should I build single-tenant database architecture or multi-tenant Postgres schemas?",
      prompt: "I am a solo engineer trying to decide on multi-tenant Postgres schemas vs single-tenant databases for a B2B SaaS startup. Keep it simple and focus on early speed."
    },
    {
      label: "Which cloud provider has the lowest operational friction? Render, Vercel, or AWS ECS?",
      prompt: "Give me a brutal critique of VPS/managed options like Render, Railway vs AWS ECS or physical k8s for early startup MVP development. Name specific cost & headache points."
    },
    {
      label: "Do we really need automated unit testing and CI setup for a 2-week MVP?",
      prompt: "My cofounder is demanding we write 90% unit test coverage and configure automated Jest mock pipelines before launching our MVP next week. Does YC approve of this or is it technical procrastination? Explain bottom-up why."
    }
  ];

  return (
    <div className="max-w-4xl mx-auto h-[620px] bg-[#141414] rounded-2xl border border-white/5 flex flex-col overflow-hidden shadow-2xl">
      {/* Top Lounge Bar */}
      <div className="p-4 bg-[#1B1B1B] border-b border-white/5 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-orange-600 flex items-center justify-center font-bold text-xs italic text-black">
            YC
          </div>
          <div>
            <span className="text-xs text-orange-400 font-mono tracking-widest uppercase block">LAUNCH ADVISOR LOUNGE</span>
            <span className="text-[11px] text-gray-400">Michael Seibel & Paul Graham Synthesizers</span>
          </div>
        </div>
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
      </div>

      {/* Messages Room */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {chatMessages.map((msg) => {
          const isUser = msg.role === "user";
          return (
            <div
              key={msg.id}
              className={`flex gap-3 max-w-[85%] ${
                isUser ? "ml-auto flex-row-reverse" : "mr-auto"
              }`}
            >
              <div
                className={`w-7 h-7 rounded-full shrink-0 flex items-center justify-center text-[10px] font-bold ${
                  isUser
                    ? "bg-white/10 text-gray-200"
                    : "bg-orange-600 text-black italic font-black"
                }`}
              >
                {isUser ? "Me" : "YC"}
              </div>

              <div
                className={`rounded-2xl p-4 text-xs leading-relaxed ${
                  isUser
                    ? "bg-orange-500 text-black font-medium"
                    : "bg-[#1C1C1C] text-gray-200 border border-white/5 whitespace-pre-wrap"
                }`}
              >
                {msg.content}
                <span
                  className={`block text-[9px] mt-2 font-mono text-right ${
                    isUser ? "text-black/60" : "text-gray-500"
                  }`}
                >
                  {msg.timestamp}
                </span>
              </div>
            </div>
          );
        })}

        {isLoading && (
          <div className="flex gap-3 max-w-[80%] mr-auto items-center animate-pulse">
            <div className="w-7 h-7 rounded-full shrink-0 bg-orange-600/30 flex items-center justify-center text-[11px] text-orange-400 italic font-bold">
              YC
            </div>
            <div className="bg-[#1C1C1C] rounded-2xl p-4 text-xs text-gray-400 border border-white/5 flex items-center gap-2">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-orange-400" />
              Mentor is reviewing stack implications ...
            </div>
          </div>
        )}

        {/* suggestion bubbles to keep typing low on small dev environments */}
        {chatMessages.length <= 1 && !isLoading && (
          <div className="pt-4 space-y-3">
            <p className="text-[10px] font-mono text-gray-500 uppercase tracking-widest pl-1">
              PROMPT SUGGESTIONS (CHALLENGE THE ARCHITECT)
            </p>
            <div className="grid grid-cols-1 gap-2.5">
              {suggestions.map((sug, sIdx) => (
                <button
                  key={sIdx}
                  onClick={() => {
                    setCurrentUserMsg(sug.prompt);
                  }}
                  className="p-3 bg-black/40 hover:bg-white/[0.02] border border-white/5 hover:border-orange-500/20 text-left rounded-xl text-xs text-gray-400 hover:text-white transition-all flex items-center justify-between group"
                >
                  <span className="font-mono flex items-start gap-2 pr-4 text-xs">
                    <span className="text-orange-500 font-bold font-mono">Q:</span>
                    <span>{sug.label}</span>
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-gray-600 group-hover:text-orange-500 transition-colors shrink-0" />
                </button>
              ))}
            </div>
          </div>
        )}

        <div ref={chatBottomRef} />
      </div>

      {/* Input container */}
      <form onSubmit={sendChatMessage} className="p-4 bg-[#1B1B1B] border-t border-white/5 flex gap-2 shrink-0">
        <input
          type="text"
          value={currentUserMsg}
          onChange={(e) => setCurrentUserMsg(e.target.value)}
          placeholder="Ask a technical/scale tradeoff question... (or click a suggestion above)"
          className="flex-1 bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-orange-500 font-mono"
        />
        <button
          type="submit"
          disabled={!currentUserMsg.trim() || isLoading}
          className="px-4 bg-orange-500 hover:bg-orange-600 disabled:bg-orange-500/20 text-black font-bold rounded-xl transition-all flex items-center justify-center shrink-0 cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
}
