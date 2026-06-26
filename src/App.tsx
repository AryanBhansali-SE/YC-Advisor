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

  const [selectedTranscriptId, setSelectedTranscriptId] = useState("seibel");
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
      if (!res.ok) throw new Error("Faulty response from API endpoint");
      const data = await res.json();
      setRoadmap(data);
    } catch (e: any) {
      setRoadmapError(e.message || "Failed in prompt integration. Check GEMINI_API_KEY.");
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
      if (!res.ok) throw new Error("Faulty response from API idea analyzer");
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
      if (!res.ok) throw new Error("Faulty response from pitch analyzer");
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

      if (!res.ok) throw new Error("Lounge response failed");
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
    <div className="w-full h-screen bg-[#0A0A0A] text-gray-200 font-sans flex overflow-hidden">
      {/* Left Sidebar Navigation */}
      <aside className="w-80 bg-[#111111] border-r border-white/5 flex flex-col shrink-0 overflow-y-auto">
        <div className="p-6 shrink-0">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-9 h-9 bg-orange-500 rounded flex items-center justify-center font-black text-[#0A0A0A] text-xl transform rotate-3 shadow-[0_0_15px_rgba(249,115,22,0.3)]">
              Y
            </div>
            <div>
              <h1 className="text-sm font-black tracking-tight text-white leading-none uppercase">Y-Architect</h1>
              <span className="text-[9px] text-orange-500/80 font-mono tracking-widest uppercase">Tech Founder Edition</span>
            </div>
          </div>

          {/* Setup Project Meta */}
          <div className="mb-6 p-4 rounded-xl bg-white/[0.02] border border-white/5 space-y-3.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono tracking-wider text-gray-500 uppercase">Interactive Setup</span>
              <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse"></span>
            </div>

            <div>
              <label className="block text-[9px] text-gray-400 font-mono mb-1 uppercase tracking-wider">PROJECT NAME</label>
              <input
                id="proj-title-input"
                type="text"
                value={projectTitle}
                onChange={(e) => setProjectTitle(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-lg py-1.5 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-orange-500 font-bold"
              />
            </div>

            <div>
              <label className="block text-[9px] text-gray-400 font-mono mb-1 uppercase tracking-wider">SECTOR / INDUSTRY</label>
              <input
                id="sector-input"
                type="text"
                value={sector}
                onChange={(e) => setSector(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-lg py-1.5 px-3 text-xs text-orange-400 focus:outline-none focus:ring-1 focus:ring-orange-500 font-mono"
              />
            </div>

            <div>
              <label className="block text-[9px] text-gray-400 font-mono mb-1 uppercase tracking-wider">STARTUP IDEA SUMMARY</label>
              <textarea
                id="idea-desc-input"
                rows={3}
                value={ideaDescription}
                onChange={(e) => setIdeaDescription(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-lg py-1.5 px-3 text-[11px] text-gray-300 focus:outline-none focus:ring-1 focus:ring-orange-500 font-sans"
              />
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5">
            <button
              onClick={() => setActiveTab("roadmap")}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border text-left transition-all cursor-pointer ${
                activeTab === "roadmap"
                  ? "bg-white/5 border-orange-500/30 text-white shadow-inner"
                  : "bg-transparent border-transparent text-gray-400 hover:text-white hover:bg-white/[0.01]"
              }`}
            >
              <div className="flex items-center gap-3">
                <Rocket className="w-4 h-4 text-orange-500" />
                <span className="text-xs font-semibold uppercase tracking-wider">Founder Roadmap</span>
              </div>
            </button>

            <button
              onClick={() => setActiveTab("ideation")}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border text-left transition-all cursor-pointer ${
                activeTab === "ideation"
                  ? "bg-white/5 border-orange-500/30 text-white shadow-inner"
                  : "bg-transparent border-transparent text-gray-400 hover:text-white hover:bg-white/[0.01]"
              }`}
            >
              <div className="flex items-center gap-3">
                <Compass className="w-4 h-4 text-orange-500" />
                <span className="text-xs font-semibold uppercase tracking-wider">Idea Validation & TAM</span>
              </div>
            </button>

            <button
              onClick={() => setActiveTab("pitch")}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border text-left transition-all cursor-pointer ${
                activeTab === "pitch"
                  ? "bg-white/5 border-orange-500/30 text-white shadow-inner"
                  : "bg-transparent border-transparent text-gray-400 hover:text-white hover:bg-white/[0.01]"
              }`}
            >
              <div className="flex items-center gap-3">
                <Layers className="w-4 h-4 text-orange-500" />
                <span className="text-xs font-semibold uppercase tracking-wider">Pitch & Canvas</span>
              </div>
            </button>

            <button
              onClick={() => {
                setActiveTab("chat");
                initChatLounge();
              }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border text-left transition-all cursor-pointer ${
                activeTab === "chat"
                  ? "bg-white/5 border-orange-500/30 text-white shadow-inner"
                  : "bg-transparent border-transparent text-gray-400 hover:text-white hover:bg-white/[0.01]"
              }`}
            >
              <div className="flex items-center gap-3">
                <MessageSquare className="w-4 h-4 text-orange-500" />
                <span className="text-xs font-semibold uppercase tracking-wider">YC Mentor Lounge</span>
              </div>
              <span className="text-[10px] bg-orange-500/10 text-orange-400 font-mono px-2 py-0.5 rounded border border-orange-500/20">
                AI Match
              </span>
            </button>
          </nav>
        </div>

        {/* Dynamic Warning Indicator on DB/Debt status limits */}
        <div className="mt-auto p-6 border-t border-white/5 shrink-0">
          <div className="p-4 rounded-xl bg-orange-500/5 border border-orange-500/10">
            <p className="text-[10px] text-orange-400 font-mono font-bold uppercase tracking-widest mb-1 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-orange-500" /> Architecture Directive
            </p>
            <p className="text-xs text-gray-400 leading-normal">
              Talk to 10 customers directly before scaling Postgres replication sets. Speed is feature 1.
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 bg-[#0A0A0A] overflow-hidden">
        {/* Top Header */}
        <header className="h-20 border-b border-white/5 px-8 flex items-center justify-between shrink-0">
          <div>
            <span className="text-[9px] text-gray-500 font-mono uppercase tracking-widest block mb-0.5">
              GROWTH SPACE & INTERATION PORTAL
            </span>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-orange-500 shadow-[0_0_8px_#f97316]"></span>
              <h2 className="text-sm font-bold text-white relative">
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
              className="px-3.5 py-1.5 bg-[#1F1F1F] hover:bg-[#2A2A2A] text-xs text-gray-300 hover:text-white rounded-lg border border-white/10 transition-all flex items-center gap-1.5 font-medium cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Re-sync Advisor
            </button>
          </div>
        </header>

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
