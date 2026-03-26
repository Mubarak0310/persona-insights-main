import { motion } from 'framer-motion';
import { MessageSquare, Users, Briefcase } from 'lucide-react';

interface Props {
  communicationStyle: string;
  socialTendency: string;
  careerMatches: string[];
}

export function BehavioralInsights({ communicationStyle, socialTendency, careerMatches }: Props) {
  const cards = [
    {
      icon: MessageSquare,
      title: 'Communication Style',
      content: communicationStyle,
      color: 'hsl(265 90% 65%)',
    },
    {
      icon: Users,
      title: 'Social Tendencies',
      content: socialTendency,
      color: 'hsl(210 100% 55%)',
    },
    {
      icon: Briefcase,
      title: 'Career Matches',
      content: careerMatches.join(' • '),
      color: 'hsl(150 80% 50%)',
    },
  ];

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-foreground" style={{ fontFamily: 'var(--font-display)' }}>
        Behavioral Insights
      </h3>
      <div className="grid gap-4 md:grid-cols-3">
        {cards.map((card, i) => (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 + i * 0.15 }}
            className="glass-card rounded-xl p-5 space-y-3 hover:scale-[1.02] transition-transform duration-200"
          >
            <div className="flex items-center gap-2">
              <card.icon className="w-5 h-5" style={{ color: card.color }} />
              <h4 className="text-sm font-semibold text-foreground">{card.title}</h4>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">{card.content}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
