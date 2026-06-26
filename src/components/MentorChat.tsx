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
    <div className="max-w-4xl mx-auto h-[620px] bg-[#141416] rounded-2xl border border-white/[0.04] flex flex-col overflow-hidden shadow-2xl">
      {/* Top Lounge Bar */}
      <div className="p-4 bg-[#141416] border-b border-white/[0.04] flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[#3B7A57] flex items-center justify-center font-black text-xs italic text-white shadow-[0_0_10px_rgba(59,122,87,0.2)]">
            YC
          </div>
          <div>
            <span className="text-xs text-[#88D9A8] font-mono tracking-widest uppercase block font-semibold">LAUNCH ADVISOR LOUNGE</span>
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
                    : "bg-[#3B7A57] text-white italic font-black"
                }`}
              >
                {isUser ? "Me" : "YC"}
              </div>

              <div
                className={`rounded-2xl p-4 text-xs leading-relaxed ${
                  isUser
                    ? "bg-[#3B7A57] text-white font-semibold shadow-[0_4px_15px_rgba(59,122,87,0.1)]"
                    : "bg-[#1C1C1E] text-gray-200 border border-white/[0.04] whitespace-pre-wrap shadow-md"
                }`}
              >
                {msg.content}
                <span
                  className={`block text-[9px] mt-2 font-mono text-right ${
                    isUser ? "text-white/70" : "text-gray-500"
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
            <div className="w-7 h-7 rounded-full shrink-0 bg-[#3B7A57]/20 flex items-center justify-center text-[11px] text-[#88D9A8] italic font-bold">
              YC
            </div>
            <div className="bg-[#1C1C1E] rounded-2xl p-4 text-xs text-gray-400 border border-white/[0.04] flex items-center gap-2">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#88D9A8]" />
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
                  className="p-3 bg-[#141416]/50 hover:bg-[#1C1C1E] border border-white/[0.04] hover:border-[#3B7A57]/20 text-left rounded-xl text-xs text-gray-400 hover:text-white transition-all flex items-center justify-between group cursor-pointer"
                >
                  <span className="font-mono flex items-start gap-2 pr-4 text-xs">
                    <span className="text-[#88D9A8] font-bold font-mono">Q:</span>
                    <span>{sug.label}</span>
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-gray-600 group-hover:text-[#88D9A8] transition-colors shrink-0" />
                </button>
              ))}
            </div>
          </div>
        )}

        <div ref={chatBottomRef} />
      </div>

      {/* Input container */}
      <form onSubmit={sendChatMessage} className="p-4 bg-[#141416] border-t border-white/[0.04] flex gap-2 shrink-0">
        <input
          type="text"
          value={currentUserMsg}
          onChange={(e) => setCurrentUserMsg(e.target.value)}
          placeholder="Ask a technical/scale tradeoff question... (or click a suggestion above)"
          className="flex-1 bg-black/30 border border-white/10 focus:border-[#3B7A57]/30 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#3B7A57]/10 font-mono"
        />
        <button
          type="submit"
          disabled={!currentUserMsg.trim() || isLoading}
          className="px-4 bg-[#3B7A57] hover:bg-[#4FA976] disabled:bg-[#3B7A57]/20 text-white font-semibold rounded-xl transition-all flex items-center justify-center shrink-0 cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
}
