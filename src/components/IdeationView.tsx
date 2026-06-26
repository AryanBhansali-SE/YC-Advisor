import React from "react";
import {
  Compass,
  Sparkles,
  RefreshCw,
  AlertTriangle,
  TrendingUp,
  Cpu,
  CheckCircle2,
} from "lucide-react";
import { IdeaAnalysisResult } from "../types";

interface IdeationViewProps {
  targetAudience: string;
  setTargetAudience: (text: string) => void;
  techStack: string;
  setTechStack: (text: string) => void;
  ideaDescription: string;
  setIdeaDescription: (text: string) => void;
  analyzeIdea: () => void;
  ideaResult: IdeaAnalysisResult | null;
  isLoading: boolean;
  error: string;
}

export default function IdeationView({
  targetAudience,
  setTargetAudience,
  techStack,
  setTechStack,
  ideaDescription,
  setIdeaDescription,
  analyzeIdea,
  ideaResult,
  isLoading,
  error,
}: IdeationViewProps) {
  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Input Config */}
      <div className="bg-[#141416] rounded-2xl border border-white/[0.04] p-6 shadow-[0_8px_30px_rgba(0,0,0,0.3)] space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-white/5">
          <Compass className="w-5 h-5 text-[#88D9A8]" />
          <h3 className="text-sm font-semibold text-white uppercase tracking-wider">
            Idea Validation, Market Sizing & Competitor Analytics
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] text-gray-400 font-mono mb-1.5 uppercase">
              Core Target Audience
            </label>
            <input
              type="text"
              className="w-full bg-[#1F1F1F] border border-white/10 focus:border-[#3B7A57]/30 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#3B7A57]/10 font-mono"
              value={targetAudience}
              onChange={(e) => setTargetAudience(e.target.value)}
              placeholder="e.g. Solo SaaS founders, Node dev teams"
            />
          </div>

          <div>
            <label className="block text-[11px] text-gray-400 font-mono mb-1.5 uppercase">
              Current Stack Blueprint
            </label>
            <input
              type="text"
              className="w-full bg-[#1F1F1F] border border-white/10 focus:border-[#3B7A57]/30 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#3B7A57]/10 font-mono"
              value={techStack}
              onChange={(e) => setTechStack(e.target.value)}
              placeholder="e.g. Next.js, Postgres (RDS)"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] text-gray-400 font-mono mb-1.5 uppercase">
            Startup Idea Description Code / Solution Real-life focus
          </label>
          <textarea
            rows={3}
            className="w-full bg-[#1F1F1F] border border-white/10 focus:border-[#3B7A57]/30 rounded-lg p-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#3B7A57]/10"
            value={ideaDescription}
            onChange={(e) => setIdeaDescription(e.target.value)}
            placeholder="Describe the core problem you solve and why your approach works."
          />
        </div>

        <div className="flex justify-end pt-2">
          <button
            onClick={analyzeIdea}
            disabled={isLoading}
            className="px-6 py-2.5 bg-[#3B7A57] hover:bg-[#4FA976] disabled:bg-[#3B7A57]/20 text-white font-semibold text-xs rounded-xl shadow-lg transition-all flex items-center gap-2 cursor-pointer"
          >
            {isLoading ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                Validating Startup Idea...
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                Run YC Viability Analyzer
              </>
            )}
          </button>
        </div>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="bg-[#141416] border border-[#3B7A57]/10 rounded-2xl p-12 text-center space-y-4">
          <div className="w-12 h-12 bg-[#3B7A57]/10 rounded-full flex items-center justify-center mx-auto border border-[#3B7A57]/20 animate-bounce">
            <RefreshCw className="w-5 h-5 text-[#88D9A8] animate-spin" />
          </div>
          <div>
            <h4 className="text-white font-medium text-sm">Evaluating Pitch and Market Feasibility</h4>
            <p className="text-xs text-gray-500 mt-1">Analyzing bottom-up TAM estimation, identifying competitors, scoring technical validity...</p>
          </div>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-950/20 border border-red-500/30 rounded-xl text-xs text-red-400 font-mono">
          <AlertTriangle className="w-4 h-4 inline mr-2 align-middle text-red-500" />
          Could not retrieve validation results: {error}
        </div>
      )}

      {/* Result Dashboard */}
      {ideaResult && !isLoading && (
        <div className="space-y-6 animate-fade-in">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            
            {/* Rating side-card */}
            <div className="md:col-span-4 bg-[#141416] rounded-2xl border border-white/[0.04] p-6 flex flex-col justify-between space-y-6 shadow-[0_4px_20px_rgba(0,0,0,0.15)]">
              <div>
                <span className="text-[10px] text-gray-500 font-mono uppercase tracking-widest block mb-1">
                  YC INTENT ACCURACY RATING
                </span>
                <div className="flex items-baseline gap-4 mt-2">
                  <span className="text-6xl font-black text-[#88D9A8] select-none">
                    {ideaResult.rating || "B"}
                  </span>
                  <div className="bg-[#3B7A57]/10 text-[#88D9A8] border border-[#3B7A57]/20 text-[10px] font-mono rounded px-2 py-0.5 uppercase tracking-wide">
                    Mentor Grade
                  </div>
                </div>
                <p className="text-xs text-gray-300 leading-relaxed mt-4 italic">
                  &ldquo;{ideaResult.scoreJustification}&rdquo;
                </p>
              </div>

              <div className="bg-black/30 p-4 rounded-xl border border-white/5 space-y-3">
                <h4 className="text-xs font-mono font-bold text-gray-400">ARCHITECT LEAN RECOMMENDATION</h4>
                <p className="text-xs text-gray-300 leading-relaxed">
                  {ideaResult.scalabilityFeedback?.leanStackSuggestion}
                </p>
                <div className="text-[11px] text-red-400 flex items-start gap-1 pb-1">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-red-500" />
                  <span>{ideaResult.scalabilityFeedback?.prematureOptimizationWarning}</span>
                </div>
              </div>
            </div>

            {/* Sizing Details */}
            <div className="md:col-span-8 bg-[#141416] rounded-2xl border border-white/[0.04] p-6 space-y-6 shadow-[0_4px_20px_rgba(0,0,0,0.15)]">
              <div>
                <h3 className="text-sm font-semibold text-white tracking-wide uppercase flex items-center gap-2 border-b border-white/5 pb-3">
                  <TrendingUp className="w-4 h-4 text-[#88D9A8]" />
                  Bottom-up Sizing & Price Economics
                </h3>
                <p className="text-xs text-gray-500 mt-2">
                  Avoid broad generic estimates (e.g., &ldquo;Healthcare is a $3T sector so we just need 1%&rdquo;). Instead, calculate via typical customer size or contract pricing bottom-up.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-black/40 rounded-xl p-4 border border-white/5 space-y-1">
                  <span className="text-[10px] text-gray-500 font-mono tracking-wider block">TAM (Total Addressable)</span>
                  <p className="text-xs text-gray-300 leading-snug">{ideaResult.marketSizing?.tam}</p>
                </div>

                <div className="bg-black/40 rounded-xl p-4 border border-white/5 space-y-1">
                  <span className="text-[10px] text-gray-500 font-mono tracking-wider block">SAM (Serviceable Addressable)</span>
                  <p className="text-xs text-gray-300 leading-snug">{ideaResult.marketSizing?.sam}</p>
                </div>

                <div className="bg-black/40 rounded-xl p-4 border border-white/5 space-y-1">
                  <span className="text-[10px] text-gray-500 font-mono tracking-wider block">SOM (Immediate Target SOM)</span>
                  <p className="text-xs text-[#88D9A8] leading-snug font-semibold">{ideaResult.marketSizing?.som}</p>
                </div>
              </div>

              <div className="p-3.5 bg-white/[0.01] rounded-xl border border-white/5 text-xs text-gray-300">
                <span className="font-mono font-bold text-[#88D9A8] block mb-1">Bottom-Up Valuation Theory:</span>
                <p className="leading-relaxed font-mono text-[11px] text-gray-400">
                  {ideaResult.marketSizing?.methodology}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Competitors List */}
            <div className="bg-[#141416] rounded-2xl border border-white/[0.04] p-6 space-y-4 shadow-[0_4px_20px_rgba(0,0,0,0.15)]">
              <div className="flex items-center justify-between border-b border-white/5 pb-3">
                <h4 className="text-xs font-mono text-gray-400 uppercase tracking-widest">
                  Competitors & Your Engineer Edge
                </h4>
                <span className="text-[11px] text-[#88D9A8] bg-[#3B7A57]/10 px-2 py-0.5 rounded font-mono">Real Vulnerabilities</span>
              </div>

              <div className="space-y-4">
                {ideaResult.competitors?.map((comp, cIdx) => (
                  <div key={cIdx} className="bg-black/40 rounded-xl p-4 border border-white/5 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-white">{comp.name}</span>
                      <span className="text-[10px] text-[#88D9A8] font-mono bg-[#3B7A57]/10 border border-[#3B7A57]/20 px-2 py-0.5 rounded">
                        Advantage
                      </span>
                    </div>

                    <p className="text-[11px] text-gray-400">
                      <strong className="text-gray-300">Key Strength:</strong> {comp.strength}
                    </p>
                    <p className="text-[11px] text-gray-400">
                      <strong className="text-red-400">Their Vulnerability:</strong> {comp.weakness}
                    </p>
                    <p className="text-xs text-[#88D9A8]/90 bg-[#3B7A57]/5 p-2 rounded border border-[#3B7A57]/10 font-mono">
                      <strong className="text-[#88D9A8] block text-[10px] tracking-wider font-bold">YOUR ATTACK PATH:</strong>
                      {comp.ourEdge}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Validation tasks list */}
            <div className="bg-[#141416] rounded-2xl border border-white/[0.04] p-6 space-y-4 shadow-[0_4px_20px_rgba(0,0,0,0.15)]">
              <div className="border-b border-white/5 pb-3">
                <h4 className="text-xs font-mono text-gray-400 uppercase tracking-widest">
                  Low-Fidelity Validation Playbook
                </h4>
              </div>

              <div className="space-y-3">
                {ideaResult.validationPlan?.map((val, vIdx) => (
                  <div key={vIdx} className="p-3 bg-black/40 border border-white/5 rounded-xl flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-[#3B7A57]/10 border border-[#3B7A57]/20 flex items-center justify-center text-xs font-mono font-bold text-[#88D9A8] shrink-0 mt-0.5">
                      {vIdx + 1}
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs text-white font-medium">{val.step}</p>
                      <div className="flex gap-2 flex-wrap text-[10px] pt-1">
                        <span className="bg-[#3B7A57]/5 px-2 py-0.5 rounded text-[#88D9A8] font-mono border border-[#3B7A57]/10">
                          Metric: {val.metric}
                        </span>
                        <span className="bg-white/5 px-2 py-0.5 rounded text-gray-400 font-mono">
                          Timeframe: {val.timeframe}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
