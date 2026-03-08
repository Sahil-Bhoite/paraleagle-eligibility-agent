import { ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { EvaluationResult } from './types';

// Utility function to merge Tailwind classes
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

// API Call 1: Init Analysis (Store Inputs)
export async function initAnalysis(resumeFile: File, jobDescription: string, salary: string, location: string): Promise<string> {
  const formData = new FormData();
  formData.append("resume_file", resumeFile);
  formData.append("job_description", jobDescription);
  formData.append("salary", salary);
  formData.append("location", location);

  const response = await fetch(`${API_BASE}/init-analysis`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: "Unknown error" }));
    let errorMsg = "Failed to initiate analysis.";
    if (typeof error.detail === 'string') errorMsg = error.detail;
    else if (Array.isArray(error.detail)) errorMsg = error.detail.map((e: any) => `${e.loc.join('.')}: ${e.msg}`).join(', ');
    throw new Error(errorMsg);
  }

  const result = await response.json();
  return result.session_id;
}

// API Call 2: Run Analysis (AI processing)
export async function runAnalysis(sessionId: string): Promise<EvaluationResult> {
  const formData = new FormData();
  formData.append("session_id", sessionId);

  const response = await fetch(`${API_BASE}/run-analysis`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: "Unknown error" }));
    throw new Error(error.detail || "Failed to analyze candidate.");
  }

  const result = await response.json();
  
  return {
    scores: result.scores || {
      education_alignment: 0,
      wage_compliance: 0,
      rfe_risk: 0,
      overall_match: 0
    }
  };
}

// API Call 3: The Capture
export async function unlockLead(sessionId: string, name: string, email: string, company: string, leadType: string): Promise<string[]> {
  const formData = new FormData();
  formData.append("session_id", sessionId);
  formData.append("name", name);
  formData.append("email", email);
  formData.append("company", company);
  formData.append("lead_type", leadType);

  const response = await fetch(`${API_BASE}/leads/capture`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw new Error("Failed to unlock RFE data. Please try again.");
  }

  const result = await response.json();
  return result.rfe_red_flags || [];
}

// Format the score as a percentage
export function formatScore(score: number): string {
  return `${Math.round(score)}%`;
}

// Get the color class based on score
export function getScoreColorClass(score: number, inverse: boolean = false): string {
  if (inverse) {
    // For RFE Risk: Low is good, High is bad
    if (score <= 30) return 'text-green-400';
    if (score <= 60) return 'text-yellow-400';
    return 'text-red-400';
  } else {
    // For Alignment/Compliance: High is good, Low is bad
    if (score >= 70) return 'text-green-400';
    if (score >= 40) return 'text-yellow-400';
    return 'text-red-400';
  }
}

// Get the background color class based on score
export function getScoreBgClass(score: number, inverse: boolean = false): string {
  if (inverse) {
    if (score <= 30) return 'bg-green-500';
    if (score <= 60) return 'bg-yellow-500';
    return 'bg-red-500';
  } else {
    if (score >= 70) return 'bg-green-500';
    if (score >= 40) return 'bg-yellow-500';
    return 'bg-red-500';
  }
}
