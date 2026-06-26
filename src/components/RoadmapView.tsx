import React from "react";
import {
  BookOpen,
  Play,
  RefreshCw,
  Cpu,
  Users,
  Database,
  TrendingUp,
  AlertTriangle,
  Sparkles,
  Server,
} from "lucide-react";
import { PersonalizedRoadmap } from "../types";

interface RoadmapViewProps {
  defaultTranscripts: Array<{ id: string; author: string; text: string }>;
  selectedTranscriptId: string;
  setSelectedTranscriptId: (id: string) => void;
  customTranscript: string;
  setCustomTranscript: (text: string) => void;
  targetedLaunchWeeks: number;
  setTargetedLaunchWeeks: (weeks: number) => void;
  generateRoadmap: () => void;
  roadmap: PersonalizedRoadmap | null;
  isLoading: boolean;
  error: string;
}

export default function RoadmapView({
  defaultTranscripts,
  selectedTranscriptId,
  setSelectedTranscriptId,
  customTranscript,
  setCustomTranscript,
  targetedLaunchWeeks,
  setTargetedLaunchWeeks,
  generateRoadmap,
  roadmap,
  isLoading,
  error,
}: RoadmapViewProps) {
  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Configuration Panel */}
      <div className="bg-[#141416] rounded-2xl border border-white/[0.04] p-6 shadow-[0_8px_30px_rgba(0,0,0,0.3)]">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-white tracking-wide uppercase flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[#88D9A8]" />
            Configure YC Transcript Alignment
          </h3>
          <span className="text-xs text-[#88D9A8] bg-[#3B7A57]/10 px-2.5 py-1 rounded border border-[#3B7A57]/20 font-mono">
            {targetedLaunchWeeks} Week Sprint To MVP
          </span>
        </div>

        <p className="text-xs text-gray-400 mb-6 leading-relaxed">
          Select an iconic YC partner wisdom statement or input custom guidance transcripts (e.g. from a speech or essay). Your roadmap will prioritize the core essence of that tactical validation advice.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {defaultTranscripts.map((t) => (
            <button
              key={t.id}
              onClick={() => setSelectedTranscriptId(t.id)}
              className={`p-4 rounded-xl text-left border transition-all flex flex-col justify-between cursor-pointer ${
                selectedTranscriptId === t.id
                  ? "bg-[#3B7A57]/10 border-[#3B7A57]/30 text-white shadow-[0_0_20px_rgba(59,122,87,0.06)]"
                  : "bg-black/30 border-white/5 text-gray-400 hover:border-white/10"
              }`}
            >
              <div className="text-xs font-bold text-[#88D9A8] mb-2">{t.author}</div>
              <p className="text-[11px] leading-relaxed italic line-clamp-4">
                {t.text}
              </p>
            </button>
          ))}
        </div>

        {/* Custom Input */}
        <div className="mb-6 bg-black/40 p-4 rounded-xl border border-white/5">
          <div className="flex items-center justify-between mb-2">
            <button
              onClick={() => setSelectedTranscriptId("custom")}
              className={`text-xs font-bold font-mono transition-all px-3 py-1 rounded cursor-pointer ${
                selectedTranscriptId === "custom"
                  ? "bg-[#3B7A57] text-white font-semibold"
                  : "bg-[#222222] text-gray-300 hover:text-white"
              }`}
            >
              Custom Ingested Advice Transcript
            </button>
            {selectedTranscriptId === "custom" && (
              <span className="text-[10px] text-[#88D9A8]">Pasted advice transcript will be honored</span>
            )}
          </div>
          {selectedTranscriptId === "custom" && (
            <textarea
              rows={3}
              value={customTranscript}
              onChange={(e) => setCustomTranscript(e.target.value)}
              placeholder="Paste transcripts from Gary Tan, Michael Seibel, Paul Graham YouTube videos or essays..."
              className="w-full bg-[#111] border border-white/10 rounded-lg p-2.5 text-xs text-gray-200 mt-2 focus:outline-none focus:ring-1 focus:ring-[#3B7A57]"
            />
          )}
        </div>

        {/* Action Bottom */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/5">
          <div className="flex items-center gap-3">
            <span className="text-xs text-gray-400 font-mono">MVP TARGETED TIMELINE:</span>
            <div className="flex items-center gap-1.5 bg-black/50 p-1.5 rounded-lg border border-white/10">
              {[2, 3, 4, 6].map((weeks) => (
                <button
                  key={weeks}
                  onClick={() => setTargetedLaunchWeeks(weeks)}
                  className={`px-3 py-1 text-xs rounded transition-all font-mono cursor-pointer ${
                    targetedLaunchWeeks === weeks
                      ? "bg-[#3B7A57] text-white font-semibold"
                      : "text-gray-400 hover:text-white"
                  }`}
                >
                  {weeks}W
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={generateRoadmap}
            disabled={isLoading}
            className="px-6 py-2.5 bg-[#3B7A57] hover:bg-[#4FA976] disabled:bg-[#3B7A57]/20 text-white font-semibold text-xs rounded-xl shadow-lg transition-all flex items-center gap-2 cursor-pointer"
          >
            {isLoading ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                Synthesizing...
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-black" />
                Generate Tailored Roadmap
              </>
            )}
          </button>
        </div>
      </div>

      {/* Loading state placeholders */}
      {isLoading && (
        <div className="bg-[#141416] border border-[#3B7A57]/10 rounded-2xl p-12 text-center space-y-4">
          <div className="w-12 h-12 bg-[#3B7A57]/10 rounded-full flex items-center justify-center mx-auto animate-bounce border border-[#3B7A57]/30">
            <Sparkles className="w-6 h-6 text-[#88D9A8] animate-spin" />
          </div>
          <div>
            <h4 className="text-white font-semibold">Running bottom-up compiler...</h4>
            <p className="text-xs text-gray-500 mt-1">Ingesting advice, optimizing tech decisions, planning launch criteria.</p>
          </div>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-950/20 border border-red-500/30 rounded-xl text-xs text-red-400 animate-fade-in">
          <AlertTriangle className="w-4 h-4 inline mr-2 align-middle text-red-500 font-mono" />
          Error generating technical roadmap: {error}. Make sure your Gemini API Key is active.
        </div>
      )}

      {/* Results panel */}
      {roadmap && !isLoading && (
        <div className="space-y-8 animate-fade-in">
          <div className="bg-[#141416] rounded-2xl border border-white/[0.04] p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-[0_8px_30px_rgba(0,0,0,0.3)]">
            <div className="space-y-1">
              <span className="text-[10px] text-[#88D9A8] font-mono tracking-widest uppercase block">
                TAILORED LEAN EXECUTION ROADMAP
              </span>
              <h3 className="text-xl font-bold text-white">
                {roadmap.roadmapTitle || "Personalized Engineering Roadmap"}
              </h3>
              <p className="text-xs text-gray-400 italic font-mono">
                &ldquo;{roadmap.philosophyCore}&rdquo;
              </p>
            </div>
            <div className="bg-[#3B7A57]/5 border border-[#3B7A57]/20 px-4 py-3 rounded-xl flex flex-col items-center shrink-0">
              <span className="text-[10px] text-[#88D9A8] font-mono">ESTIMATED LAUNCH</span>
              <span className="text-lg font-black text-white">{targetedLaunchWeeks} Weeks</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Week Sprints */}
            <div className="md:col-span-2 space-y-6">
              <h4 className="text-xs font-mono text-gray-500 uppercase tracking-widest pl-1">
                Sprints Schedule
              </h4>

              {roadmap.sprints?.map((sprint, idx) => (
                <div
                  key={idx}
                  className="bg-[#141416] rounded-2xl border border-white/[0.04] p-6 space-y-4 hover:border-white/10 transition-all hover:shadow-[0_4px_20px_rgba(0,0,0,0.2)]"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] bg-[#3B7A57]/10 border border-[#3B7A57]/20 text-[#88D9A8] px-2 py-0.5 rounded font-mono">
                        {sprint.period || `Week ${idx + 1}`}
                      </span>
                      <h5 className="text-sm font-bold text-white mt-2">
                        {sprint.focus}
                      </h5>
                    </div>
                    <span className="text-[11px] font-mono text-gray-500 bg-white/5 px-2 py-1 rounded">
                      Sprint {idx + 1}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    {/* Technical Tasks */}
                    <div className="bg-black/40 rounded-xl p-4 border border-white/5">
                      <p className="text-xs font-mono font-bold text-gray-400 border-b border-white/5 pb-1.5 mb-2 flex items-center gap-1.5">
                        <Cpu className="w-3.5 h-3.5 text-[#88D9A8]" /> Technical Tasks
                      </p>
                      <ul className="space-y-1.5">
                        {sprint.technicalTasks?.map((task, tIdx) => (
                          <li key={tIdx} className="text-xs text-gray-300 flex items-start gap-1.5">
                            <span className="text-[#88D9A8] text-xs shrink-0 select-none">•</span>
                            <span>{task}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Validation Tasks */}
                    <div className="bg-black/40 rounded-xl p-4 border border-white/5">
                      <p className="text-xs font-mono font-bold text-gray-400 border-b border-white/5 pb-1.5 mb-2 flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-sky-400" /> Validation Focus
                      </p>
                      <ul className="space-y-1.5">
                        {sprint.validationTasks?.map((valTask, vIdx) => (
                          <li key={vIdx} className="text-xs text-gray-300 flex items-start gap-1.5">
                            <span className="text-sky-400 text-xs shrink-0 select-none">•</span>
                            <span>{valTask}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Tech Debt Explicit Support */}
                  <div className="p-3 bg-white/[0.02] rounded-xl border border-white/5 flex items-start gap-2">
                    <span className="text-xs bg-[#3B7A57]/10 font-bold font-mono text-[#88D9A8] px-1.5 py-0.5 rounded shrink-0">
                      APPROVED SPEED DEBT
                    </span>
                    <p className="text-[11px] text-gray-400 italic">
                      &ldquo;{sprint.debtAllowed}&rdquo;
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Architecture Details */}
            <div className="space-y-6 animate-fade-in">
              <h4 className="text-xs font-mono text-gray-500 uppercase tracking-widest pl-1">
                Architecture Blueprint
              </h4>

              <div className="bg-[#121214]/90 backdrop-blur-md rounded-2xl border border-white/[0.04] p-6 space-y-5 sticky top-4 shadow-[0_12px_40px_rgba(0,0,0,0.4)]">
                <div>
                  <p className="text-[11px] font-semibold text-[#88D9A8] uppercase tracking-widest mb-2 flex items-center gap-2">
                    <Database className="w-3.5 h-3.5" /> Database Route
                  </p>
                  <p className="text-xs text-gray-300 bg-white/[0.01] p-3.5 rounded-xl border border-white/[0.03] leading-relaxed font-sans">
                    {roadmap.infrastructureBlueprint?.database || "Simple Postgres RDS"}
                  </p>
                </div>

                <div>
                  <p className="text-[11px] font-semibold text-sky-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                    <Server className="w-3.5 h-3.5" /> Hosting Pipeline
                  </p>
                  <p className="text-xs text-gray-300 bg-white/[0.01] p-3.5 rounded-xl border border-white/[0.03] leading-relaxed font-sans">
                    {roadmap.infrastructureBlueprint?.hosting || "Managed Containers (Render, Railway, or fly.io)"}
                  </p>
                </div>

                <div>
                  <p className="text-[11px] font-semibold text-emerald-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                    <TrendingUp className="w-3.5 h-3.5" /> Monitoring (Lean)
                  </p>
                  <p className="text-xs text-gray-300 bg-white/[0.01] p-3.5 rounded-xl border border-white/[0.03] leading-relaxed font-sans">
                    {roadmap.infrastructureBlueprint?.monitoring || "Simple console tracing."}
                  </p>
                </div>

                <div className="pt-2">
                  <p className="text-[11px] font-semibold text-rose-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                    Avoid These Pitfalls!
                  </p>
                  <p className="text-xs text-rose-200/90 bg-rose-500/5 p-3.5 rounded-xl border border-rose-500/10 leading-relaxed font-sans">
                    {roadmap.infrastructureBlueprint?.antiPatternsToAvoid || "Avoid Kubernetes setups or multi-region db clusters prematurely."}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
