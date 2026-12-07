import type { Question } from "@/types";

export const EXTRA_GK_AND_REASONING_QUESTIONS: Question[] = [
  // Extra GK (2 per class 1-8 => 16, making 10 per class!)
  {
    id: "gk-c1-09", classLevel: 1, subject: "general_knowledge", topic: "India & National Symbols", difficulty: "easy", type: "mcq",
    prompt: "Which tree is the national tree of India?", options: ["Neem", "Banyan", "Coconut", "Pine"], correctAnswer: "Banyan",
    explanation: "The Indian Banyan tree is India's national tree.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "gk-c1-10", classLevel: 1, subject: "general_knowledge", topic: "Geography & Landmarks", difficulty: "medium", type: "mcq",
    prompt: "Which festival is famous for splashing bright colours?", options: ["Diwali", "Holi", "Eid", "Christmas"], correctAnswer: "Holi",
    explanation: "Holi is celebrated as the Festival of Colours.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "gk-c2-09", classLevel: 2, subject: "general_knowledge", topic: "Geography & Landmarks", difficulty: "easy", type: "mcq",
    prompt: "Which direction is opposite to North?", options: ["East", "West", "South", "Up"], correctAnswer: "South",
    explanation: "North and South are opposite cardinal directions.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "gk-c2-10", classLevel: 2, subject: "general_knowledge", topic: "Sports & Games", difficulty: "medium", type: "mcq",
    prompt: "How many rings are on the Olympic flag?", options: ["3", "4", "5", "6"], correctAnswer: "5",
    explanation: "Five interlocking rings represent the five inhabited continents.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "gk-c3-09", classLevel: 3, subject: "general_knowledge", topic: "States & Capitals", difficulty: "medium", type: "mcq",
    prompt: "What is the capital of West Bengal?", options: ["Siliguri", "Kolkata", "Durgapur", "Howrah"], correctAnswer: "Kolkata",
    explanation: "Kolkata is the capital city of West Bengal.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "gk-c3-10", classLevel: 3, subject: "general_knowledge", topic: "Countries & Currencies", difficulty: "medium", type: "mcq",
    prompt: "Which country is famous for the Pyramids of Giza?", options: ["Brazil", "Egypt", "France", "Japan"], correctAnswer: "Egypt",
    explanation: "The ancient Great Pyramids stand in Giza, Egypt.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "gk-c4-09", classLevel: 4, subject: "general_knowledge", topic: "Countries & Currencies", difficulty: "medium", type: "mcq",
    prompt: "What is the capital of France?", options: ["Rome", "Madrid", "Paris", "Berlin"], correctAnswer: "Paris",
    explanation: "Paris, home of the Eiffel Tower, is the capital of France.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "gk-c4-10", classLevel: 4, subject: "general_knowledge", topic: "India & National Symbols", difficulty: "hard", type: "mcq",
    prompt: "Who was the first President of independent India?", options: ["Dr. Rajendra Prasad", "Dr. S. Radhakrishnan", "Jawaharlal Nehru", "C. Rajagopalachari"], correctAnswer: "Dr. Rajendra Prasad",
    explanation: "Dr. Rajendra Prasad served as India's first President (1950–1962).", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "gk-c5-09", classLevel: 5, subject: "general_knowledge", topic: "States & Capitals", difficulty: "medium", type: "mcq",
    prompt: "What is the capital of Kerala?", options: ["Kochi", "Kozhikode", "Thiruvananthapuram", "Thrissur"], correctAnswer: "Thiruvananthapuram",
    explanation: "Thiruvananthapuram is the capital of Kerala.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "gk-c5-10", classLevel: 5, subject: "general_knowledge", topic: "Inventions & Discoveries", difficulty: "medium", type: "mcq",
    prompt: "Who invented the first successful powered airplane?", options: ["Thomas Edison", "Wright Brothers", "Henry Ford", "Isaac Newton"], correctAnswer: "Wright Brothers",
    explanation: "Orville and Wilbur Wright achieved the first powered flight in 1903.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "gk-c6-09", classLevel: 6, subject: "general_knowledge", topic: "Countries & Currencies", difficulty: "medium", type: "mcq",
    prompt: "What is the currency of the United Kingdom?", options: ["Euro", "Dollar", "Pound Sterling", "Franc"], correctAnswer: "Pound Sterling",
    explanation: "The United Kingdom uses the Pound Sterling (£).", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "gk-c6-10", classLevel: 6, subject: "general_knowledge", topic: "Geography & Landmarks", difficulty: "hard", type: "mcq",
    prompt: "Which strait separates India from Sri Lanka?", options: ["Bering Strait", "Palk Strait", "Strait of Gibraltar", "Malacca Strait"], correctAnswer: "Palk Strait",
    explanation: "The Palk Strait lies between Tamil Nadu (India) and Sri Lanka.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "gk-c7-09", classLevel: 7, subject: "general_knowledge", topic: "India & National Symbols", difficulty: "medium", type: "mcq",
    prompt: "Which Indian city is known as the 'Silicon Valley of India'?", options: ["Hyderabad", "Pune", "Bengaluru", "Chennai"], correctAnswer: "Bengaluru",
    explanation: "Bengaluru is widely known as India's technology capital.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "gk-c7-10", classLevel: 7, subject: "general_knowledge", topic: "History & Personalities", difficulty: "hard", type: "mcq",
    prompt: "In which year did India launch its first satellite 'Aryabhata'?", options: ["1969", "1975", "1984", "1991"], correctAnswer: "1975",
    explanation: "India's first satellite Aryabhata was launched on 19 April 1975.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "gk-c8-09", classLevel: 8, subject: "general_knowledge", topic: "Countries & Currencies", difficulty: "medium", type: "mcq",
    prompt: "What is the capital of South Korea?", options: ["Busan", "Tokyo", "Seoul", "Bangkok"], correctAnswer: "Seoul",
    explanation: "Seoul is the capital and largest city of South Korea.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "gk-c8-10", classLevel: 8, subject: "general_knowledge", topic: "Geography & Landmarks", difficulty: "hard", type: "mcq",
    prompt: "Which is the largest island in the world (not counting continents)?", options: ["Madagascar", "Greenland", "Borneo", "Sri Lanka"], correctAnswer: "Greenland",
    explanation: "Greenland is the world's largest non-continental island.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },

  // Extra Reasoning (4 per class 1-8 => 32, making 10 per class!)
  {
    id: "r-c1-07", classLevel: 1, subject: "reasoning", topic: "Patterns & Sequences", difficulty: "easy", type: "reasoning",
    prompt: "What comes next? ★, ●, ★, ●, ★, ___", options: ["★", "●", "▲", "■"], correctAnswer: "●",
    explanation: "The pattern repeats star then circle.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "r-c1-08", classLevel: 1, subject: "reasoning", topic: "Number Series", difficulty: "easy", type: "reasoning",
    prompt: "What number is missing? 1, 2, 3, ___, 5", options: ["2", "4", "6", "7"], correctAnswer: "4",
    explanation: "Counting forward by 1 gives 4 between 3 and 5.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "r-c1-09", classLevel: 1, subject: "reasoning", topic: "Analogies", difficulty: "medium", type: "reasoning",
    prompt: "Hot is to Fire as Cold is to ___.", options: ["Sun", "Ice", "Tea", "Sand"], correctAnswer: "Ice",
    explanation: "Fire is hot and ice is cold.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "r-c1-10", classLevel: 1, subject: "reasoning", topic: "Odd One Out", difficulty: "medium", type: "reasoning",
    prompt: "Which does NOT belong? Dog, Cat, Rabbit, Chair", options: ["Dog", "Cat", "Rabbit", "Chair"], correctAnswer: "Chair",
    explanation: "Dog, Cat, and Rabbit are animals; Chair is furniture.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },

  {
    id: "r-c2-07", classLevel: 2, subject: "reasoning", topic: "Number Series", difficulty: "easy", type: "reasoning",
    prompt: "Complete: 10, 20, 30, 40, ___", options: ["45", "50", "55", "60"], correctAnswer: "50",
    explanation: "Add 10 each step: 40 + 10 = 50.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "r-c2-08", classLevel: 2, subject: "reasoning", topic: "Odd One Out", difficulty: "medium", type: "reasoning",
    prompt: "Find the odd one out: Bus, Train, Boat, Tomato", options: ["Bus", "Train", "Boat", "Tomato"], correctAnswer: "Tomato",
    explanation: "Bus, Train, and Boat are transport; Tomato is a vegetable/fruit.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "r-c2-09", classLevel: 2, subject: "reasoning", topic: "Analogies", difficulty: "medium", type: "reasoning",
    prompt: "Pen is to Write as Scissors is to ___.", options: ["Read", "Cut", "Paint", "Sleep"], correctAnswer: "Cut",
    explanation: "A pen is used to write; scissors are used to cut.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "r-c2-10", classLevel: 2, subject: "reasoning", topic: "Logical Puzzles", difficulty: "hard", type: "thinking_ability",
    prompt: "How many legs do 2 ducks and 1 dog have altogether?", options: ["6", "8", "10", "12"], correctAnswer: "8",
    explanation: "2 ducks × 2 legs = 4, plus 1 dog × 4 legs = 4; 4 + 4 = 8 legs.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },

  {
    id: "r-c3-07", classLevel: 3, subject: "reasoning", topic: "Number Series", difficulty: "medium", type: "reasoning",
    prompt: "Find the next number: 3, 6, 9, 12, ___", options: ["14", "15", "16", "18"], correctAnswer: "15",
    explanation: "Multiples of 3: 12 + 3 = 15.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "r-c3-08", classLevel: 3, subject: "reasoning", topic: "Analogies", difficulty: "medium", type: "reasoning",
    prompt: "Book is to Pages as Forest is to ___.", options: ["Cars", "Trees", "Clouds", "Bricks"], correctAnswer: "Trees",
    explanation: "A book is made of pages; a forest is full of trees.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "r-c3-09", classLevel: 3, subject: "reasoning", topic: "Visual & Direction Sense", difficulty: "medium", type: "reasoning",
    prompt: "Which letter looks the SAME upside down? H, F, G, R", options: ["H", "F", "G", "R"], correctAnswer: "H",
    explanation: "H has horizontal and vertical symmetry, looking identical upside down.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "r-c3-10", classLevel: 3, subject: "reasoning", topic: "Odd One Out", difficulty: "hard", type: "reasoning",
    prompt: "Find the odd one out: 10, 20, 25, 30", options: ["10", "20", "25", "30"], correctAnswer: "25",
    explanation: "10, 20, and 30 are multiples of 10; 25 is not.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },

  {
    id: "r-c4-07", classLevel: 4, subject: "reasoning", topic: "Number Series", difficulty: "medium", type: "reasoning",
    prompt: "Complete: 2, 6, 10, 14, ___", options: ["16", "18", "20", "22"], correctAnswer: "18",
    explanation: "Add 4 each time: 14 + 4 = 18.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "r-c4-08", classLevel: 4, subject: "reasoning", topic: "Analogies", difficulty: "medium", type: "reasoning",
    prompt: "5 : 25 :: 7 : ___", options: ["14", "35", "49", "56"], correctAnswer: "49",
    explanation: "5 × 5 = 25, so 7 × 7 = 49.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "r-c4-09", classLevel: 4, subject: "reasoning", topic: "Patterns & Sequences", difficulty: "medium", type: "reasoning",
    prompt: "What comes next? 1A, 2B, 3C, 4D, ___", options: ["5D", "4E", "5E", "6F"], correctAnswer: "5E",
    explanation: "Number increases by 1 and letter advances by 1: 5E.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "r-c4-10", classLevel: 4, subject: "reasoning", topic: "Odd One Out", difficulty: "hard", type: "reasoning",
    prompt: "Find the odd one out: Cricket, Football, Chess, Hockey", options: ["Cricket", "Football", "Chess", "Hockey"], correctAnswer: "Chess",
    explanation: "Cricket, Football, and Hockey are outdoor team ball/stick sports; Chess is an indoor board game.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },

  {
    id: "r-c5-07", classLevel: 5, subject: "reasoning", topic: "Number Series", difficulty: "medium", type: "reasoning",
    prompt: "Find the missing number: 80, 40, 20, 10, ___", options: ["2", "4", "5", "8"], correctAnswer: "5",
    explanation: "Each term is divided by 2: 10 ÷ 2 = 5.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "r-c5-08", classLevel: 5, subject: "reasoning", topic: "Patterns & Sequences", difficulty: "medium", type: "reasoning",
    prompt: "If DOG is coded as EPH (next letter each), how is CAT coded?", options: ["DBU", "CBU", "DAU", "EBU"], correctAnswer: "DBU",
    explanation: "C→D, A→B, T→U gives DBU.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "r-c5-09", classLevel: 5, subject: "reasoning", topic: "Odd One Out", difficulty: "medium", type: "reasoning",
    prompt: "Find the odd one out: Cube, Sphere, Triangle, Cylinder", options: ["Cube", "Sphere", "Triangle", "Cylinder"], correctAnswer: "Triangle",
    explanation: "Cube, Sphere, and Cylinder are 3D solids; Triangle is a 2D flat shape.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "r-c5-10", classLevel: 5, subject: "reasoning", topic: "Logical Puzzles", difficulty: "hard", type: "thinking_ability",
    prompt: "Meera's birthday is 3 days after Thursday. Which day is her birthday?", options: ["Saturday", "Sunday", "Monday", "Friday"], correctAnswer: "Sunday",
    explanation: "Thursday + 1 = Friday, + 2 = Saturday, + 3 = Sunday.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },

  {
    id: "r-c6-07", classLevel: 6, subject: "reasoning", topic: "Number Series", difficulty: "medium", type: "reasoning",
    prompt: "What comes next? 7, 14, 28, 56, ___", options: ["84", "96", "112", "120"], correctAnswer: "112",
    explanation: "Each term doubles: 56 × 2 = 112.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "r-c6-08", classLevel: 6, subject: "reasoning", topic: "Analogies", difficulty: "medium", type: "reasoning",
    prompt: "Scale : Length :: Balance : ___", options: ["Time", "Mass", "Light", "Sound"], correctAnswer: "Mass",
    explanation: "A scale/ruler measures length; a balance measures mass/weight.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "r-c6-09", classLevel: 6, subject: "reasoning", topic: "Visual & Direction Sense", difficulty: "medium", type: "reasoning",
    prompt: "How many triangles are formed when you draw ONE diagonal inside a square?", options: ["1", "2", "3", "4"], correctAnswer: "2",
    explanation: "One diagonal splits a square into 2 right triangles.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "r-c6-10", classLevel: 6, subject: "reasoning", topic: "Logical Puzzles", difficulty: "hard", type: "thinking_ability",
    prompt: "Which word CANNOT be formed using the letters of 'EDUCATION' (each used once)?", options: ["CAUTION", "ACTION", "NATION", "DANCE"], correctAnswer: "NATION",
    explanation: "NATION requires two N's, while EDUCATION has only one N.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },

  {
    id: "r-c7-07", classLevel: 7, subject: "reasoning", topic: "Number Series", difficulty: "medium", type: "reasoning",
    prompt: "Find the missing number: 3, 8, 15, 24, 35, ___", options: ["44", "46", "48", "50"], correctAnswer: "48",
    explanation: "Pattern is n² - 1 (or differences +5, +7, +9, +11, +13): 35 + 13 = 48.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "r-c7-08", classLevel: 7, subject: "reasoning", topic: "Patterns & Sequences", difficulty: "hard", type: "reasoning",
    prompt: "If 2 * 3 = 10 and 4 * 5 = 18, what does a * b mean, and what is 3 * 7?", options: ["20", "21", "16", "24"], correctAnswer: "20",
    explanation: "Rule is 2 × (a + b): 2 × (2 + 3) = 10, 2 × (4 + 5) = 18, so 2 × (3 + 7) = 20.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "r-c7-09", classLevel: 7, subject: "reasoning", topic: "Analogies", difficulty: "medium", type: "reasoning",
    prompt: "12 : 144 :: 15 : ___", options: ["195", "215", "225", "250"], correctAnswer: "225",
    explanation: "12² = 144, so 15² = 225.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "r-c7-10", classLevel: 7, subject: "reasoning", topic: "Odd One Out", difficulty: "medium", type: "reasoning",
    prompt: "Find the odd one out: KM, PR, UW, CF", options: ["KM", "PR", "UW", "CF"], correctAnswer: "CF",
    explanation: "K(+2)M, P(+2)R, and U(+2)W jump by 2 letters, whereas C(+3)F jumps by 3 letters.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },

  {
    id: "r-c8-07", classLevel: 8, subject: "reasoning", topic: "Number Series", difficulty: "medium", type: "reasoning",
    prompt: "What comes next? 2, 6, 12, 20, 30, ___", options: ["38", "40", "42", "44"], correctAnswer: "42",
    explanation: "Differences increase by 2 (+4, +6, +8, +10, +12): 30 + 12 = 42.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "r-c8-08", classLevel: 8, subject: "reasoning", topic: "Logical Puzzles", difficulty: "hard", type: "thinking_ability",
    prompt: "In a class of 40 students, Arjun ranks 14th from the top. What is his rank from the bottom?", options: ["26th", "27th", "25th", "28th"], correctAnswer: "27th",
    explanation: "40 - 14 + 1 = 27th from the bottom.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "r-c8-09", classLevel: 8, subject: "reasoning", topic: "Patterns & Sequences", difficulty: "hard", type: "reasoning",
    prompt: "If WATER is coded as 51234 and TEA is coded as 231, how is RATE coded?", options: ["4123", "4213", "3124", "4132"], correctAnswer: "4123",
    explanation: "Direct letter mapping: R=4, A=1, T=2, E=3 => 4123.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "r-c8-10", classLevel: 8, subject: "reasoning", topic: "Analogies", difficulty: "medium", type: "reasoning",
    prompt: "Botany : Plants :: Ornithology : ___", options: ["Insects", "Birds", "Rocks", "Stars"], correctAnswer: "Birds",
    explanation: "Botany is the study of plants; Ornithology is the study of birds.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
];
