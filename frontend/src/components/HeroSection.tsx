import React from 'react';
import Button from './Button';
import { ArrowRight, FileText, Briefcase, Zap } from 'lucide-react';

interface HeroSectionProps {
  onStart: () => void;
}

const HeroSection: React.FC<HeroSectionProps> = ({ onStart }) => {
  return (
    <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
      {/* Background Elements */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-500/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-[100px]" />
      </div>

      <div className="max-w-7xl mx-auto px-4 relative z-10">
        <div className="text-center max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neutral-800 border border-neutral-700 mb-8 animate-fade-in">
            <Zap className="h-4 w-4 text-primary-400" />
            <span className="text-sm font-medium text-neutral-300">Eligibility Agent</span>
          </div>
          
          <h1 className="text-5xl lg:text-7xl font-bold tracking-tight text-white mb-8 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            AI-Powered Gap Analysis for <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-blue-400">H-1B & O-1A</span> Visa Eligibility
          </h1>
          
          <p className="text-xl text-neutral-400 mb-10 leading-relaxed max-w-2xl mx-auto animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            Automate compliance checks and RFE risk scoring. Upload a candidate's resume and job description to instantly generate a Visa Readiness Dashboard.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
            <Button size="lg" onClick={onStart} icon={<ArrowRight className="h-5 w-5" />} iconPosition="right" glow>
              Start Free Analysis
            </Button>
            <Button size="lg" variant="outline" onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}>
              See How It Works
            </Button>
          </div>

          {/* Stats/Features */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-8 mt-20 pt-10 border-t border-neutral-800 animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
            <div className="flex flex-col items-center">
              <div className="flex items-center gap-2 text-white mb-2">
                <FileText className="h-5 w-5 text-primary-400" />
                <span className="font-semibold text-lg">Instant</span>
              </div>
              <span className="text-neutral-500 text-sm">PDF Resume Extraction</span>
            </div>
            <div className="flex flex-col items-center">
              <div className="flex items-center gap-2 text-white mb-2">
                <Briefcase className="h-5 w-5 text-blue-400" />
                <span className="font-semibold text-lg">USCIS Criteria</span>
              </div>
              <span className="text-neutral-500 text-sm">Automated Adjudication</span>
            </div>
            <div className="flex flex-col items-center col-span-2 md:col-span-1">
              <div className="flex items-center gap-2 text-white mb-2">
                <Zap className="h-5 w-5 text-yellow-400" />
                <span className="font-semibold text-lg">RFE Risk</span>
              </div>
              <span className="text-neutral-500 text-sm">Detailed Red Flag Reports</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
