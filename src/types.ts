export interface ValidationStep {
  step: string;
  metric: string;
  timeframe: string;
}

export interface MarketSizing {
  tam: string;
  sam: string;
  som: string;
  methodology: string;
}

export interface Competitor {
  name: string;
  strength: string;
  weakness: string;
  ourEdge: string;
}

export interface ScalabilityFeedback {
  prematureOptimizationWarning: string;
  leanStackSuggestion: string;
}

export interface IdeaAnalysisResult {
  rating: "A" | "B" | "C" | "D";
  scoreJustification: string;
  validationPlan: ValidationStep[];
  marketSizing: MarketSizing;
  competitors: Competitor[];
  scalabilityFeedback: ScalabilityFeedback;
}

export interface DeckGap {
  gap: string;
  severity: "High" | "Medium" | "Low";
  recommendation: string;
}

export interface UnitEconomics {
  potentialLtv: string;
  potentialCac: string;
  monetizationAdvice: string;
}

export interface TechArchitectureFeedback {
  technicalDebtAssessment: string;
  scalabilityPath: string;
}

export interface DeckAnalysisResult {
  deckStrength: string[];
  gapsFound: DeckGap[];
  unitEconomics: UnitEconomics;
  techArchitectureFeedback: TechArchitectureFeedback;
}

export interface RoadmapSprint {
  period: string;
  focus: string;
  technicalTasks: string[];
  validationTasks: string[];
  debtAllowed: string;
}

export interface InfrastructureBlueprint {
  database: string;
  hosting: string;
  monitoring: string;
  antiPatternsToAvoid: string;
}

export interface PersonalizedRoadmap {
  roadmapTitle: string;
  philosophyCore: string;
  sprints: RoadmapSprint[];
  infrastructureBlueprint: InfrastructureBlueprint;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}
