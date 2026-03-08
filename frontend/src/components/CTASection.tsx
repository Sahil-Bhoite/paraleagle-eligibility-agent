import React from 'react';
import Section from './Section';
import Button from './Button';
import { ArrowRight, Sparkles } from 'lucide-react';

interface CTASectionProps {
  onStart?: () => void;
}

const CTASection: React.FC<CTASectionProps> = ({ onStart }) => {
  return (
    <Section className="bg-neutral-900 border-t border-white/5 relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-3xl h-64 bg-primary-500/20 rounded-full blur-[100px] pointer-events-none" />
      
      <div className="relative z-10 max-w-4xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-8">
          <Sparkles className="h-5 w-5 text-yellow-400" />
          <span className="text-white font-medium">Ready to automate compliance checks?</span>
        </div>
        
        <h2 className="text-4xl md:text-5xl font-display font-bold mb-6 text-white">
          Try the Eligibility Agent <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-blue-400">For Free</span>
        </h2>
        
        <p className="text-xl text-neutral-silver/70 mb-10 max-w-2xl mx-auto leading-relaxed">
          Upload a candidate's resume and job details. Our AI will instantly calculate the visa eligibility score and generate an RFE Risk report.
        </p>
        
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button 
            size="lg" 
            onClick={onStart} 
            icon={<ArrowRight className="h-5 w-5" />} 
            iconPosition="right" 
            glow
            className="w-full sm:w-auto text-lg px-8 py-4"
          >
            Start Free Analysis
          </Button>
        </div>
        
        <p className="mt-8 text-neutral-silver/50 text-sm">
          No credit card required. Generate leads seamlessly.
        </p>
      </div>
    </Section>
  );
};

export default CTASection;