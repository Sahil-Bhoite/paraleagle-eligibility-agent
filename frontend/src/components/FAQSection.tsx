import React, { useState } from 'react';
import Section from './Section';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Minus } from 'lucide-react';

const faqs = [
  {
    question: 'How does the AI Gap Analysis work?',
    answer: 'Our AI acts as a USCIS Adjudicator. It takes the candidate\'s PDF resume, extracted via PyMuPDF, and compares their experience and degree against the specific Job Description to generate a Specialty Occupation match score.',
  },
  {
    question: 'What is an RFE Red Flag?',
    answer: 'A Request for Evidence (RFE) happens when USCIS needs more proof that a candidate qualifies for a visa. Our AI flags inconsistencies (like a degree mismatch or wage issues) so you can fix them before filing.',
  },
  {
    question: 'How do you handle PDF Resumes?',
    answer: 'We use advanced Document Intelligence to parse PDF files natively, preserving structure and extracting plain text seamlessly for our AI engine to analyze.',
  },
  {
    question: 'Where is the lead data stored?',
    answer: 'When a user enters their email to unlock the RFE Red Flags report, the lead information is securely stored in a local SQLite database that can be easily exported as a CSV.',
  },
];

const FAQItem = ({ question, answer, isOpen, onClick }: { question: string, answer: string, isOpen: boolean, onClick: () => void }) => {
  return (
    <motion.div 
      initial={false}
      className={`border border-white/10 rounded-xl overflow-hidden transition-colors ${isOpen ? 'bg-white/5' : 'hover:bg-white/5'}`}
    >
      <button
        onClick={onClick}
        className="w-full px-6 py-5 flex items-center justify-between text-left focus:outline-none"
      >
        <span className="font-medium text-lg text-white">{question}</span>
        <div className={`p-1 rounded-full ${isOpen ? 'bg-primary-500/20 text-primary-400' : 'bg-white/10 text-neutral-400'}`}>
          {isOpen ? <Minus size={18} /> : <Plus size={18} />}
        </div>
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="px-6 pb-6 pt-0 text-neutral-silver/70 leading-relaxed">
              {answer}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

const FAQSection = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <Section className="bg-neutral-charcoal">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-4">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl md:text-4xl font-display font-bold mb-4"
          >
            Frequently Asked Questions
          </motion.h2>
          <p className="text-neutral-silver/60 text-lg mb-8">
            How the Eligibility Agent captures leads and analyzes data.
          </p>
        </div>

        <div className="lg:col-span-8 space-y-4">
          {faqs.map((faq, index) => (
            <FAQItem
              key={index}
              question={faq.question}
              answer={faq.answer}
              isOpen={openIndex === index}
              onClick={() => setOpenIndex(openIndex === index ? null : index)}
            />
          ))}
        </div>
      </div>
    </Section>
  );
};

export default FAQSection;