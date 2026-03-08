import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './Card';
import Button from './Button';
import { EvaluationResult } from './../lib/types';
import { formatScore, getScoreColorClass, getScoreBgClass } from './../lib/utils';
import { ArrowLeft, CheckCircle, AlertTriangle, ShieldAlert, Lock } from 'lucide-react';

interface EvaluationStepProps {
  evaluationResult: EvaluationResult;
  rfeRedFlags: string[] | null;
  onBack: () => void;
}

const EvaluationStep: React.FC<EvaluationStepProps> = ({ evaluationResult, rfeRedFlags, onBack }) => {
  const { scores } = evaluationResult;

  const renderProgressBar = (label: string, score: number, inverse: boolean = false, description?: string) => {
    const bgColorClass = getScoreBgClass(score, inverse);
    const colorClass = getScoreColorClass(score, inverse);
    
    // For progress bar width, if it's an inverse scale (RFE Risk), a high score is BAD, 
    // but the visual bar width should just represent the number (e.g. 90% full).
    // The color handles the "good/bad" context.
    
    return (
      <div className="mb-6 last:mb-0">
        <div className="flex justify-between items-center mb-1">
          <span className="font-semibold text-white">{label}</span>
          <span className={`font-bold ${colorClass}`}>{formatScore(score)}</span>
        </div>
        {description && <p className="text-xs text-neutral-500 mb-2 leading-relaxed">{description}</p>}
        <div className="h-3 w-full bg-neutral-800 rounded-full overflow-hidden border border-neutral-700">
          <div 
            className={`h-full rounded-full ${bgColorClass} transition-all duration-1000 ease-out`}
            style={{ width: `${score}%` }}
          />
        </div>
      </div>
    );
  };

  return (
    <div className="animate-fade-in space-y-6">
      <Button 
        variant="ghost" 
        onClick={onBack}
        icon={<ArrowLeft className="h-4 w-4" />}
      >
        Back to Upload
      </Button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Scores */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="h-full">
            <CardHeader className="pb-4">
              <CardTitle className="text-xl">Visa Readiness</CardTitle>
              <CardDescription>Overall compliance analysis</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center justify-center mb-8 pt-4">
                <div className="relative">
                  <svg className="w-32 h-32 transform -rotate-90">
                    <circle
                      className="text-neutral-800"
                      strokeWidth="12"
                      stroke="currentColor"
                      fill="transparent"
                      r="58"
                      cx="64"
                      cy="64"
                    />
                    <circle
                      className={getScoreColorClass(scores.overall_match)}
                      strokeWidth="12"
                      strokeDasharray={364.4}
                      strokeDashoffset={364.4 - (364.4 * scores.overall_match) / 100}
                      strokeLinecap="round"
                      stroke="currentColor"
                      fill="transparent"
                      r="58"
                      cx="64"
                      cy="64"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className={`text-3xl font-bold ${getScoreColorClass(scores.overall_match)}`}>
                      {scores.overall_match}%
                    </span>
                    <span className="text-xs text-neutral-400 uppercase tracking-wider mt-1">Match</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2 mt-4">
                {renderProgressBar(
                  "Education Alignment", 
                  scores.education_alignment, 
                  false, 
                  "Measures how closely the candidate's degree maps to the specialized role."
                )}
                {renderProgressBar(
                  "Wage Compliance", 
                  scores.wage_compliance, 
                  false, 
                  "Evaluates if the offered salary meets prevailing wage requirements."
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: RFE Red Flags */}
        <div className="lg:col-span-2">
          <Card className="h-full border-red-500/20 bg-gradient-to-br from-neutral-900 to-red-950/20">
            <CardHeader className="pb-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-red-500/20 rounded-xl">
                    <ShieldAlert className="h-6 w-6 text-red-500" />
                  </div>
                  <div>
                    <CardTitle className="text-xl">RFE Red Flags</CardTitle>
                    <CardDescription>Potential triggers for Request for Evidence</CardDescription>
                  </div>
                </div>
                <div className="w-full sm:w-64">
                  {renderProgressBar(
                    "Overall RFE Risk", 
                    scores.rfe_risk, 
                    true, 
                    "Probability of receiving a Request for Evidence."
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {rfeRedFlags ? (
                <div className="space-y-4">
                  {rfeRedFlags.length > 0 ? (
                    rfeRedFlags.map((flag, index) => (
                      <div key={index} className="flex gap-4 p-4 rounded-xl bg-neutral-900 border border-red-500/20">
                        <div className="mt-0.5">
                          <AlertTriangle className="h-5 w-5 text-red-400" />
                        </div>
                        <p className="text-neutral-300 leading-relaxed text-sm">
                          {flag}
                        </p>
                      </div>
                    ))
                  ) : (
                    <div className="flex gap-4 p-4 rounded-xl bg-neutral-900 border border-success-500/20">
                      <div className="mt-0.5">
                        <CheckCircle className="h-5 w-5 text-success-400" />
                      </div>
                      <p className="text-success-300 leading-relaxed text-sm">
                        No major RFE red flags detected. The candidate profile appears well-aligned.
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-48 text-neutral-500">
                  <Lock className="h-8 w-8 mb-2 opacity-50" />
                  <p>RFE Data Locked. Please submit your email to view.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default EvaluationStep;
