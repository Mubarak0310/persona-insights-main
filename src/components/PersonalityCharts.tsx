import { motion } from 'framer-motion';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import type { OceanScores } from '@/lib/personalityEngine';

interface Props {
  scores: OceanScores;
}

const TRAIT_LABELS: Record<keyof OceanScores, string> = {
  openness: 'Openness',
  conscientiousness: 'Conscientiousness',
  extraversion: 'Extraversion',
  agreeableness: 'Agreeableness',
  neuroticism: 'Neuroticism',
};

const TRAIT_COLORS: Record<keyof OceanScores, string> = {
  openness: 'hsl(265 90% 65%)',
  conscientiousness: 'hsl(210 100% 55%)',
  extraversion: 'hsl(330 90% 60%)',
  agreeableness: 'hsl(150 80% 50%)',
  neuroticism: 'hsl(185 100% 55%)',
};

export function PersonalityRadar({ scores }: Props) {
  const data = (Object.keys(scores) as (keyof OceanScores)[]).map(trait => ({
    trait: TRAIT_LABELS[trait],
    score: scores[trait],
    fullMark: 100,
  }));

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, delay: 0.2 }}
      className="glass-card rounded-2xl p-6"
    >
      <h3 className="text-lg font-semibold text-foreground mb-4 text-center" style={{ fontFamily: 'var(--font-display)' }}>
        OCEAN Personality Map
      </h3>
      <ResponsiveContainer width="100%" height={300}>
        <RadarChart data={data}>
          <PolarGrid stroke="hsl(230 20% 22%)" />
          <PolarAngleAxis
            dataKey="trait"
            tick={{ fill: 'hsl(220 15% 55%)', fontSize: 11, fontFamily: 'var(--font-mono)' }}
          />
          <PolarRadiusAxis
            angle={90}
            domain={[0, 100]}
            tick={{ fill: 'hsl(220 15% 55%)', fontSize: 9 }}
          />
          <Radar
            name="Personality"
            dataKey="score"
            stroke="hsl(265 90% 65%)"
            fill="hsl(265 90% 65%)"
            fillOpacity={0.2}
            strokeWidth={2}
          />
        </RadarChart>
      </ResponsiveContainer>
    </motion.div>
  );
}

export function TraitBars({ scores }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className="glass-card rounded-2xl p-6 space-y-5"
    >
      <h3 className="text-lg font-semibold text-foreground" style={{ fontFamily: 'var(--font-display)' }}>
        Trait Breakdown
      </h3>
      {(Object.keys(scores) as (keyof OceanScores)[]).map((trait, i) => (
        <motion.div
          key={trait}
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 + i * 0.1 }}
        >
          <div className="flex justify-between mb-1.5">
            <span className="text-sm font-medium text-foreground">{TRAIT_LABELS[trait]}</span>
            <span className="text-sm text-muted-foreground" style={{ fontFamily: 'var(--font-mono)' }}>
              {scores[trait]}%
            </span>
          </div>
          <div className="h-2.5 bg-muted rounded-full overflow-hidden">
            <motion.div
              className="h-full rounded-full"
              style={{ backgroundColor: TRAIT_COLORS[trait] }}
              initial={{ width: 0 }}
              animate={{ width: `${scores[trait]}%` }}
              transition={{ duration: 1, delay: 0.5 + i * 0.1, ease: 'easeOut' }}
            />
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
}
