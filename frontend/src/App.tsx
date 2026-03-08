import { useState } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import Stepper from './components/Stepper';
import ErrorBoundary from './components/ErrorBoundary';
import UploadStep from './components/UploadStep';
import EvaluationStep from './components/EvaluationStep';
import LandingPage from './components/LandingPage';
import { AppState, Step, EvaluationResult } from './lib/types';
import ProcessingStep from './components/ProcessingStep';

function App() {
  const [view, setView] = useState<'landing' | 'app'>('landing');
  const [state, setState] = useState<AppState>({
    currentStep: 'upload',
    sessionId: null,
    evaluationResult: null,
    rfeRedFlags: null,
    error: null,
  });

  const steps: { id: Step; label: string }[] = [
    { id: 'upload', label: 'Upload Data' },
    { id: 'processing', label: 'Analysis' },
    { id: 'evaluation', label: 'Dashboard' },
  ];

  const handleUploadComplete = async (file: File | null, jobDesc: string, sal: string, loc: string) => {
    setState(prev => ({ ...prev, error: null }));
    
    try {
      // Step 1: Save inputs and get session ID
      const { initAnalysis } = await import('./lib/utils');
      const sessionId = await initAnalysis(file!, jobDesc, sal, loc);
      
      setState(prev => ({
        ...prev,
        sessionId,
        currentStep: 'processing',
      }));
    } catch (err: any) {
      setState(prev => ({ ...prev, error: err.message }));
    }
  };

  const handleAnalysisComplete = (result: EvaluationResult) => {
    setState(prev => ({ ...prev, evaluationResult: result }));
  };

  const handleLeadSubmit = async (name: string, email: string, company: string, role: string) => {
    const { unlockLead } = await import('./lib/utils');
    const redFlags = await unlockLead(state.sessionId!, name, email, company, role);
    setState(prev => ({
      ...prev,
      rfeRedFlags: redFlags,
      currentStep: 'evaluation'
    }));
  };

  const handleStartNewAnalysis = () => {
    setState({
      currentStep: 'upload',
      sessionId: null,
      evaluationResult: null,
      rfeRedFlags: null,
      error: null,
    });
    setView('app');
    window.scrollTo(0, 0);
  };

  const renderStep = () => {
    switch (state.currentStep) {
      case 'upload':
        return <UploadStep onComplete={handleUploadComplete} />;
      case 'processing':
        return (
          <ProcessingStep 
            sessionId={state.sessionId!}
            onAnalysisComplete={handleAnalysisComplete}
            onLeadSubmit={handleLeadSubmit}
            onError={(msg) => setState(prev => ({ ...prev, error: msg, currentStep: 'upload' }))}
          />
        );
      case 'evaluation':
        return (
          <EvaluationStep
            evaluationResult={state.evaluationResult!}
            rfeRedFlags={state.rfeRedFlags}
            onBack={() => setState(prev => ({ ...prev, currentStep: 'upload' }))}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className={`flex flex-col min-h-screen ${view === 'landing' ? 'bg-neutral-charcoal' : 'bg-neutral-900 text-neutral-silver'}`}>
      <Header
        onStart={handleStartNewAnalysis}
        user={null}
        mode={view === 'landing' ? 'landing' : 'app'}
        currentStep={state.currentStep}
      />

      {view === 'landing' ? (
        <>
          <LandingPage onStart={() => setView('app')} />
          <Footer />
        </>
      ) : (
        <>
          <main className="flex-1 px-4 py-8 pt-24">
            <div className="max-w-7xl mx-auto">
              <Stepper
                steps={steps}
                currentStep={state.currentStep}
                onStepClick={() => {}}
                className="mb-8"
              />

              {state.error && (
                <div className="max-w-4xl mx-auto mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400">
                  {state.error}
                </div>
              )}

              <ErrorBoundary>
                {renderStep()}
              </ErrorBoundary>
            </div>
          </main>
          <Footer />
        </>
      )}
    </div>
  );
}

export default App;
