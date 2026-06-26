import React, { useState, useEffect, useRef } from "react";
import {
  Compass,
  Rocket,
  Layers,
  MessageSquare,
  RefreshCw,
  Zap,
} from "lucide-react";
import {
  IdeaAnalysisResult,
  DeckAnalysisResult,
  PersonalizedRoadmap,
  ChatMessage,
} from "./types";

import RoadmapView from "./components/RoadmapView";
import IdeationView from "./components/IdeationView";
import PitchView from "./components/PitchView";
import MentorChat from "./components/MentorChat";

export default function App() {
  // Navigation
  const [activeTab, setActiveTab] = useState<"roadmap" | "ideation" | "pitch" | "chat">("roadmap");
  const [isSetupExpanded, setIsSetupExpanded] = useState(true);

  // Project Info
  const [projectTitle, setProjectTitle] = useState("ScaleStream SDK");
  const [sector, setSector] = useState("Developer Tools / Data Pipelines");
  const [targetAudience, setTargetAudience] = useState("Series A CTOs & High-Concurrency DevOps Engineers");
  const [techStack, setTechStack] = useState("PostgreSQL on Supabase, Node/TypeScript API on Render, Vite client on Vercel");
  const [ideaDescription, setIdeaDescription] = useState(
    "A lightweight serverless agent to track slow DB query pools, providing auto-index suggestions directly inside git PR workflows to resolve latency surges."
  );

  // Ingested Transcripts / Advice options
  const defaultTranscripts = [
    {
      id: "seibel",
      author: "Michael Seibel (CEO of YC)",
      text: '"Launch your MVP in 2-3 weeks max. Keep features down to 1 core value. Talk to 10 prospective users every single week. If you aren\'t slightly embarrassed by your launch, you waited too long. Spend your energy talking to founders, not writing microservice infrastructure of doom."',
    },
    {
      id: "graham",
      author: "Paul Graham",
      text: '"Do things that don\'t scale. Recruit your first 10, 50, 100 users manually. Solve their problems with manual backends if you have to. If you are building automated billing/sharding before you have 10 paying customers, you are procrastinating on the hard work of validation."',
    },
    {
      id: "tan",
      author: "Garry Tan",
      text: '"Monolith over microservices. Avoid Kubernetes like the plague for early stages. A single high-ram VPS (Railway, Render, or a simple Linode droplet) can handle 10,000 active users easily. Stay close to the database and use simple, non-blocking stacks."',
    }
  ];

  const [selectedTranscriptId, setSelectedTranscriptId] = useState("tan");
  const [customTranscript, setCustomTranscript] = useState("");
  const [targetedLaunchWeeks, setTargetedLaunchWeeks] = useState(3);

  // States for API responses
  const [roadmap, setRoadmap] = useState<PersonalizedRoadmap | null>(null);
  const [ideaResult, setIdeaResult] = useState<IdeaAnalysisResult | null>(null);
  const [deckResult, setDeckResult] = useState<DeckAnalysisResult | null>(null);

  // Pitch evaluation parameters
  const [pitchText, setPitchText] = useState("ScaleStream auto-optimizes slow SQL bottlenecks inside Node service pods so seed setups don't crash.");
  const [slidesSummary, setSlidesSummary] = useState(
    "Slide 1: Title (ScaleStream SDK). Slide 2: The Problem (Slow database actions crash seed launches). Slide 3: Solution (Auto-indexer serverless agent). Slide 4: Business Model (Seat tier pricing $29/mo). Slide 5: Tech Architecture (Postgre replica proxy + Node analyzer SDK)."
  );
  const [businessModel, setBusinessModel] = useState({
    valueProp: "Avert critical query bottleneck shutdowns instantly with our lightweight agent.",
    customerSegments: "SaaS founders, DevOps leaders, CTOs looking for simple Postgres optimization",
    revenueStreams: "Tiered SaaS subscription $29/mo, auto-scaling up for scale-loaded plans",
    costStructure: "Vercel serverless functions, SQLite/PostgreSQL proxy runners, token logic",
  });

  // Chat parameters
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [currentUserMsg, setCurrentUserMsg] = useState("");
  const [isChatLoading, setIsChatLoading] = useState(false);

  // UI status loaders
  const [isRoadmapLoading, setIsRoadmapLoading] = useState(false);
  const [isIdeaLoading, setIsIdeaLoading] = useState(false);
  const [isDeckLoading, setIsDeckLoading] = useState(false);

  // Errors
  const [roadmapError, setRoadmapError] = useState("");
  const [ideaError, setIdeaError] = useState("");
  const [deckError, setDeckError] = useState("");

  const getActiveTranscriptText = () => {
    if (selectedTranscriptId === "custom") {
      return customTranscript || "Validate quickly and keep tech simple.";
    }
    const found = defaultTranscripts.find(t => t.id === selectedTranscriptId);
    return found ? found.text : "";
  };

  const generateRoadmap = async () => {
    setIsRoadmapLoading(true);
    setRoadmapError("");
    try {
      const activeText = getActiveTranscriptText();
      const res = await fetch("/api/generate-roadmap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transcript: activeText,
          sector,
          currentState: `Stage: idea validation. Chosen stack: ${techStack}. Core idea: ${ideaDescription}`,
          targetedLaunchWeeks,
        }),
      });
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || "Faulty response from API endpoint");
      }
      const data = await res.json();
      setRoadmap(data);
    } catch (e: any) {
      setRoadmapError(e.message || "Failed in prompt integration.");
    } finally {
      setIsRoadmapLoading(false);
    }
  };

  const analyzeIdea = async () => {
    setIsIdeaLoading(true);
    setIdeaError("");
    try {
      const res = await fetch("/api/analyze-idea", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idea: ideaDescription,
          sector,
          targetAudience,
          techStack,
        }),
      });
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || "Faulty response from API idea analyzer");
      }
      const data = await res.json();
      setIdeaResult(data);
    } catch (e: any) {
      setIdeaError(e.message || "Failed idea optimization check.");
    } finally {
      setIsIdeaLoading(false);
    }
  };

  const analyzeDeckAndModel = async () => {
    setIsDeckLoading(true);
    setDeckError("");
    try {
      const res = await fetch("/api/analyze-deck", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pitchText,
          slidesSummary,
          businessModel,
        }),
      });
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || "Faulty response from pitch analyzer");
      }
      const data = await res.json();
      setDeckResult(data);
    } catch (e: any) {
      setDeckError(e.message || "Pitch analysis fell short.");
    } finally {
      setIsDeckLoading(false);
    }
  };

  const sendChatMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!currentUserMsg.trim()) return;

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: currentUserMsg,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    const updatedMessages = [...chatMessages, userMsg];
    setChatMessages(updatedMessages);
    setCurrentUserMsg("");
    setIsChatLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMessages.slice(-10),
          sector,
          ideaSummary: ideaDescription,
        }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || "Lounge response failed");
      }
      const data = await res.json();

      const assistantMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: data.content,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setChatMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      const errorMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: `Error: ${err.message || "Connection fault. Validate your server configurations."}`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setChatMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsChatLoading(false);
    }
  };

  // Chat window auto-scroll
  const chatBottomRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatMessages, isChatLoading]);

  // Initial Seed
  useEffect(() => {
    if (!roadmap) {
      generateRoadmap();
    }
  }, []);

  const initChatLounge = () => {
    if (chatMessages.length === 0) {
      setChatMessages([
        {
          id: "welcome",
          role: "assistant",
          content: `Hey team! I'm Michael, your technical partner. 

Engineers make the best founders because they can build their own MVPs, but they have a massive blindspot: falling in love with backend scaling before finding any early users. Let's talk layout, business dynamics, index configurations or how to survive week 1 of launch.

Drop me your burning technical trade-off question! (e.g. "Should I store this raw logs json in PgBouncer-cached JSONB columns or set up an S3 lake?")`,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    }
  };

  return (
    <div className="w-full h-screen bg-[#0F1512] text-gray-200 font-sans flex overflow-hidden">
      {/* Left Sidebar Navigation */}
      <aside className="w-76 bg-[#161E1A] border-r border-white/[0.04] flex flex-col shrink-0 overflow-y-auto">
        <div className="p-6 shrink-0">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-9 h-9 bg-gradient-to-tr from-[#3B7A57] to-[#88D9A8] rounded-lg flex items-center justify-center font-black text-[#1B2E24] text-xl transform rotate-3 shadow-[0_0_15px_rgba(59,122,87,0.25)]">
              Y
            </div>
            <div>
              <h1 className="text-sm font-black tracking-widest text-white leading-none uppercase font-mono">Y-Architect</h1>
              <span className="text-[9px] text-[#88D9A8]/90 font-mono tracking-widest uppercase">Tech Founder Edition</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5">
            <button
              onClick={() => setActiveTab("roadmap")}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border text-left transition-all duration-300 cursor-pointer ${
                activeTab === "roadmap"
                  ? "bg-white/[0.03] border-[#3B7A57]/30 text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)]"
                  : "bg-transparent border-transparent text-gray-400 hover:text-white hover:bg-white/[0.01]"
              }`}
            >
              <div className="flex items-center gap-3">
                <Rocket className={`w-4 h-4 transition-colors ${activeTab === "roadmap" ? "text-[#88D9A8]" : "text-gray-500"}`} />
                <span className="text-xs font-semibold uppercase tracking-wider font-sans">Founder Roadmap</span>
              </div>
            </button>

            <button
              onClick={() => setActiveTab("ideation")}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border text-left transition-all duration-300 cursor-pointer ${
                activeTab === "ideation"
                  ? "bg-white/[0.03] border-[#3B7A57]/30 text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)]"
                  : "bg-transparent border-transparent text-gray-400 hover:text-white hover:bg-white/[0.01]"
              }`}
            >
              <div className="flex items-center gap-3">
                <Compass className={`w-4 h-4 transition-colors ${activeTab === "ideation" ? "text-[#88D9A8]" : "text-gray-500"}`} />
                <span className="text-xs font-semibold uppercase tracking-wider font-sans">Idea Validation & TAM</span>
              </div>
            </button>

            <button
              onClick={() => setActiveTab("pitch")}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border text-left transition-all duration-300 cursor-pointer ${
                activeTab === "pitch"
                  ? "bg-white/[0.03] border-[#3B7A57]/30 text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)]"
                  : "bg-transparent border-transparent text-gray-400 hover:text-white hover:bg-white/[0.01]"
              }`}
            >
              <div className="flex items-center gap-3">
                <Layers className={`w-4 h-4 transition-colors ${activeTab === "pitch" ? "text-[#88D9A8]" : "text-gray-500"}`} />
                <span className="text-xs font-semibold uppercase tracking-wider font-sans">Pitch & Canvas</span>
              </div>
            </button>

            <button
              onClick={() => {
                setActiveTab("chat");
                initChatLounge();
              }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border text-left transition-all duration-300 cursor-pointer ${
                activeTab === "chat"
                  ? "bg-white/[0.03] border-[#3B7A57]/30 text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)]"
                  : "bg-transparent border-transparent text-gray-400 hover:text-white hover:bg-white/[0.01]"
              }`}
            >
              <div className="flex items-center gap-3">
                <MessageSquare className={`w-4 h-4 transition-colors ${activeTab === "chat" ? "text-[#88D9A8]" : "text-gray-500"}`} />
                <span className="text-xs font-semibold uppercase tracking-wider font-sans">YC Mentor Lounge</span>
              </div>
              <span className="text-[10px] bg-[#3B7A57]/10 text-[#88D9A8] font-mono px-2 py-0.5 rounded border border-[#3B7A57]/20">
                AI Match
              </span>
            </button>
          </nav>
        </div>

        {/* Dynamic Warning Indicator on DB/Debt status limits */}
        <div className="mt-auto p-6 border-t border-white/[0.04] shrink-0">
          <div className="p-4 rounded-xl bg-[#3B7A57]/5 border border-[#3B7A57]/10">
            <p className="text-[10px] text-[#88D9A8] font-mono font-semibold uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-[#88D9A8]" /> Architecture Directive
            </p>
            <p className="text-xs text-gray-400 leading-normal font-sans">
              Talk to 10 customers directly before scaling Postgres replication sets. Speed is feature 1.
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 bg-[#0F1512] overflow-hidden">
        {/* Top Header */}
        <header className="h-20 border-b border-white/[0.04] px-8 bg-[#161E1A]/50 backdrop-blur-md flex items-center justify-between shrink-0">
          <div>
            <span className="text-[9px] text-gray-500 font-mono uppercase tracking-widest block mb-0.5">
              GROWTH SPACE & INTERACTION PORTAL
            </span>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#88D9A8] shadow-[0_0_8px_#88D9A8]"></span>
              <h2 className="text-sm font-bold text-white relative font-sans">
                {projectTitle}
              </h2>
              <span className="text-[10px] font-mono text-gray-400 bg-white/5 px-2 py-0.5 rounded border border-white/10 select-none">
                {sector}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => {
                if (activeTab === "roadmap") generateRoadmap();
                if (activeTab === "ideation") analyzeIdea();
                if (activeTab === "pitch") analyzeDeckAndModel();
              }}
              className="px-4 py-2 bg-white/5 hover:bg-white/10 text-xs text-gray-300 hover:text-white rounded-lg border border-white/10 transition-all flex items-center gap-2 font-medium cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Re-sync Advisor
            </button>
          </div>
        </header>

        {/* Collapsible Spacious Project Setup Cockpit */}
        <div className="px-8 pt-6 shrink-0">
          <div className={`bg-[#161E1A] rounded-2xl border ${isSetupExpanded ? 'border-[#3B7A57]/15 shadow-[0_12px_40px_rgba(0,10,5,0.4)]' : 'border-white/5'} p-5 transition-all duration-300`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-1.5 h-1.5 rounded-full bg-[#88D9A8] shadow-[0_0_8px_#88D9A8]"></div>
                <h3 className="text-xs font-semibold tracking-widest text-gray-300 uppercase font-mono">
                  Interactive Setup & Core Context
                </h3>
                {!isSetupExpanded && (
                  <span className="text-xs text-gray-500 font-sans hidden md:inline-block truncate max-w-lg border-l border-white/10 pl-3 ml-1">
                    {projectTitle} • {sector} • <span className="italic">"{ideaDescription}"</span>
                  </span>
                )}
              </div>
              <button
                onClick={() => setIsSetupExpanded(!isSetupExpanded)}
                className="px-3 py-1 bg-white/5 hover:bg-white/10 border border-white/5 hover:border-[#3B7A57]/30 text-[10px] text-gray-300 hover:text-white rounded-lg transition-all font-mono cursor-pointer"
              >
                {isSetupExpanded ? "▲ Hide Workspace Setup" : "▼ Expand Workspace Setup"}
              </button>
            </div>

            {isSetupExpanded && (
              <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in">
                <div className="lg:col-span-4 space-y-4">
                  <div>
                    <label className="block text-[10px] text-gray-400 font-mono mb-1.5 uppercase tracking-wider">PROJECT NAME</label>
                    <input
                      id="proj-title-input"
                      type="text"
                      value={projectTitle}
                      onChange={(e) => setProjectTitle(e.target.value)}
                      className="w-full bg-black/30 border border-white/10 focus:border-[#3B7A57]/40 rounded-xl py-2.5 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#3B7A57]/10 font-bold transition-all"
                      placeholder="e.g. ScaleStream SDK"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 font-mono mb-1.5 uppercase tracking-wider">SECTOR / INDUSTRY</label>
                    <input
                      id="sector-input"
                      type="text"
                      value={sector}
                      onChange={(e) => setSector(e.target.value)}
                      className="w-full bg-black/30 border border-white/10 focus:border-[#3B7A57]/40 rounded-xl py-2.5 px-3 text-xs text-[#88D9A8] focus:outline-none focus:ring-1 focus:ring-[#3B7A57]/10 font-mono transition-all"
                      placeholder="e.g. Developer Tools"
                    />
                  </div>
                </div>
                <div className="lg:col-span-8">
                  <div>
                    <label className="block text-[10px] text-gray-400 font-mono mb-1.5 uppercase tracking-wider">STARTUP IDEA SUMMARY (Foundational context for the AI Advisor)</label>
                    <textarea
                      id="idea-desc-input"
                      rows={4}
                      value={ideaDescription}
                      onChange={(e) => setIdeaDescription(e.target.value)}
                      className="w-full bg-black/30 border border-white/10 focus:border-[#3B7A57]/40 rounded-xl p-3 text-xs text-gray-200 focus:outline-none focus:ring-1 focus:ring-[#3B7A57]/10 font-sans leading-relaxed transition-all"
                      placeholder="Describe the core problem you solve and why your approach works."
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Dynamic Inner Stage */}
        <div className="flex-1 overflow-y-auto p-8">
          {activeTab === "roadmap" && (
            <RoadmapView
              defaultTranscripts={defaultTranscripts}
              selectedTranscriptId={selectedTranscriptId}
              setSelectedTranscriptId={setSelectedTranscriptId}
              customTranscript={customTranscript}
              setCustomTranscript={setCustomTranscript}
              targetedLaunchWeeks={targetedLaunchWeeks}
              setTargetedLaunchWeeks={setTargetedLaunchWeeks}
              generateRoadmap={generateRoadmap}
              roadmap={roadmap}
              isLoading={isRoadmapLoading}
              error={roadmapError}
            />
          )}

          {activeTab === "ideation" && (
            <IdeationView
              targetAudience={targetAudience}
              setTargetAudience={setTargetAudience}
              techStack={techStack}
              setTechStack={setTechStack}
              ideaDescription={ideaDescription}
              setIdeaDescription={setIdeaDescription}
              analyzeIdea={analyzeIdea}
              ideaResult={ideaResult}
              isLoading={isIdeaLoading}
              error={ideaError}
            />
          )}

          {activeTab === "pitch" && (
            <PitchView
              pitchText={pitchText}
              setPitchText={setPitchText}
              slidesSummary={slidesSummary}
              setSlidesSummary={setSlidesSummary}
              businessModel={businessModel}
              setBusinessModel={setBusinessModel}
              analyzeDeck={analyzeDeckAndModel}
              deckResult={deckResult}
              isLoading={isDeckLoading}
              error={deckError}
            />
          )}

          {activeTab === "chat" && (
            <MentorChat
              chatMessages={chatMessages}
              currentUserMsg={currentUserMsg}
              setCurrentUserMsg={setCurrentUserMsg}
              sendChatMessage={sendChatMessage}
              isLoading={isChatLoading}
              chatBottomRef={chatBottomRef}
            />
          )}
        </div>
      </main>
    </div>
  );
}
