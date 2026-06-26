import React from "react";
import {
  Layers,
  Sparkles,
  RefreshCw,
  AlertTriangle,
  Lightbulb,
  DollarSign,
  TrendingUp,
  Cpu,
} from "lucide-react";
import { DeckAnalysisResult } from "../types";

interface PitchViewProps {
  pitchText: string;
  setPitchText: (text: string) => void;
  slidesSummary: string;
  setSlidesSummary: (text: string) => void;
  businessModel: {
    valueProp: string;
    customerSegments: string;
    revenueStreams: string;
    costStructure: string;
  };
  setBusinessModel: React.Dispatch<
    React.SetStateAction<{
      valueProp: string;
      customerSegments: string;
      revenueStreams: string;
      costStructure: string;
    }>
  >;
  analyzeDeck: () => void;
  deckResult: DeckAnalysisResult | null;
  isLoading: boolean;
  error: string;
}

export default function PitchView({
  pitchText,
  setPitchText,
  slidesSummary,
  setSlidesSummary,
  businessModel,
  setBusinessModel,
  analyzeDeck,
  deckResult,
  isLoading,
  error,
}: PitchViewProps) {
  const updateModelField = (key: string, value: string) => {
    setBusinessModel((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Configuration Form */}
      <div className="bg-[#141416] rounded-2xl border border-white/[0.04] p-6 shadow-[0_8px_30px_rgba(0,0,0,0.3)] space-y-6">
        <div className="flex items-center gap-2 pb-2 border-b border-white/5">
          <Layers className="w-5 h-5 text-[#88D9A8]" />
          <h3 className="text-sm font-semibold text-white uppercase tracking-wider">
            Pitch Deck, One-Liner, and Business Model iteration
          </h3>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-[11px] text-gray-400 font-mono mb-1.5 uppercase">
              Startup One-Liner Pitch
            </label>
            <input
              type="text"
              className="w-full bg-[#1F1F1F] border border-white/10 focus:border-[#3B7A57]/30 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#3B7A57]/10"
              value={pitchText}
              onChange={(e) => setPitchText(e.target.value)}
              placeholder="e.g. Stripe for telemetry agents."
            />
          </div>

          <div>
            <label className="block text-[11px] text-gray-400 font-mono mb-1.5 uppercase">
              Slide Contents Summary or Structure Notes
            </label>
            <textarea
              rows={3}
              value={slidesSummary}
              onChange={(e) => setSlidesSummary(e.target.value)}
              className="w-full bg-[#1F1F1F] border border-white/10 focus:border-[#3B7A57]/30 rounded-lg p-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#3B7A57]/10"
              placeholder="e.g. Slide 1: Welcome... Slide 2: Problem..."
            />
          </div>

          {/* Business model canvas subset */}
          <div className="border-t border-white/5 pt-4 space-y-4">
            <h4 className="text-xs font-mono text-gray-400 uppercase tracking-wider">
              Business Model Foundations (YC Pricing Focus)
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] text-gray-400 font-mono mb-1.5 uppercase">
                  Primary Value Prop
                </label>
                <input
                  type="text"
                  className="w-full bg-[#1F1F1F] border border-white/10 focus:border-[#3B7A57]/20 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#3B7A57]/10"
                  value={businessModel.valueProp}
                  onChange={(e) => updateModelField("valueProp", e.target.value)}
                  placeholder="What makes your software essential?"
                />
              </div>

              <div>
                <label className="block text-[10px] text-gray-400 font-mono mb-1.5 uppercase">
                  Ideal Customer Segment
                </label>
                <input
                  type="text"
                  className="w-full bg-[#1F1F1F] border border-white/10 focus:border-[#3B7A57]/20 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#3B7A57]/10"
                  value={businessModel.customerSegments}
                  onChange={(e) => updateModelField("customerSegments", e.target.value)}
                  placeholder="CTOs at Seed SaaS, DevOps engineers"
                />
              </div>

              <div>
                <label className="block text-[10px] text-gray-400 font-mono mb-1.5 uppercase">
                  Revenue Streams & Planned Pricing
                </label>
                <input
                  type="text"
                  className="w-full bg-[#1F1F1F] border border-white/10 focus:border-[#3B7A57]/20 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#3B7A57]/10"
                  value={businessModel.revenueStreams}
                  onChange={(e) => updateModelField("revenueStreams", e.target.value)}
                  placeholder="e.g. Flat $29/seat tier with usage triggers"
                />
              </div>

              <div>
                <label className="block text-[10px] text-gray-400 font-mono mb-1.5 uppercase">
                  Operational Cost Structure
                </label>
                <input
                  type="text"
                  className="w-full bg-[#1F1F1F] border border-white/10 focus:border-[#3B7A57]/20 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#3B7A57]/10"
                  value={businessModel.costStructure}
                  onChange={(e) => updateModelField("costStructure", e.target.value)}
                  placeholder="Vercel serverless, Render hosting limits"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            onClick={analyzeDeck}
            disabled={isLoading}
            className="px-6 py-2.5 bg-[#3B7A57] hover:bg-[#4FA976] disabled:bg-[#3B7A57]/20 text-white font-semibold text-xs rounded-xl shadow-lg transition-all flex items-center gap-2 cursor-pointer"
          >
            {isLoading ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                Critiquing Pitch Model...
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                Analyze Pitch & Unit Economics
              </>
            )}
          </button>
        </div>
      </div>

      {/* Loading state */}
      {isLoading && (
        <div className="bg-[#141416] border border-[#3B7A57]/10 rounded-2xl p-12 text-center space-y-4">
          <div className="w-12 h-12 bg-[#3B7A57]/10 rounded-full flex items-center justify-center mx-auto border border-[#3B7A57]/20 animate-bounce">
            <RefreshCw className="w-5 h-5 text-[#88D9A8] animate-spin" />
          </div>
          <div>
            <h4 className="text-white font-medium text-sm">Evaluating Pitch and Economics</h4>
            <p className="text-xs text-gray-500 mt-1">Reviewing customer acquisition cost, potential value props, tech debt tolerance limits...</p>
          </div>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-950/20 border border-red-500/30 rounded-xl text-xs text-red-400 font-mono">
          <AlertTriangle className="w-4 h-4 inline mr-2 align-middle text-red-500" />
          ErrorMessage: {error}
        </div>
      )}

      {/* Results Dashboard */}
      {deckResult && !isLoading && (
        <div className="space-y-6 animate-fade-in">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Strengths & YC Pitch check */}
            <div className="bg-[#141416] rounded-2xl border border-white/[0.04] p-6 space-y-4 shadow-[0_4px_20px_rgba(0,0,0,0.15)]">
              <h4 className="text-xs font-mono text-gray-400 uppercase tracking-widest border-b border-white/5 pb-2.5 flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-[#88D9A8]" /> Identified Pitch Strengths
              </h4>
              <ul className="space-y-3">
                {deckResult.deckStrength?.map((str, sIdx) => (
                  <li key={sIdx} className="p-3 bg-black/30 border border-white/5 rounded-xl text-xs text-gray-300 leading-relaxed flex items-start gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0 mt-1.5"></span>
                    <span>{str}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Gaps Found / Brutal validation */}
            <div className="bg-[#141416] rounded-2xl border border-white/[0.04] p-6 space-y-4 shadow-[0_4px_20px_rgba(0,0,0,0.15)]">
              <h4 className="text-xs font-mono text-gray-400 uppercase tracking-widest border-b border-white/5 pb-2.5 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-[#88D9A8]" /> Structure Gaps & Severe Warnings
              </h4>
              <div className="space-y-3">
                {deckResult.gapsFound?.map((gap, gIdx) => (
                  <div key={gIdx} className="p-3.5 bg-black/40 border border-white/5 rounded-xl space-y-1.5">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-white leading-normal">{gap.gap}</span>
                      <span className={`text-[9px] font-mono leading-none px-1.5 py-0.5 rounded font-black ${
                        gap.severity === "High"
                          ? "bg-red-500/10 text-red-400 border border-red-500/20"
                          : gap.severity === "Medium"
                          ? "bg-orange-500/10 text-orange-400 border border-orange-500/20"
                          : "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                      }`}>
                        {gap.severity} Priority
                      </span>
                    </div>
                    <p className="text-[11px] text-gray-400 font-mono bg-white/[0.01] p-2 rounded leading-relaxed border border-white/[0.03]">
                      <strong className="text-[#88D9A8] block text-[9px] uppercase tracking-wider mb-0.5">REMEDY ACTION:</strong>
                      {gap.recommendation}
                    </p>
                  </div>
                ))}
              </div>
            </div>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* LTV & Monetization Economics */}
            <div className="bg-[#141416] rounded-2xl border border-white/[0.04] p-6 space-y-4 shadow-[0_4px_20px_rgba(0,0,0,0.15)]">
              <h4 className="text-xs font-mono text-gray-400 uppercase tracking-widest border-b border-white/5 pb-2.5 flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-emerald-500" /> Unit Economics & Pricing Plan
              </h4>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-black/40 p-3 rounded-lg border border-white/5 space-y-1">
                  <span className="text-[9px] text-gray-500 font-mono tracking-wider">POTENTIAL LTV</span>
                  <p className="text-xs text-gray-200 leading-snug">{deckResult.unitEconomics?.potentialLtv}</p>
                </div>
                <div className="bg-black/40 p-3 rounded-lg border border-white/5 space-y-1">
                  <span className="text-[9px] text-gray-500 font-mono tracking-wider">POTENTIAL CAC</span>
                  <p className="text-xs text-gray-200 leading-snug">{deckResult.unitEconomics?.potentialCac}</p>
                </div>
              </div>

              <div className="p-3.5 bg-[#3B7A57]/5 rounded-xl border border-[#3B7A57]/20">
                <span className="text-[9.5px] text-[#88D9A8] font-mono font-bold block mb-1">MONETIZATION ADVICE:</span>
                <p className="text-xs text-gray-300 leading-relaxed italic">
                  &ldquo;{deckResult.unitEconomics?.monetizationAdvice}&rdquo;
                </p>
              </div>
            </div>

            {/* Tech Architecture Strategy */}
            <div className="bg-[#141416] rounded-2xl border border-white/[0.04] p-6 space-y-4 shadow-[0_4px_20px_rgba(0,0,0,0.15)]">
              <h4 className="text-xs font-mono text-gray-400 uppercase tracking-widest border-b border-white/5 pb-2.5 flex items-center gap-2">
                <Cpu className="w-4 h-4 text-sky-400" /> Technical Scalability Path
              </h4>
              
              <div className="p-3 bg-black/40 border border-white/5 rounded-xl">
                <span className="text-[10px] text-gray-500 font-mono block mb-1">SPEED TECHNICAL DEBT BALANCE</span>
                <p className="text-xs text-gray-300 leading-normal font-mono">
                  {deckResult.techArchitectureFeedback?.technicalDebtAssessment}
                </p>
              </div>

              <div className="p-3 bg-black/40 border border-white/5 rounded-xl">
                <span className="text-[10px] text-[#88D9A8] font-mono block mb-1">SCALING DIRECTIVES (0 TO 10K USERS)</span>
                <p className="text-xs text-gray-300 leading-normal">
                  {deckResult.techArchitectureFeedback?.scalabilityPath}
                </p>
              </div>
            </div>

          </div>

        </div>
      )}
    </div>
  );
}
