import { motion } from 'framer-motion';

interface Props {
  archetype: string;
  emoji: string;
}

export function ArchetypeBadge({ archetype, emoji }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.5, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.1 }}
      className="text-center"
    >
      <div className="inline-flex flex-col items-center gap-3 glass-card gradient-border rounded-2xl px-8 py-6">
        <span className="text-5xl float">{emoji}</span>
        <div>
          <p className="text-xs uppercase tracking-widest text-muted-foreground mb-1" style={{ fontFamily: 'var(--font-mono)' }}>
            Your Personality Archetype
          </p>
          <h2 className="text-2xl font-bold neon-text-purple text-primary" style={{ fontFamily: 'var(--font-display)' }}>
            {archetype}
          </h2>
        </div>
      </div>
    </motion.div>
  );
}
