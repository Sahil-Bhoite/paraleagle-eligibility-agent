import React, { useState, useEffect } from 'react';
import { Card, CardContent } from './Card';
import Button from './Button';
import { EvaluationResult } from './../lib/types';
import { runAnalysis } from './../lib/utils';
import { Lock, FileSearch, ShieldAlert, CheckCircle } from 'lucide-react';

// Animated Loading Component with progressive checklist
const LoadingAnimation = () => {
    const [completedSteps, setCompletedSteps] = useState<number>(0);
    const steps = [
        "Analyzing Resume Data",
        "Mapping Skills to SOC Codes",
        "Checking USCIS Specialty Occupation Criteria",
        "Scanning for RFE Triggers"
    ];

    useEffect(() => {
        const interval = setInterval(() => {
            setCompletedSteps(prev => {
                if (prev < steps.length) return prev + 1;
                clearInterval(interval);
                return prev;
            });
        }, 1500); // Complete a step every 1.5 seconds to build perceived value
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="max-w-md mx-auto py-12 animate-fade-in">
            <div className="flex flex-col items-center justify-center mb-10">
                <div className="w-16 h-16 border-4 border-primary-500/30 border-t-primary-500 rounded-full animate-spin mb-6"></div>
                <h3 className="text-2xl font-semibold text-white mb-2">Evaluating Visa Eligibility</h3>
            </div>
            
            <div className="space-y-4">
                {steps.map((step, idx) => (
                    <div key={idx} className="flex items-center gap-4 p-4 rounded-xl bg-neutral-900 border border-white/5 transition-all duration-500">
                        <div className={`flex items-center justify-center w-8 h-8 rounded-full ${completedSteps > idx ? 'bg-success-500/20 text-success-400' : completedSteps === idx ? 'bg-primary-500/20 text-primary-400 animate-pulse' : 'bg-neutral-800 text-neutral-600'}`}>
                            {completedSteps > idx ? <CheckCircle size={18} /> : <div className="w-2 h-2 rounded-full bg-current" />}
                        </div>
                        <p className={`font-medium ${completedSteps > idx ? 'text-white' : completedSteps === idx ? 'text-neutral-300' : 'text-neutral-600'}`}>
                            {step}
                        </p>
                    </div>
                ))}
            </div>
        </div>
    );
};

interface ProcessingStepProps {
  sessionId: string;
  onAnalysisComplete: (result: EvaluationResult) => void;
  onLeadSubmit: (name: string, email: string, company: string, role: string) => Promise<void>;
  onError: (msg: string) => void;
}

const ProcessingStep: React.FC<ProcessingStepProps> = ({ sessionId, onAnalysisComplete, onLeadSubmit, onError }) => {
    const [result, setResult] = useState<EvaluationResult | null>(null);
    const [loading, setLoading] = useState(true);

    const [leadName, setLeadName] = useState('');
    const [leadEmail, setLeadEmail] = useState('');
    const [leadCompany, setLeadCompany] = useState('');
    const [leadRole, setLeadRole] = useState('Recruiter');
    const [submitError, setSubmitError] = useState('');
    const [isUnlocking, setIsUnlocking] = useState(false);

    useEffect(() => {
        let mounted = true;
        runAnalysis(sessionId)
            .then(res => {
                if (mounted) {
                    setResult(res);
                    setLoading(false);
                    onAnalysisComplete(res);
                }
            })
            .catch(err => {
                if (mounted) {
                    onError(err.message);
                }
            });
        return () => { mounted = false; };
    }, [sessionId, onAnalysisComplete, onError]);

    const handleSubmit = async () => {
        if (!leadName.trim()) {
            setSubmitError("Please enter your name");
            return;
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(leadEmail)) {
            setSubmitError("Please enter a valid email address");
            return;
        }

        setSubmitError('');
        setIsUnlocking(true);
        try {
            await onLeadSubmit(leadName, leadEmail, leadCompany, leadRole);
        } catch (e: any) {
            setSubmitError(e.message || "Failed to unlock data");
            setIsUnlocking(false);
        }
    };

    if (loading) {
        return <LoadingAnimation />;
    }

    if (!result) return null;

    return (
        <div className="max-w-4xl mx-auto animate-fade-in grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* LEFT: Teaser Result (Progressive Reveal) */}
            <div className="space-y-6">
                <Card className="border-primary-500/30 overflow-hidden relative shadow-[0_0_40px_rgba(58,111,248,0.15)] h-full">
                    <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary-400 via-primary-500 to-blue-500"></div>
                    <CardContent className="p-8">
                        <div className="text-center mb-10 pb-8 border-b border-white/5">
                            <h2 className="text-2xl font-display font-bold text-white mb-2">
                                Visa Match Score
                            </h2>
                            <div className="inline-block mt-4 px-6 py-3 bg-primary-500/10 border border-primary-500/20 rounded-2xl">
                                <span className="font-bold text-primary-400 text-4xl">{result.scores.overall_match}%</span>
                                <p className="text-sm font-medium text-primary-300 mt-1 uppercase tracking-wider">Eligible for H-1B</p>
                            </div>
                        </div>

                        <div className="space-y-6 relative p-6 -mx-4 -mb-4">
                            {/* Visual Blur Overlay for the locked sections */}
                            <div className="absolute inset-0 bg-neutral-900/5 backdrop-blur-[6px] z-10 flex flex-col items-center justify-center rounded-xl border border-white/5 shadow-[inset_0_0_20px_rgba(0,0,0,0.5)]">
                                <Lock className="w-8 h-8 text-neutral-300 mb-2 opacity-90 drop-shadow-md" />
                                <span className="text-sm font-bold text-white tracking-widest uppercase drop-shadow-md">LOCKED</span>
                            </div>
                            
                            <div className="opacity-40">
                                <div className="flex justify-between items-center mb-2">
                                    <span className="font-semibold text-neutral-400">Education Alignment</span>
                                </div>
                                <div className="h-3 w-full bg-neutral-800 rounded-full overflow-hidden border border-neutral-700">
                                    <div className="h-full rounded-full bg-green-500/50 w-[85%]" />
                                </div>
                            </div>
                            <div className="opacity-40">
                                <div className="flex justify-between items-center mb-2">
                                    <span className="font-semibold text-neutral-400">Specialty Occupation Match</span>
                                </div>
                                <div className="h-3 w-full bg-neutral-800 rounded-full overflow-hidden border border-neutral-700">
                                    <div className="h-full rounded-full bg-yellow-500/50 w-[60%]" />
                                </div>
                            </div>
                            <div className="pt-6 mt-4 border-t border-white/10 flex items-center justify-between opacity-50">
                                <span className="font-semibold text-red-400">RFE Risks Detected</span>
                                <span className="px-3 py-1 bg-red-500/20 text-red-400 rounded-lg font-bold text-sm">3 Issues Found</span>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* RIGHT: Lead Form (Loss Framing & Double Value) */}
            <div className="h-full flex flex-col">
                <Card className="border-red-500/30 bg-gradient-to-b from-neutral-900 to-red-950/20 relative overflow-hidden flex-grow flex flex-col shadow-[0_0_30px_rgba(239,68,68,0.1)]">
                    <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-red-500 to-red-400"></div>
                    <div className="p-8 flex flex-col flex-grow">
                        <div className="text-center mb-8">
                            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-red-500/20 text-red-400 mb-4">
                                <ShieldAlert size={24} />
                            </div>
                            <h3 className="text-2xl font-bold text-white mb-3">Our AI found compliance risks that may trigger an RFE.</h3>
                            <p className="text-sm text-neutral-400 leading-relaxed">
                                Enter your work email to view the dashboard and receive the full compliance report via email.
                            </p>
                        </div>

                        {submitError && <div className="mb-6 p-3 bg-red-500/10 border border-red-500/20 rounded text-red-400 text-sm text-center">{submitError}</div>}

                        <div className="space-y-4 flex-grow flex flex-col justify-center">
                            <div>
                                <label className="block text-sm font-medium text-neutral-400 mb-1">Full Name</label>
                                <input type="text" className="w-full bg-neutral-800 border border-neutral-700 rounded-lg p-3 text-white focus:border-red-500 outline-none" placeholder="Jane Doe" value={leadName} onChange={e => setLeadName(e.target.value)} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-neutral-400 mb-1">Work Email</label>
                                <input type="email" className="w-full bg-neutral-800 border border-neutral-700 rounded-lg p-3 text-white focus:border-red-500 outline-none" placeholder="jane@company.com" value={leadEmail} onChange={e => setLeadEmail(e.target.value)} />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-neutral-400 mb-1">Company</label>
                                    <input type="text" className="w-full bg-neutral-800 border border-neutral-700 rounded-lg p-3 text-white focus:border-red-500 outline-none" placeholder="e.g. ABC" value={leadCompany} onChange={e => setLeadCompany(e.target.value)} />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-neutral-400 mb-1">I am a...</label>
                                    <select className="w-full bg-neutral-800 border border-neutral-700 rounded-lg p-3 text-white focus:border-red-500 outline-none" value={leadRole} onChange={e => setLeadRole(e.target.value)}>
                                        <option value="Recruiter">Recruiter</option>
                                        <option value="Hiring Manager">Manager/Founder</option>
                                        <option value="Immigration Attorney">Attorney</option>
                                        <option value="Candidate">Candidate</option>
                                    </select>
                                </div>
                            </div>
                            <div className="mt-auto pt-6">
                                <Button fullWidth glow size="lg" className="!bg-red-600 hover:!bg-red-500 border-red-500 shadow-lg shadow-red-500/20" onClick={handleSubmit} disabled={isUnlocking}>
                                    {isUnlocking ? "Unlocking Report..." : "See The RFE Risks"}
                                </Button>
                            </div>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
};
export default ProcessingStep;