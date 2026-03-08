import React from 'react';
import Section from './Section';
import { Card, CardContent } from './Card';
import { motion } from 'framer-motion';
import { 
  UserCheck, 
  AlertCircle, 
  FileSearch, 
  BarChart2, 
  ShieldAlert,
  Database
} from 'lucide-react';

const features = [
  {
    title: 'USCIS Adjudicator AI',
    description: 'Benchmarks candidate profiles against strict H-1B and O-1A criteria.',
    icon: <UserCheck className="text-primary-400" size={24} />,
    gradient: 'from-primary-500/20 to-transparent'
  },
  {
    title: 'Education Alignment',
    description: 'Automatically detects if a candidate\'s degree maps to the specialized knowledge required.',
    icon: <AlertCircle className="text-secondary-purple" size={24} />,
    gradient: 'from-secondary-purple/20 to-transparent'
  },
  {
    title: 'PDF Document Intelligence',
    description: 'Instantly extracts and analyzes complex PDF resumes without breaking formatting.',
    icon: <FileSearch className="text-secondary-mint" size={24} />,
    gradient: 'from-secondary-mint/20 to-transparent'
  },
  {
    title: 'Compliance Scoring',
    description: 'Generates detailed percentage scores for overall match and wage compliance.',
    icon: <BarChart2 className="text-blue-400" size={24} />,
    gradient: 'from-blue-500/20 to-transparent'
  },
  {
    title: 'RFE Risk Detection',
    description: 'Flags inconsistencies and generates actionable Request for Evidence (RFE) red flags.',
    icon: <ShieldAlert className="text-yellow-400" size={24} />,
    gradient: 'from-yellow-500/20 to-transparent'
  },
  {
    title: 'Lead Generation',
    description: 'Securely gates the RFE report, capturing high-quality leads into your database.',
    icon: <Database className="text-pink-400" size={24} />,
    gradient: 'from-pink-500/20 to-transparent'
  }
];

const FeaturesSection = () => {
  return (
    <Section className="bg-neutral-900 border-y border-white/5">
      <div className="text-center mb-16">
        <motion.h2 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-3xl md:text-4xl font-display font-bold mb-4"
        >
          Powerful Compliance Tools
        </motion.h2>
        <p className="text-neutral-silver/60 max-w-2xl mx-auto text-lg">
          Everything you need to automate visa eligibility checks and collect leads.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map((feature, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.1 }}
          >
            <Card 
              variant="glass" 
              hoverEffect 
              className="h-full border-white/5 bg-white/5 hover:bg-white/10 transition-colors"
            >
              <CardContent className="p-8 relative overflow-hidden h-full">
                {/* Gradient Background */}
                <div className={`absolute top-0 left-0 w-full h-full bg-gradient-to-br ${feature.gradient} opacity-20`} />
                
                <div className="relative z-10">
                  <div className="w-12 h-12 rounded-lg bg-neutral-900 border border-white/10 flex items-center justify-center mb-6">
                    {feature.icon}
                  </div>
                  
                  <h3 className="text-xl font-bold text-white mb-3">
                    {feature.title}
                  </h3>
                  
                  <p className="text-neutral-silver/70 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </Section>
  );
};

export default FeaturesSection;