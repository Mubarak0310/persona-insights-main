export interface OceanScores {
  openness: number;
  conscientiousness: number;
  extraversion: number;
  agreeableness: number;
  neuroticism: number;
}

export interface PersonalityResult {
  scores: OceanScores;
  archetype: string;
  archetypeEmoji: string;
  communicationStyle: string;
  socialTendency: string;
  careerMatches: string[];
  summary: string;
}

const KEYWORD_MAP: Record<keyof OceanScores, string[]> = {
  openness: [
    'creative', 'imagine', 'art', 'philosophy', 'curious', 'explore', 'travel',
    'dream', 'innovative', 'unique', 'abstract', 'aesthetic', 'culture', 'music',
    'poetry', 'design', 'experiment', 'discover', 'adventure', 'wonder', 'idea',
    'think', 'perspective', 'vision', 'inspiration', 'new', 'change', 'novel',
    'diverse', 'open', 'learn', 'read', 'book', 'film', 'museum', 'theatre'
  ],
  conscientiousness: [
    'plan', 'organize', 'goal', 'achieve', 'discipline', 'focus', 'schedule',
    'productive', 'efficient', 'detail', 'careful', 'responsible', 'reliable',
    'consistent', 'structure', 'routine', 'deadline', 'complete', 'finish',
    'quality', 'standard', 'effort', 'hard work', 'dedication', 'commit',
    'professional', 'thorough', 'precise', 'systematic', 'manage', 'track'
  ],
  extraversion: [
    'party', 'social', 'friend', 'group', 'talk', 'fun', 'energy', 'excited',
    'loud', 'outgoing', 'meet', 'people', 'crowd', 'event', 'celebrate',
    'network', 'connect', 'together', 'team', 'collaborate', 'share', 'lol',
    'haha', 'amazing', 'love', 'awesome', 'great', 'lets go', 'vibe', 'hangout',
    '!!!', '😂', '🎉', '❤️', 'omg', 'epic', 'wild', 'weekend'
  ],
  agreeableness: [
    'help', 'kind', 'care', 'support', 'empathy', 'compassion', 'grateful',
    'thank', 'appreciate', 'gentle', 'patient', 'understand', 'forgive',
    'generous', 'volunteer', 'donate', 'community', 'harmony', 'peace',
    'cooperate', 'trust', 'honest', 'fair', 'respect', 'listen', 'encourage',
    'please', 'sorry', 'welcome', 'together', 'inclusive', 'warm'
  ],
  neuroticism: [
    'stress', 'anxiety', 'worry', 'fear', 'nervous', 'sad', 'angry', 'frustrated',
    'overwhelm', 'panic', 'doubt', 'insecure', 'lonely', 'depressed', 'tired',
    'exhausted', 'cant sleep', 'overthink', 'regret', 'guilt', 'shame', 'hate',
    'ugh', 'terrible', 'worst', 'struggling', 'broken', 'lost', 'confused',
    'disappointed', 'hopeless', 'crying', 'miss', 'hurt'
  ]
};

const ARCHETYPES: Record<string, { name: string; emoji: string; traits: [keyof OceanScores, keyof OceanScores] }> = {
  visionary: { name: 'The Adventurous Visionary', emoji: '🔮', traits: ['openness', 'extraversion'] },
  leader: { name: 'The Empathetic Leader', emoji: '👑', traits: ['agreeableness', 'conscientiousness'] },
  analyst: { name: 'The Strategic Analyst', emoji: '🧠', traits: ['conscientiousness', 'openness'] },
  diplomat: { name: 'The Harmonious Diplomat', emoji: '🕊️', traits: ['agreeableness', 'openness'] },
  performer: { name: 'The Dynamic Performer', emoji: '⚡', traits: ['extraversion', 'openness'] },
  guardian: { name: 'The Steadfast Guardian', emoji: '🛡️', traits: ['conscientiousness', 'agreeableness'] },
  thinker: { name: 'The Deep Thinker', emoji: '💭', traits: ['openness', 'neuroticism'] },
  connector: { name: 'The Social Connector', emoji: '🌐', traits: ['extraversion', 'agreeableness'] },
};

function countKeywords(text: string, keywords: string[]): number {
  const lower = text.toLowerCase();
  return keywords.reduce((count, kw) => {
    const regex = new RegExp(kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
    return count + (lower.match(regex)?.length || 0);
  }, 0);
}

function analyzeSentiment(text: string): number {
  const positive = ['love', 'great', 'amazing', 'happy', 'wonderful', 'excellent', 'fantastic', 'beautiful', 'awesome', 'best', 'good', 'joy', 'excited', 'grateful', 'blessed'];
  const negative = ['hate', 'terrible', 'awful', 'bad', 'worst', 'horrible', 'ugly', 'sad', 'angry', 'frustrated', 'annoyed', 'disappointed', 'fail', 'stupid', 'boring'];
  const pos = countKeywords(text, positive);
  const neg = countKeywords(text, negative);
  const total = pos + neg || 1;
  return (pos - neg) / total;
}

export function analyzePersonality(text: string): PersonalityResult {
  const wordCount = text.split(/\s+/).length;
  const sentimentScore = analyzeSentiment(text);

  // Calculate raw scores from keyword density
  const raw: OceanScores = {
    openness: 0,
    conscientiousness: 0,
    extraversion: 0,
    agreeableness: 0,
    neuroticism: 0,
  };

  for (const trait of Object.keys(raw) as (keyof OceanScores)[]) {
    const hits = countKeywords(text, KEYWORD_MAP[trait]);
    raw[trait] = Math.min(hits / Math.max(wordCount * 0.15, 1), 1);
  }

  // Add text-length and punctuation heuristics
  const exclamations = (text.match(/!/g)?.length || 0) / Math.max(wordCount, 1);
  const questions = (text.match(/\?/g)?.length || 0) / Math.max(wordCount, 1);
  const emojis = (text.match(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{2600}-\u{27BF}]/gu)?.length || 0) / Math.max(wordCount, 1);

  raw.extraversion = Math.min(raw.extraversion + exclamations * 2 + emojis * 3, 1);
  raw.openness = Math.min(raw.openness + questions * 2, 1);
  raw.neuroticism = Math.max(raw.neuroticism - sentimentScore * 0.3, 0);
  raw.agreeableness = Math.min(raw.agreeableness + Math.max(sentimentScore, 0) * 0.2, 1);

  // Normalize to 30-95 range with some randomness for realism
  const scores: OceanScores = {} as OceanScores;
  for (const trait of Object.keys(raw) as (keyof OceanScores)[]) {
    const base = raw[trait] * 60 + 30;
    const jitter = (Math.sin(text.length * 7 + trait.charCodeAt(0) * 13) * 0.5 + 0.5) * 10;
    scores[trait] = Math.min(Math.max(Math.round(base + jitter), 15), 95);
  }

  // Determine archetype
  const sorted = (Object.entries(scores) as [keyof OceanScores, number][])
    .sort((a, b) => b[1] - a[1]);
  const top2 = new Set([sorted[0][0], sorted[1][0]]);

  let archetype = ARCHETYPES.visionary;
  for (const a of Object.values(ARCHETYPES)) {
    if (top2.has(a.traits[0]) && top2.has(a.traits[1])) {
      archetype = a;
      break;
    }
  }

  // Communication & career insights
  const commStyles: Record<string, string> = {
    extraversion: 'Expressive & enthusiastic communicator who thrives in group discussions and energizes conversations.',
    openness: 'Thoughtful & imaginative communicator who introduces novel ideas and philosophical perspectives.',
    conscientiousness: 'Precise & structured communicator who values clarity, data, and well-organized arguments.',
    agreeableness: 'Warm & empathetic communicator who prioritizes harmony and makes others feel heard.',
    neuroticism: 'Deeply introspective communicator who brings emotional depth and authenticity to conversations.',
  };

  const socialStyles: Record<string, string> = {
    extraversion: 'Naturally gravitates toward large social gatherings. Often the center of attention and a catalyst for group activities.',
    openness: 'Seeks diverse social circles and cultural experiences. Values deep, meaningful conversations over small talk.',
    conscientiousness: 'Maintains a close-knit circle of dependable relationships. Values loyalty and follows through on social commitments.',
    agreeableness: 'The glue that holds groups together. A natural mediator who fosters inclusive environments.',
    neuroticism: 'Prefers intimate settings with trusted individuals. Deeply loyal and emotionally invested in close relationships.',
  };

  const careerMap: Record<string, string[]> = {
    openness: ['UX Designer', 'Creative Director', 'Research Scientist', 'Entrepreneur'],
    conscientiousness: ['Project Manager', 'Financial Analyst', 'Software Engineer', 'Operations Director'],
    extraversion: ['Sales Director', 'Public Relations', 'Event Manager', 'Brand Strategist'],
    agreeableness: ['Counselor', 'HR Manager', 'Social Worker', 'Community Manager'],
    neuroticism: ['Writer', 'Therapist', 'Artist', 'Quality Assurance Analyst'],
  };

  const dominant = sorted[0][0];

  return {
    scores,
    archetype: archetype.name,
    archetypeEmoji: archetype.emoji,
    communicationStyle: commStyles[dominant],
    socialTendency: socialStyles[dominant],
    careerMatches: careerMap[dominant],
    summary: `Based on linguistic analysis of ${wordCount} words, your personality profile reveals a dominant ${dominant} trait with ${sorted[1][0]} as a strong secondary characteristic.`,
  };
}
