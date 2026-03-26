import { motion } from 'framer-motion';

const STEPS = [
  { label: 'Tokenization', desc: 'Breaking text into linguistic tokens...' },
  { label: 'Sentiment Analysis', desc: 'Evaluating emotional valence...' },
  { label: 'Linguistic Pattern Mapping', desc: 'Mapping personality markers...' },
  { label: 'OCEAN Model Processing', desc: 'Computing Big Five trait scores...' },
  { label: 'Archetype Classification', desc: 'Determining personality archetype...' },
];

interface Props {
  currentStep: number;
}

export function AnalysisLoader({ currentStep }: Props) {
  return (
    <div className="w-full max-w-lg mx-auto py-12">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-card rounded-2xl p-8 space-y-6"
      >
        <div className="text-center mb-6">
          <h3 className="text-xl font-semibold text-foreground mb-1" style={{ fontFamily: 'var(--font-display)' }}>
            Deep Analysis
          </h3>
          <p className="text-sm text-muted-foreground" style={{ fontFamily: 'var(--font-mono)' }}>
            Processing neural pathways...
          </p>
        </div>

        <div className="space-y-4">
          {STEPS.map((step, i) => {
            const isActive = i === currentStep;
            const isDone = i < currentStep;
            return (
              <motion.div
                key={step.label}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="flex items-center gap-4"
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 transition-all duration-500 ${
                  isDone
                    ? 'bg-neon-purple neon-glow-purple text-primary-foreground'
                    : isActive
                    ? 'border-2 border-neon-purple pulse-glow text-primary'
                    : 'border border-border text-muted-foreground'
                }`}
                style={{ fontFamily: 'var(--font-mono)' }}
                >
                  {isDone ? '✓' : i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium ${isDone || isActive ? 'text-foreground' : 'text-muted-foreground'}`}>
                    {step.label}
                  </p>
                  {isActive && (
                    <motion.p
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-xs text-muted-foreground"
                      style={{ fontFamily: 'var(--font-mono)' }}
                    >
                      {step.desc}
                    </motion.p>
                  )}
                </div>
                {isActive && (
                  <div className="w-4 h-4 border-2 border-neon-purple border-t-transparent rounded-full animate-spin" />
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Progress bar */}
        <div className="h-1 rounded-full bg-muted overflow-hidden mt-4">
          <motion.div
            className="h-full rounded-full"
            style={{ background: 'var(--gradient-ai)' }}
            initial={{ width: '0%' }}
            animate={{ width: `${((currentStep + 1) / STEPS.length) * 100}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
      </motion.div>
    </div>
  );
}
