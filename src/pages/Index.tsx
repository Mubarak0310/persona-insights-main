import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, Download, Shield, Sparkles, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AnalysisLoader } from '@/components/AnalysisLoader';
import { PersonalityRadar, TraitBars } from '@/components/PersonalityCharts';
import { ArchetypeBadge } from '@/components/ArchetypeBadge';
import { BehavioralInsights } from '@/components/BehavioralInsights';
import { analyzePersonality, type PersonalityResult } from '@/lib/personalityEngine';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

type Phase = 'landing' | 'input' | 'analyzing' | 'results';

const Index = () => {
  const [text, setText] = useState('');
  const [profileUrl, setProfileUrl] = useState('');
  const [phase, setPhase] = useState<Phase>('landing');
  const [step, setStep] = useState(0);
  const [result, setResult] = useState<PersonalityResult | null>(null);
  const reportRef = useRef<HTMLDivElement>(null);

  const handleAnalyze = useCallback(() => {
    if (text.trim().length < 20) return;
    setPhase('analyzing');
    setStep(0);

    let current = 0;
    const interval = setInterval(() => {
      current++;
      if (current >= 5) {
        clearInterval(interval);
        const r = analyzePersonality(text);
        setResult(r);
        setPhase('results');
      } else {
        setStep(current);
      }
    }, 800);
  }, [text]);

  const handleAnalyzeUrl = useCallback(async () => {
    if (!profileUrl) return;
    try {
      const res = await fetch(profileUrl);
      const fetchedText = await res.text();
      setText(fetchedText);
      setPhase('analyzing');
      setStep(0);
      let current = 0;
      const interval = setInterval(() => {
        current++;
        if (current >= 5) {
          clearInterval(interval);
          const r = analyzePersonality(fetchedText);
          setResult(r);
          setPhase('results');
        } else {
          setStep(current);
        }
      }, 800);
    } catch (e) {
      console.error('Failed to fetch profile:', e);
      alert('Unable to fetch the profile. Please ensure the URL is correct and CORS is allowed.');
    }
  }, [profileUrl]);

  const handleReset = () => {
    setPhase('input');
    setText('');
    setResult(null);
    setStep(0);
  };

  const handleExport = async () => {
    if (!reportRef.current) return;
    try {
      const canvas = await html2canvas(reportRef.current, {
        backgroundColor: '#101320',
        scale: 2,
      });
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgData = canvas.toDataURL('image/png');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save('personality-report.pdf');
    } catch {
      // fallback: download as image
    }
  };

  return (
    <div className="min-h-screen" style={{ background: 'var(--gradient-surface)' }}>
      {/* Header */}
      <header className="border-b border-border/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <button 
            onClick={() => setPhase('landing')} 
            className="flex items-center gap-2 hover:opacity-80 transition-opacity focus:outline-none"
          >
            <Brain className="w-6 h-6 text-primary" />
            <span className="text-lg font-bold neon-text-purple text-primary" style={{ fontFamily: 'var(--font-display)' }}>
              Social Persona AI
            </span>
          </button>
          {phase === 'results' && (
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handleReset} className="gap-1.5 border-border text-foreground hover:bg-muted">
                <RotateCcw className="w-3.5 h-3.5" /> New Analysis
              </Button>
              <Button size="sm" onClick={handleExport} className="gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90">
                <Download className="w-3.5 h-3.5" /> Export PDF
              </Button>
            </div>
          )}
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        <AnimatePresence mode="wait">
          {phase === 'landing' && (
            <motion.div
              key="landing"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, y: -20 }}
              className="min-h-[75vh] flex flex-col items-center justify-center text-center space-y-12"
            >
              <div className="space-y-6 max-w-4xl relative">
                <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/20 via-background to-background blur-2xl opacity-50"></div>
                
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 200, delay: 0.1 }}
                  className="inline-flex items-center justify-center w-24 h-24 rounded-[2rem] neon-glow-purple mb-4 relative overflow-hidden"
                  style={{ background: 'var(--gradient-ai)' }}
                >
                  <div className="absolute inset-0 scan-line"></div>
                  <Brain className="w-12 h-12 text-primary-foreground relative z-10 float" />
                </motion.div>
                
                <h1 className="text-5xl md:text-7xl font-extrabold text-foreground tracking-tight neon-text-purple" style={{ fontFamily: 'var(--font-display)' }}>
                  Decode Your <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-secondary">
                    Digital Soul
                  </span>
                </h1>
                
                <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed" style={{ fontFamily: 'var(--font-mono)' }}>
                  Advanced AI analyzes your textual exhaust to reveal deep psychological insights, communication patterns, and career matching. All processed locally.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-5 pt-4">
                <Button 
                  size="lg" 
                  onClick={() => setPhase('input')}
                  className="h-14 px-8 text-lg font-bold gap-2 bg-primary text-primary-foreground hover:bg-primary/90 neon-glow-purple rounded-xl transition-all hover:scale-105"
                >
                  <Sparkles className="w-6 h-6" /> Start Free Analysis
                </Button>
                <Button 
                  size="lg" 
                  variant="outline"
                  onClick={() => {
                    setText("I love solving complex problems and collaborating with my team. We recently shipped a major feature that improved performance by 40%. It's incredibly rewarding to build things that help people, although I sometimes get too caught up in the details. I always strive for continuous learning and pushing boundaries.");
                    setPhase('input');
                  }}
                  className="h-14 px-8 text-lg gap-2 border-border text-foreground hover:bg-muted rounded-xl transition-all"
                >
                  Try Sample Text
                </Button>
              </div>

              <div className="pt-16 grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl text-left">
                {[
                  { icon: Brain, title: 'Deep Psychology', desc: 'Big Five trait mapping and archetype discovery derived from minimal text.' },
                  { icon: Shield, title: 'Private & Local', desc: 'All processing happens locally. No personal data leaves your browser.' },
                  { icon: Sparkles, title: 'Actionable Insights', desc: 'Get career matching, communication style breakdown, and relationship tendencies.' }
                ].map((feature, i) => (
                  <motion.div 
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 + (i * 0.1) }}
                    className="glass-card hover:bg-muted/30 transition-colors p-6 rounded-2xl flex flex-col gap-4 group"
                  >
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary border border-primary/20 group-hover:scale-110 group-hover:neon-glow-purple transition-all">
                      <feature.icon className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg mb-1">{feature.title}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed" style={{ fontFamily: 'var(--font-mono)' }}>{feature.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {phase === 'input' && (
            <motion.div
              key="input"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-2xl mx-auto pt-12"
            >
              <div className="text-center mb-10">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 200, delay: 0.1 }}
                  className="inline-flex items-center justify-center w-16 h-16 rounded-2xl neon-glow-purple mb-6"
                  style={{ background: 'var(--gradient-ai)' }}
                >
                  <Sparkles className="w-8 h-8 text-primary-foreground" />
                </motion.div>
                <h1 className="text-4xl font-bold text-foreground mb-3 neon-text-purple" style={{ fontFamily: 'var(--font-display)' }}>
                  Discover Your Digital Persona
                </h1>
                <p className="text-muted-foreground max-w-md mx-auto">
                  Paste your social media posts, bios, or any text — our NLP engine will reveal your Big Five personality traits.
                </p>
              </div>

              <div className="glass-card rounded-2xl p-6 space-y-4">
                <textarea
                  value={text}
                  onChange={e => setText(e.target.value)}
                  placeholder="Paste your social media posts, tweets, bio, or any text here... (minimum 20 characters)"
                  className="w-full h-44 bg-muted/50 rounded-xl p-4 text-foreground placeholder:text-muted-foreground border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none resize-none text-sm transition-colors"
                  style={{ fontFamily: 'var(--font-mono)' }}
                />
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs text-muted-foreground" style={{ fontFamily: 'var(--font-mono)' }}>
                    {text.split(/\\s+/).filter(Boolean).length} words
                  </span>
                  <Button
                    onClick={handleAnalyze}
                    disabled={text.trim().length < 20}
                    className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-40"
                  >
                    <Brain className="w-4 h-4" /> Analyze Personality
                  </Button>
                </div>
                <div className="flex items-center justify-between mt-4">
                  <input
                    type="url"
                    placeholder="Paste profile URL here"
                    value={profileUrl}
                    onChange={e => setProfileUrl(e.target.value)}
                    className="flex-1 mr-2 bg-muted/50 rounded-xl p-2 text-foreground border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none text-sm"
                    style={{ fontFamily: 'var(--font-mono)' }}
                  />
                  <Button
                    onClick={handleAnalyzeUrl}
                    disabled={!profileUrl}
                    className="gap-2 bg-neon-purple text-primary-foreground hover:bg-neon-purple/90"
                  >
                    <Sparkles className="w-4 h-4" /> Analyze URL
                  </Button>
                </div>
              </div>
            </motion.div>
          )}

          {phase === 'analyzing' && (
            <motion.div
              key="analyzing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <AnalysisLoader currentStep={step} />
            </motion.div>
          )}

          {phase === 'results' && result && (
            <motion.div
              key="results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              ref={reportRef}
            >
              <div className="space-y-8">
                {/* Archetype */}
                <ArchetypeBadge archetype={result.archetype} emoji={result.archetypeEmoji} />

                {/* Summary */}
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="text-center text-sm text-muted-foreground max-w-xl mx-auto"
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  {result.summary}
                </motion.p>

                {/* Charts */}
                <div className="grid gap-6 md:grid-cols-2">
                  <PersonalityRadar scores={result.scores} />
                  <TraitBars scores={result.scores} />
                </div>

                {/* Insights */}
                <BehavioralInsights
                  communicationStyle={result.communicationStyle}
                  socialTendency={result.socialTendency}
                  careerMatches={result.careerMatches}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/50 mt-16">
        <div className="max-w-5xl mx-auto px-4 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5" />
            <span><strong>Privacy First:</strong> All analysis runs locally in your browser. No data is stored or transmitted.</span>
          </div>
          <span style={{ fontFamily: 'var(--font-mono)' }}>Social Persona AI © 2026</span>
        </div>
      </footer>
    </div>
  );
};

export default Index;
