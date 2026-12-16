import type { ClassicTestPassage, TestPassage } from '../types/typing';

export const TEST_PASSAGES: TestPassage[] = [
  {
    id: 'passage-habit',
    title: 'The Science of Muscle Memory',
    category: 'General',
    difficulty: 'Standard',
    text: 'Touch typing is one of the clearest examples of procedural memory in everyday life. When you first learn where each key sits, your conscious mind has to calculate every movement. After a few weeks of deliberate practice, neural pathways strengthen and your fingers move directly to the right letter without visual guidance. Keeping your accuracy high during early training prevents bad habits from taking root and lets speed grow naturally over time.',
  },
  {
    id: 'passage-tech',
    title: 'Modern Web Engineering',
    category: 'Technology',
    difficulty: 'Standard',
    text: 'Great software tools feel effortless because thousands of tiny interactions have been tuned for responsiveness. From keyboard shortcuts that save a fraction of a second to clean layouts that guide the eye, speed and clarity work hand in hand. Developers who master the keyboard spend less energy fighting syntax and more energy designing resilient architectures, testing edge cases, and shipping thoughtful experiences to users around the world.',
  },
  {
    id: 'passage-science',
    title: 'Deep Ocean Bioluminescence',
    category: 'Science',
    difficulty: 'Standard',
    text: 'Far beneath the sunlit surface of the ocean, where sunlight fades into total darkness, more than seventy percent of marine organisms produce their own light. Through a chemical reaction involving luciferin and oxygen, deep sea creatures flash blue and green signals to attract prey, confuse predators, or communicate across vast distances. Scientists study these glowing proteins to illuminate living cells under laboratory microscopes.',
  },
  {
    id: 'passage-literature',
    title: 'Morning by the Harbor',
    category: 'Literature',
    difficulty: 'Advanced',
    text: 'At dawn the harbor stirred under a pale silver mist, and the wooden hulls creaked gently against the pier. Lanterns along the stone promenade flickered out one by one as the bakery doors swung open, spilling the warm scent of cardamom and toasted crust across the cobbles. Captain Lin checked his brass compass, tucked a worn notebook into his coat pocket, and smiled at the crisp salt breeze rising from the bay.',
  },
];

export const GAME_WORD_BANKS: Record<'easy' | 'medium' | 'hard', string[]> = {
  easy: [
    'ask', 'sad', 'lad', 'all', 'fall', 'call', 'fast', 'last', 'list', 'home',
    'hand', 'land', 'sand', 'wind', 'mind', 'kind', 'find', 'time', 'line', 'fine',
    'word', 'work', 'play', 'stay', 'tree', 'free', 'blue', 'true', 'star', 'park',
    'book', 'look', 'good', 'wood', 'rain', 'sun', 'moon', 'lamp', 'desk', 'keys',
    'jump', 'glow', 'soft', 'calm', 'warm', 'cool', 'rush', 'dash', 'type', 'read',
    'note', 'code', 'grid', 'ring', 'bell', 'ship', 'wave', 'gold', 'leaf', 'bird',
    'song', 'rock', 'path', 'gate', 'open', 'mint', 'peak', 'lake',
  ],
  medium: [
    'rhythm', 'typing', 'steady', 'smooth', 'screen', 'finger', 'anchor', 'sprint',
    'planet', 'forest', 'silver', 'harbor', 'garden', 'bridge', 'window', 'orange',
    'memory', 'energy', 'focus', 'bright', 'stream', 'cloud', 'breeze', 'signal',
    'puzzle', 'travel', 'camera', 'canvas', 'rocket', 'future', 'launch', 'studio',
    'beacon', 'branch', 'castle', 'circle', 'coffee', 'courage', 'crystal', 'desert',
    'diamond', 'dolphin', 'eclipse', 'emerald', 'feather', 'freedom', 'galaxy', 'glacier',
    'harmony', 'horizon', 'island', 'journey', 'lantern', 'marble', 'meadow', 'miracle',
    'morning', 'mystery', 'network', 'pattern', 'pebble', 'pioneer', 'rainbow', 'thunder',
    'victory', 'whisper',
  ],
  hard: [
    'keyboard', 'precision', 'velocity', 'accurate', 'technique', 'practice', 'workflow',
    'spectrum', 'algorithm', 'interface', 'momentum', 'frequency', 'luminous', 'parallel',
    'framework', 'milestone', 'challenge', 'trajectory', 'blueprint', 'resilient', 'expedition',
    'atmosphere', 'background', 'basketball', 'binoculars', 'california', 'celebration',
    'collection', 'comfortable', 'communicate', 'confidence', 'connection', 'consistent',
    'continuous', 'creativity', 'definition', 'development', 'dictionary', 'difference',
    'discipline', 'discovered', 'efficiency', 'electronic', 'everything', 'excellence',
    'experience', 'experiment', 'expression', 'foundation', 'friendship', 'generation',
    'helicopter', 'imagination', 'importance', 'independent', 'information', 'instrument',
    'intelligent', 'lightweight', 'maintenance', 'navigation', 'observation', 'opportunity',
    'performance',
  ],
};

export const CLASSIC_TEST_PASSAGES: ClassicTestPassage[] = [
  {
    id: 'classic-ssc-chsl',
    title: '10 Min. SSC CHSL Typing Test English Practice (35 wpm pass limit)',
    passSummary: 'SSC CHSL sample test for practice (Accuracy 95%) (Net Speed 35 wpm)',
    passAccuracy: 95,
    passNetWpm: 35,
    defaultDurationMin: 10,
    text:
      'Public administration relies on accurate record keeping, timely communication, and transparent workflows across every department.\n' +
      'When clerks and analysts enter figures and correspondence without looking at the keyboard, routine reports are finalized with fewer revisions and greater confidence. Consistent rhythm prevents fatigue during long examinations and helps maintain steady concentration from the opening line to the final period.\n' +
      'Applicants preparing for competitive skill evaluations should prioritize clean accuracy before pushing raw speed. Every corrected mistake costs valuable seconds, whereas calm finger placement on the home row builds reliable momentum across multi-paragraph passages.',
  },
  {
    id: 'classic-bright-future',
    title: 'A Bright Future: Superpower Stories (10 minute)',
    passSummary: 'Inspirational future stories passage (Accuracy 94%) (Net Speed 30 wpm)',
    passAccuracy: 94,
    passNetWpm: 30,
    defaultDurationMin: 10,
    text:
      'Every morning the coastal observatory opened its shutters to a crisp horizon filled with solar sails and quiet electric ferries gliding across the bay.\n' +
      'Maya adjusted her notebook and watched young engineers test modular wind turbines along the breakwater. Years earlier, the town had promised to rebuild its aging harbor using clean materials and community-owned power grids.\n' +
      'Progress rarely arrived in a single dramatic leap; instead, it grew through patient teamwork, shared curiosity, and hundreds of small improvements made week after week.',
  },
  {
    id: 'classic-aesop',
    title: "Aesop's Fables",
    passSummary: 'Classic short fables collection (Accuracy 94%) (Net Speed 25 wpm)',
    passAccuracy: 94,
    passNetWpm: 25,
    defaultDurationMin: 5,
    text:
      'A Hare one day ridiculed the short feet and slow pace of the Tortoise, who replied with a quiet smile that he would still reach the finish line first.\n' +
      'Confident of victory, the Hare sprinted ahead and soon curled up beside a shady hedgerow for an afternoon nap. Meanwhile, the Tortoise moved steadily along the dusty path, never pausing or glancing back.\n' +
      'By the time the Hare awoke and dashed toward the meadow, the Tortoise had already crossed the marker, proving that steady persistence outperforms careless speed.',
  },
  {
    id: 'classic-astronauts',
    title: 'Astronauts',
    passSummary: 'Space exploration and orbital science (Accuracy 95%) (Net Speed 30 wpm)',
    passAccuracy: 95,
    passNetWpm: 30,
    defaultDurationMin: 5,
    text:
      'Living aboard an orbital research station requires strict daily checklists, careful coordination with ground controllers, and calm problem solving in microgravity.\n' +
      'Astronauts begin each morning reviewing experiment schedules, calibrating optical sensors, and verifying life-support telemetry before floating into the laboratory module.\n' +
      'Outside the cupola windows, sixteen sunrises sweep across the blue curve of Earth every twenty-four hours, reminding the crew how delicate and interconnected our planet truly is.',
  },
  {
    id: 'classic-business',
    title: 'Business Correspondence',
    passSummary: 'Formal business letters and memos (Accuracy 96%) (Net Speed 35 wpm)',
    passAccuracy: 96,
    passNetWpm: 35,
    defaultDurationMin: 5,
    text:
      'Dear Ms. Kapoor, thank you for submitting the quarterly logistics proposal ahead of Friday afternoon.\n' +
      'Our operations committee reviewed the revised shipping timetable and approved the regional distribution budget for the upcoming fiscal quarter. Please forward the signed vendor agreements to the procurement office by Wednesday morning so onboarding can begin on schedule.\n' +
      "We appreciate your team's diligence and look forward to reviewing the initial performance metrics during next month's briefing.",
  },
   {
    id: 'Antique-CHSLEXAM ',
    title: 'INDIA WHERE VARIETIES THRIVES',
    passSummary: 'CHSL OFFICIAL TEST (Accuracy 96%) (Net Speed 35 wpm)',
    passAccuracy: 96,
    passNetWpm: 35,
    defaultDurationMin: 10,
    text:
      'India is a vast and diverse country that encompasses numerous cultures, languages, and traditions. This South Asian country is home to over a billion people who coexist and contribute their unique perspectives to society. India's history is rich and complex, filled with legends, kingdoms, and revolutions that have shaped its current identity.\n' +
      'The diversity of India is evident in its religions. Hinduism, Buddhism, Islam, Christianity, Sikhism, and many other religions thrive here side by side, creating a fascinating religious tapestry. The range of religions reflects the country's history and spirit of tolerance, where ancient temples, grand mosques, peaceful monasteries, and historic churches stand within the same neighborhoods. Festivals like Diwali, Eid, Christmas, Gurpurab, and Holi are celebrated with shared enthusiasm across communities.\n' +
      "Beyond faith, linguistic variety defines the nation. Hundreds of languages and thousands of dialects are spoken across its twenty-eight states and eight union territories. From Hindi and Bengali in the north and east to Tamil, Telugu, Kannada, and Malayalam in the south, each language carries centuries of literature, poetry, and folklore.",
      "Geography adds another layer to this remarkable mosaic. The snow-capped peaks of the Himalayas guard the northern border, giving rise to mighty rivers like the Ganges and the Brahmaputra. Further south lie fertile plains, arid deserts, dense tropical forests, and a vast coastline stretching along the Arabian Sea and the Bay of Bengal. Despite regional differences in cuisine, clothing, and customs, a deep sense of unity binds the people together, making India a vibrant example of harmony in diversity.",

  },
{
    id: 'Antique-CHSLEXAM',
    title: 'INDIA WHERE VARIETIES THRIVE',
    passSummary: 'CHSL OFFICIAL TEST (Accuracy 96%) (Net Speed 35 wpm)',
    passAccuracy: 96,
    passNetWpm: 35,
    defaultDurationMin: 10,
    text:
      "India is a vast and diverse country that encompasses numerous cultures, languages, and traditions. This South Asian country is home to over a billion people who coexist and contribute their unique perspectives to society. India's history is rich and complex, filled with legends, kingdoms, and revolutions that have shaped its current identity.\n" +
      "The diversity of India is evident in its religions. Hinduism, Buddhism, Islam, Christianity, Sikhism, and many other religions thrive here side by side, creating a fascinating religious tapestry. The range of religions reflects the country's history and spirit of tolerance, where ancient temples, grand mosques, peaceful monasteries, and historic churches stand within the same neighborhoods. Festivals like Diwali, Eid, Christmas, Gurpurab, and Holi are celebrated with shared enthusiasm across communities.\n" +
      "Beyond faith, linguistic variety defines the nation. Hundreds of languages and thousands of dialects are spoken across its twenty-eight states and eight union territories. From Hindi and Bengali in the north and east to Tamil, Telugu, Kannada, and Malayalam in the south, each language carries centuries of literature, poetry, and folklore.\n" +
      "Geography adds another layer to this remarkable mosaic. The snow-capped peaks of the Himalayas guard the northern border, giving rise to mighty rivers like the Ganges and the Brahmaputra. Further south lie fertile plains, arid deserts, dense tropical forests, and a vast coastline stretching along the Arabian Sea and the Bay of Bengal. Despite regional differences in cuisine, clothing, and customs, a deep sense of unity binds the people together, making India a vibrant example of harmony in diversity.",
  },
{
    id: 'classic-custom',
    title: 'Custom Text',
    passSummary: 'Practice with your own custom text (Accuracy 94%) (Net Speed 30 wpm)',
    passAccuracy: 94,
    passNetWpm: 30,
    defaultDurationMin: 3,
    isCustom: true,
    text:
      'Paste or type your own practice paragraph here.\n' +
      'You can test yourself on essays, study notes, or formal documents while keeping full classic TypingMaster timing and accuracy grading.',
  },
];
