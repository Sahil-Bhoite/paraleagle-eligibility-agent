// Core types for the application

export type Step = 'upload' | 'processing' | 'evaluation';

export interface ScoreCategory {
  name: string;
  score: number;
  weight?: string;
}

export interface EvaluationResult {
  scores: {
    education_alignment: number;
    wage_compliance: number;
    rfe_risk: number;
    overall_match: number;
  };
}

export interface AppState {
  currentStep: Step;
  sessionId: string | null;
  evaluationResult: EvaluationResult | null;
  rfeRedFlags: string[] | null;
  error: string | null;
}
