import type {
  AchievementDefinition,
  AvatarAccessory,
  AvatarStyle,
  ClassLevel,
  SubjectId,
} from "@/types";

export interface SubjectMeta {
  id: SubjectId;
  name: string;
  shortName: string;
  description: string;
  color: string;
  bgGradient: string;
  badgeClass: string;
  topics: string[];
  worldName: string;
}

export const SUBJECT_META: Record<SubjectId, SubjectMeta> = {
  mathematics: {
    id: "mathematics",
    name: "Mathematics",
    shortName: "Maths",
    description:
      "Numbers, operations, fractions, decimals, geometry, measurements, algebra basics, and quick math puzzles.",
    color: "#8957FF",
    bgGradient: "from-[#8957FF] to-[#5F36D6]",
    badgeClass: "bg-[#8957FF]/15 text-[#C7B3FF] border-[#8957FF]/40",
    topics: [
      "Addition & Subtraction",
      "Multiplication & Division",
      "Fractions & Decimals",
      "Percentages",
      "Geometry & Shapes",
      "Time, Money & Measurements",
      "Number Systems & Algebra",
      "Math Word Problems",
    ],
    worldName: "Maths Island",
  },
  science: {
    id: "science",
    name: "Science",
    shortName: "Science",
    description:
      "Human body, plants & animals, matter, force & motion, light & sound, electricity, environment, and space.",
    color: "#20D9E8",
    bgGradient: "from-[#20D9E8] to-[#0891B2]",
    badgeClass: "bg-[#20D9E8]/15 text-[#7CF0FA] border-[#20D9E8]/40",
    topics: [
      "Living & Non-Living",
      "Human Body",
      "Plants & Animals",
      "Environment & Water",
      "Matter & Materials",
      "Force, Motion & Energy",
      "Light, Sound & Electricity",
      "Space & Planets",
    ],
    worldName: "Science World",
  },
  general_knowledge: {
    id: "general_knowledge",
    name: "General Knowledge",
    shortName: "GK",
    description:
      "India, states & capitals, countries & currencies, history, geography, sports, inventions, and national symbols.",
    color: "#FF9B42",
    bgGradient: "from-[#FF9B42] to-[#E16B1A]",
    badgeClass: "bg-[#FF9B42]/15 text-[#FFC48A] border-[#FF9B42]/40",
    topics: [
      "India & National Symbols",
      "States & Capitals",
      "Countries & Currencies",
      "History & Personalities",
      "Geography & Landmarks",
      "Sports & Games",
      "Inventions & Discoveries",
    ],
    worldName: "GK Galaxy",
  },
  reasoning: {
    id: "reasoning",
    name: "Reasoning & Mental Ability",
    shortName: "Reasoning",
    description:
      "Number series, patterns, odd one out, analogies, visual puzzles, logical sequences, and brain teasers.",
    color: "#43D9A3",
    bgGradient: "from-[#43D9A3] to-[#12A374]",
    badgeClass: "bg-[#43D9A3]/15 text-[#8AF0CB] border-[#43D9A3]/40",
    topics: [
      "Number Series",
      "Patterns & Sequences",
      "Odd One Out",
      "Analogies",
      "Logical Puzzles",
      "Visual & Direction Sense",
    ],
    worldName: "Reasoning Kingdom",
  },
};

export interface ClassMeta {
  level: ClassLevel;
  label: string;
  ageRange: string;
  stage: string;
  tagline: string;
}

export const CLASS_META: ClassMeta[] = [
  { level: 1, label: "Class 1", ageRange: "6–7 yrs", stage: "Early Explorer", tagline: "Fun counting, basic words & nature" },
  { level: 2, label: "Class 2", ageRange: "7–8 yrs", stage: "Rising Spark", tagline: "Skip counting, senses & everyday science" },
  { level: 3, label: "Class 3", ageRange: "8–9 yrs", stage: "Junior Challenger", tagline: "Times tables, solar system & India basics" },
  { level: 4, label: "Class 4", ageRange: "9–10 yrs", stage: "Quick Thinker", tagline: "Fractions, body systems & capitals" },
  { level: 5, label: "Class 5", ageRange: "10–11 yrs", stage: "Smart Strategist", tagline: "Decimals, force & world geography" },
  { level: 6, label: "Class 6", ageRange: "11–12 yrs", stage: "Logic Builder", tagline: "Algebra intro, electricity & history" },
  { level: 7, label: "Class 7", ageRange: "12–13 yrs", stage: "Sharp Tactician", tagline: "Percentages, light & analytical puzzles" },
  { level: 8, label: "Class 8", ageRange: "13–14 yrs", stage: "Grand Scholar", tagline: "Linear equations, cells & advanced logic" },
];

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: "first_battle",
    title: "First Battle",
    description: "Completed your very first tug-of-war Brain Battle match.",
    conditionLabel: "Complete 1 match",
    xpReward: 50,
    category: "milestone",
    iconName: "Swords",
    color: "#4F46E5",
  },
  {
    id: "first_victory",
    title: "First Victory",
    description: "Pulled the rope across the line to win your first match!",
    conditionLabel: "Win 1 match",
    xpReward: 75,
    category: "milestone",
    iconName: "Trophy",
    color: "#F59E0B",
    unlockAccessory: "headband",
  },
  {
    id: "ten_games",
    title: "10 Games Completed",
    description: "Showed true dedication by battling through 10 full matches.",
    conditionLabel: "Play 10 matches",
    xpReward: 150,
    category: "milestone",
    iconName: "Flame",
    color: "#EF4444",
    unlockAccessory: "cape",
  },
  {
    id: "hundred_questions",
    title: "100 Questions Answered",
    description: "Answered 100 quiz questions across Brain Battle arenas.",
    conditionLabel: "Answer 100 questions",
    xpReward: 200,
    category: "milestone",
    iconName: "Brain",
    color: "#06B6D4",
    unlockAccessory: "glasses",
  },
  {
    id: "perfect_round",
    title: "Perfect Round",
    description: "Answered every single question correctly in a match!",
    conditionLabel: "100% accuracy in a match",
    xpReward: 250,
    category: "mastery",
    iconName: "Sparkles",
    color: "#EC4899",
    unlockAccessory: "crown",
  },
  {
    id: "maths_master",
    title: "Maths Master",
    description: "Solved 25+ Mathematics questions with at least 80% accuracy.",
    conditionLabel: "25+ Maths answers at >=80% accuracy",
    xpReward: 180,
    category: "mastery",
    iconName: "Calculator",
    color: "#4F46E5",
    unlockAccessory: "star_pin",
  },
  {
    id: "science_explorer",
    title: "Science Explorer",
    description: "Solved 25+ Science questions with at least 80% accuracy.",
    conditionLabel: "25+ Science answers at >=80% accuracy",
    xpReward: 180,
    category: "mastery",
    iconName: "FlaskConical",
    color: "#059669",
  },
  {
    id: "gk_champion",
    title: "GK Champion",
    description: "Solved 25+ General Knowledge questions with at least 80% accuracy.",
    conditionLabel: "25+ GK answers at >=80% accuracy",
    xpReward: 180,
    category: "mastery",
    iconName: "Globe",
    color: "#D97706",
  },
  {
    id: "reasoning_champion",
    title: "Reasoning Champion",
    description: "Solved 25+ Reasoning questions with at least 80% accuracy.",
    conditionLabel: "25+ Reasoning answers at >=80% accuracy",
    xpReward: 180,
    category: "mastery",
    iconName: "Puzzle",
    color: "#9333EA",
    unlockAccessory: "lightning",
  },
  {
    id: "five_day_streak",
    title: "Five-Day Learning Streak",
    description: "Completed Daily Brain Challenges across 5 consecutive days.",
    conditionLabel: "5-day Daily Challenge streak",
    xpReward: 300,
    category: "streak",
    iconName: "CalendarCheck",
    color: "#10B981",
  },
  {
    id: "daily_champion",
    title: "Daily Challenge Champion",
    description: "Completed a Daily Brain Challenge with 80%+ accuracy.",
    conditionLabel: "Score 80%+ on Daily Challenge",
    xpReward: 120,
    category: "daily",
    iconName: "Sun",
    color: "#F59E0B",
  },
];

export const AVATAR_STYLES: { id: AvatarStyle; label: string; description: string }[] = [
  { id: "brainy", label: "Brainy Mascot", description: "The cheerful Brain Battle hero" },
  { id: "astronaut", label: "Space Cadet", description: "Ready to explore GK Galaxy" },
  { id: "wizard", label: "Logic Wizard", description: "Master of patterns & spells" },
  { id: "robot", label: "Volt Bot", description: "Quick-thinking circuit buddy" },
  { id: "explorer", label: "Island Explorer", description: "Adventurer of Maths Island" },
  { id: "scholar", label: "Quiz Scholar", description: "Sharp mind and steady grip" },
];

export const AVATAR_COLORS = [
  { name: "Battleverse Violet", primary: "#8957FF", accent: "#20D9E8" },
  { name: "Cyber Cyan", primary: "#0891B2", accent: "#20D9E8" },
  { name: "Solar Quest", primary: "#FF9B42", accent: "#FFD166" },
  { name: "Emerald Pulse", primary: "#10B981", accent: "#43D9A3" },
  { name: "Neon Crimson", primary: "#F43F5E", accent: "#FF9B42" },
  { name: "Gold Champion", primary: "#D97706", accent: "#FFD166" },
];

export const AVATAR_ACCESSORIES: {
  id: AvatarAccessory;
  label: string;
  unlockHint: string;
}[] = [
  { id: "none", label: "No Accessory", unlockHint: "Unlocked by default" },
  { id: "headband", label: "Champion Headband", unlockHint: "Win your first battle" },
  { id: "glasses", label: "Smart Glasses", unlockHint: "Answer 100 questions" },
  { id: "star_pin", label: "Gold Star Pin", unlockHint: "Unlock Maths Master" },
  { id: "lightning", label: "Speed Bolt", unlockHint: "Unlock Reasoning Champion" },
  { id: "cape", label: "Hero Cape", unlockHint: "Complete 10 games" },
  { id: "crown", label: "Victory Crown", unlockHint: "Score a Perfect Round" },
];

export interface AdventureWorld {
  id: SubjectId;
  name: string;
  subtitle: string;
  gradient: string;
  accentColor: string;
  levels: {
    levelNumber: number;
    title: string;
    topicHint: string;
    requiredCorrect: number;
  }[];
}

export const ADVENTURE_WORLDS: AdventureWorld[] = [
  {
    id: "mathematics",
    name: "Maths Island",
    subtitle: "Master numbers, shapes & speedy calculations",
    gradient: "from-[#8957FF] via-[#6B3CE6] to-[#4C24B8]",
    accentColor: "#8957FF",
    levels: [
      { levelNumber: 1, title: "Number Cove", topicHint: "Addition & Subtraction", requiredCorrect: 3 },
      { levelNumber: 2, title: "Multiply Lagoon", topicHint: "Multiplication & Division", requiredCorrect: 8 },
      { levelNumber: 3, title: "Fraction Falls", topicHint: "Fractions & Decimals", requiredCorrect: 15 },
      { levelNumber: 4, title: "Geometry Peak", topicHint: "Shapes & Measurements", requiredCorrect: 24 },
      { levelNumber: 5, title: "Algebra Summit", topicHint: "Equations & Word Problems", requiredCorrect: 35 },
    ],
  },
  {
    id: "science",
    name: "Science World",
    subtitle: "Discover nature, matter, energy & outer space",
    gradient: "from-[#20D9E8] via-[#0EA5E9] to-[#0284C7]",
    accentColor: "#20D9E8",
    levels: [
      { levelNumber: 1, title: "Living Forest", topicHint: "Plants, Animals & Habitats", requiredCorrect: 3 },
      { levelNumber: 2, title: "Body Lab", topicHint: "Human Body & Nutrition", requiredCorrect: 8 },
      { levelNumber: 3, title: "Matter Valley", topicHint: "Solids, Liquids & Gases", requiredCorrect: 15 },
      { levelNumber: 4, title: "Force Canyon", topicHint: "Motion, Light & Sound", requiredCorrect: 24 },
      { levelNumber: 5, title: "Planetarium Orbit", topicHint: "Space & Solar System", requiredCorrect: 35 },
    ],
  },
  {
    id: "general_knowledge",
    name: "GK Galaxy",
    subtitle: "Journey across India, world capitals & discoveries",
    gradient: "from-[#FF9B42] via-[#F97316] to-[#C2410C]",
    accentColor: "#FF9B42",
    levels: [
      { levelNumber: 1, title: "Heritage Station", topicHint: "National Symbols & India", requiredCorrect: 3 },
      { levelNumber: 2, title: "Capital Comet", topicHint: "States & World Capitals", requiredCorrect: 8 },
      { levelNumber: 3, title: "Inventor Nebula", topicHint: "Great Inventions", requiredCorrect: 15 },
      { levelNumber: 4, title: "Atlas Belt", topicHint: "Rivers, Oceans & Landmarks", requiredCorrect: 24 },
      { levelNumber: 5, title: "Champion Star", topicHint: "History, Sports & Leaders", requiredCorrect: 35 },
    ],
  },
  {
    id: "reasoning",
    name: "Reasoning Kingdom",
    subtitle: "Crack codes, patterns, analogies & brain puzzles",
    gradient: "from-[#43D9A3] via-[#10B981] to-[#047857]",
    accentColor: "#43D9A3",
    levels: [
      { levelNumber: 1, title: "Pattern Gate", topicHint: "Visual & Number Patterns", requiredCorrect: 3 },
      { levelNumber: 2, title: "Odd-One Outpost", topicHint: "Classification & Grouping", requiredCorrect: 8 },
      { levelNumber: 3, title: "Analogy Bridge", topicHint: "Word & Number Analogies", requiredCorrect: 15 },
      { levelNumber: 4, title: "Sequence Spire", topicHint: "Number & Letter Series", requiredCorrect: 24 },
      { levelNumber: 5, title: "Logic Citadel", topicHint: "Direction & Deduction Puzzles", requiredCorrect: 35 },
    ],
  },
];

export function calculateLevelFromXp(xp: number): {
  level: number;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPercent: number;
} {
  // Smooth progression: Level 1 = 0-199 XP, Level 2 = 200-449 XP, etc.
  let level = 1;
  let remaining = Math.max(0, xp);
  let needed = 200;

  while (remaining >= needed) {
    remaining -= needed;
    level += 1;
    needed = 200 + (level - 1) * 75;
  }

  return {
    level,
    currentLevelXp: remaining,
    nextLevelXp: needed,
    progressPercent: Math.min(100, Math.round((remaining / needed) * 100)),
  };
}
