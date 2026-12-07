import type { Question } from "@/types";

export const EXTRA_MATH_AND_SCIENCE_QUESTIONS: Question[] = [
  // Extra Maths (5 per class 1-8 => 40)
  {
    id: "m-c1-06", classLevel: 1, subject: "mathematics", topic: "Addition & Subtraction", difficulty: "easy", type: "mcq",
    prompt: "What is 10 - 6?", options: ["3", "4", "5", "6"], correctAnswer: "4",
    explanation: "10 take away 6 equals 4.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "m-c1-07", classLevel: 1, subject: "mathematics", topic: "Geometry & Shapes", difficulty: "easy", type: "mcq",
    prompt: "Which shape looks like a round coin or a full moon?", options: ["Square", "Triangle", "Circle", "Rectangle"], correctAnswer: "Circle",
    explanation: "A circle is completely round with no corners.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "m-c1-08", classLevel: 1, subject: "mathematics", topic: "Number Systems & Algebra", difficulty: "medium", type: "mcq",
    prompt: "Which number is the greatest among 14, 21, 9, and 18?", options: ["14", "21", "9", "18"], correctAnswer: "21",
    explanation: "21 has 2 tens, which is larger than 14, 9, and 18.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "m-c1-09", classLevel: 1, subject: "mathematics", topic: "Addition & Subtraction", difficulty: "medium", type: "mcq",
    prompt: "7 + 7 = ?", options: ["12", "13", "14", "15"], correctAnswer: "14",
    explanation: "Double 7 is 14.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "m-c1-10", classLevel: 1, subject: "mathematics", topic: "Time, Money & Measurements", difficulty: "hard", type: "true_false",
    prompt: "True or False: A week has 7 days.", options: ["True", "False"], correctAnswer: "True",
    explanation: "Monday through Sunday makes 7 days in a week.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },

  {
    id: "m-c2-06", classLevel: 2, subject: "mathematics", topic: "Addition & Subtraction", difficulty: "easy", type: "mcq",
    prompt: "What is 50 - 18?", options: ["32", "38", "42", "22"], correctAnswer: "32",
    explanation: "50 - 10 = 40, and 40 - 8 = 32.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "m-c2-07", classLevel: 2, subject: "mathematics", topic: "Multiplication & Division", difficulty: "medium", type: "mcq",
    prompt: "What is 5 × 6?", options: ["25", "30", "35", "20"], correctAnswer: "30",
    explanation: "Five sixes equal 30.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "m-c2-08", classLevel: 2, subject: "mathematics", topic: "Geometry & Shapes", difficulty: "easy", type: "mcq",
    prompt: "How many corners (vertices) does a rectangle have?", options: ["2", "3", "4", "6"], correctAnswer: "4",
    explanation: "A rectangle has 4 sides and 4 square corners.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "m-c2-09", classLevel: 2, subject: "mathematics", topic: "Number Systems & Algebra", difficulty: "medium", type: "fill_blank",
    prompt: "100 is equal to ___ tens.", correctAnswer: "10", acceptedAnswers: ["10", "ten"],
    explanation: "10 × 10 = 100.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "m-c2-10", classLevel: 2, subject: "mathematics", topic: "Time, Money & Measurements", difficulty: "hard", type: "mcq",
    prompt: "If you buy a pen for ₹15 and pay with a ₹20 note, how much change do you get?", options: ["₹3", "₹5", "₹10", "₹4"], correctAnswer: "₹5",
    explanation: "20 - 15 = ₹5.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },

  {
    id: "m-c3-06", classLevel: 3, subject: "mathematics", topic: "Addition & Subtraction", difficulty: "easy", type: "mcq",
    prompt: "What is 250 + 150?", options: ["300", "350", "400", "450"], correctAnswer: "400",
    explanation: "200 + 100 = 300, and 50 + 50 = 100, total 400.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "m-c3-07", classLevel: 3, subject: "mathematics", topic: "Multiplication & Division", difficulty: "medium", type: "mcq",
    prompt: "Any number multiplied by 0 gives ___.", options: ["1", "0", "The same number", "10"], correctAnswer: "0",
    explanation: "The zero property of multiplication says n × 0 = 0.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "m-c3-08", classLevel: 3, subject: "mathematics", topic: "Time, Money & Measurements", difficulty: "medium", type: "mcq",
    prompt: "How many centimetres are there in 1 metre?", options: ["10", "50", "100", "1000"], correctAnswer: "100",
    explanation: "1 metre = 100 centimetres.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "m-c3-09", classLevel: 3, subject: "mathematics", topic: "Geometry & Shapes", difficulty: "easy", type: "mcq",
    prompt: "How many faces does a standard dice (cube) have?", options: ["4", "6", "8", "12"], correctAnswer: "6",
    explanation: "A cube has 6 flat square faces.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "m-c3-10", classLevel: 3, subject: "mathematics", topic: "Math Word Problems", difficulty: "hard", type: "application",
    prompt: "There are 6 rows of desks with 4 desks in each row. How many desks are there in total?", options: ["10", "20", "24", "28"], correctAnswer: "24",
    explanation: "6 × 4 = 24 desks.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },

  {
    id: "m-c4-06", classLevel: 4, subject: "mathematics", topic: "Fractions & Decimals", difficulty: "easy", type: "mcq",
    prompt: "In the fraction 3/7, what is the denominator?", options: ["3", "4", "7", "10"], correctAnswer: "7",
    explanation: "The bottom number of a fraction is the denominator (7).", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "m-c4-07", classLevel: 4, subject: "mathematics", topic: "Multiplication & Division", difficulty: "medium", type: "mcq",
    prompt: "What is 25 × 4?", options: ["75", "100", "125", "90"], correctAnswer: "100",
    explanation: "4 quarters of 25 make 100.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "m-c4-08", classLevel: 4, subject: "mathematics", topic: "Time, Money & Measurements", difficulty: "medium", type: "mcq",
    prompt: "How many hours are there in 2 full days?", options: ["24", "36", "48", "60"], correctAnswer: "48",
    explanation: "1 day = 24 hours, so 2 days = 48 hours.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "m-c4-09", classLevel: 4, subject: "mathematics", topic: "Number Systems & Algebra", difficulty: "hard", type: "mcq",
    prompt: "What is the Roman numeral for 50?", options: ["X", "L", "C", "D"], correctAnswer: "L",
    explanation: "In Roman numerals, I=1, V=5, X=10, L=50, C=100.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "m-c4-10", classLevel: 4, subject: "mathematics", topic: "Geometry & Shapes", difficulty: "medium", type: "mcq",
    prompt: "A line segment joining the centre of a circle to any point on it is called the ___.", options: ["Diameter", "Radius", "Chord", "Perimeter"], correctAnswer: "Radius",
    explanation: "The radius is the distance from the circle's centre to its edge.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },

  {
    id: "m-c5-06", classLevel: 5, subject: "mathematics", topic: "Multiplication & Division", difficulty: "easy", type: "mcq",
    prompt: "What is the LCM (Lowest Common Multiple) of 4 and 6?", options: ["6", "12", "18", "24"], correctAnswer: "12",
    explanation: "Multiples of 4: 4, 8, 12... Multiples of 6: 6, 12... Lowest common is 12.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "m-c5-07", classLevel: 5, subject: "mathematics", topic: "Fractions & Decimals", difficulty: "medium", type: "mcq",
    prompt: "What is 1/4 + 1/4?", options: ["1/8", "2/8", "1/2", "3/4"], correctAnswer: "1/2",
    explanation: "1/4 + 1/4 = 2/4, which simplifies to 1/2.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "m-c5-08", classLevel: 5, subject: "mathematics", topic: "Time, Money & Measurements", difficulty: "medium", type: "mcq",
    prompt: "Convert 2.5 kilometres into metres.", options: ["250 m", "2050 m", "2500 m", "25000 m"], correctAnswer: "2500 m",
    explanation: "1 km = 1000 m, so 2.5 × 1000 = 2500 m.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "m-c5-09", classLevel: 5, subject: "mathematics", topic: "Math Word Problems", difficulty: "hard", type: "application",
    prompt: "What is the average of 10, 20, and 30?", options: ["15", "20", "25", "30"], correctAnswer: "20",
    explanation: "Average = (10 + 20 + 30) ÷ 3 = 60 ÷ 3 = 20.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "m-c5-10", classLevel: 5, subject: "mathematics", topic: "Percentages", difficulty: "hard", type: "mcq",
    prompt: "Write 3/4 as a percentage.", options: ["25%", "50%", "75%", "80%"], correctAnswer: "75%",
    explanation: "(3/4) × 100 = 75%.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },

  {
    id: "m-c6-06", classLevel: 6, subject: "mathematics", topic: "Number Systems & Algebra", difficulty: "easy", type: "mcq",
    prompt: "Which is the smallest prime number?", options: ["0", "1", "2", "3"], correctAnswer: "2",
    explanation: "2 is the smallest prime number and the only even prime.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "m-c6-07", classLevel: 6, subject: "mathematics", topic: "Geometry & Shapes", difficulty: "medium", type: "mcq",
    prompt: "An angle measuring 125° is classified as ___.", options: ["Acute", "Right", "Obtuse", "Straight"], correctAnswer: "Obtuse",
    explanation: "Angles between 90° and 180° are obtuse angles.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "m-c6-08", classLevel: 6, subject: "mathematics", topic: "Fractions & Decimals", difficulty: "medium", type: "mcq",
    prompt: "What is 1.2 × 0.5?", options: ["0.06", "0.6", "6.0", "1.7"], correctAnswer: "0.6",
    explanation: "Half of 1.2 is 0.6.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "m-c6-09", classLevel: 6, subject: "mathematics", topic: "Percentages", difficulty: "hard", type: "mcq",
    prompt: "If 20% of a number is 14, what is the number?", options: ["50", "60", "70", "80"], correctAnswer: "70",
    explanation: "20% is 1/5, so the whole number is 14 × 5 = 70.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "m-c6-10", classLevel: 6, subject: "mathematics", topic: "Math Word Problems", difficulty: "medium", type: "true_false",
    prompt: "True or False: Every square is also a rectangle.", options: ["True", "False"], correctAnswer: "True",
    explanation: "A square has 4 right angles and opposite sides equal, satisfying the definition of a rectangle.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },

  {
    id: "m-c7-06", classLevel: 7, subject: "mathematics", topic: "Number Systems & Algebra", difficulty: "easy", type: "mcq",
    prompt: "What is 3³ (3 cubed)?", options: ["9", "18", "27", "81"], correctAnswer: "27",
    explanation: "3 × 3 × 3 = 27.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "m-c7-07", classLevel: 7, subject: "mathematics", topic: "Percentages", difficulty: "medium", type: "mcq",
    prompt: "Simple Interest on ₹1,000 at 10% per year for 2 years is ___.", options: ["₹100", "₹150", "₹200", "₹250"], correctAnswer: "₹200",
    explanation: "SI = (P × R × T)/100 = (1000 × 10 × 2)/100 = ₹200.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "m-c7-08", classLevel: 7, subject: "mathematics", topic: "Geometry & Shapes", difficulty: "medium", type: "mcq",
    prompt: "What is the area of a triangle with base 10 cm and height 6 cm?", options: ["16 sq cm", "30 sq cm", "60 sq cm", "20 sq cm"], correctAnswer: "30 sq cm",
    explanation: "Area of triangle = 1/2 × base × height = 1/2 × 10 × 6 = 30 sq cm.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "m-c7-09", classLevel: 7, subject: "mathematics", topic: "Math Word Problems", difficulty: "hard", type: "mcq",
    prompt: "What is the mean (average) of the first five prime numbers (2, 3, 5, 7, 11)?", options: ["5", "5.6", "6", "6.2"], correctAnswer: "5.6",
    explanation: "Sum = 2 + 3 + 5 + 7 + 11 = 28. Mean = 28 ÷ 5 = 5.6.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "m-c7-10", classLevel: 7, subject: "mathematics", topic: "Fractions & Decimals", difficulty: "medium", type: "mcq",
    prompt: "What is the reciprocal of 4/9?", options: ["4/9", "-4/9", "9/4", "5/9"], correctAnswer: "9/4",
    explanation: "The reciprocal swaps numerator and denominator: 9/4.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },

  {
    id: "m-c8-06", classLevel: 8, subject: "mathematics", topic: "Number Systems & Algebra", difficulty: "easy", type: "mcq",
    prompt: "What is the value of (a + b)²?", options: ["a² + b²", "a² + 2ab + b²", "a² - 2ab + b²", "2a + 2b"], correctAnswer: "a² + 2ab + b²",
    explanation: "Standard algebraic identity: (a + b)² = a² + 2ab + b².", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "m-c8-07", classLevel: 8, subject: "mathematics", topic: "Geometry & Shapes", difficulty: "medium", type: "mcq",
    prompt: "What is the sum of exterior angles of ANY convex polygon?", options: ["180°", "360°", "540°", "720°"], correctAnswer: "360°",
    explanation: "Walking around any convex polygon completes one full turn of 360°.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "m-c8-08", classLevel: 8, subject: "mathematics", topic: "Number Systems & Algebra", difficulty: "medium", type: "mcq",
    prompt: "What is the cube root of 512?", options: ["6", "7", "8", "9"], correctAnswer: "8",
    explanation: "8 × 8 × 8 = 512, so ∛512 = 8.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "m-c8-09", classLevel: 8, subject: "mathematics", topic: "Math Word Problems", difficulty: "hard", type: "application",
    prompt: "A die is rolled once. What is the probability of getting an even number?", options: ["1/6", "1/3", "1/2", "2/3"], correctAnswer: "1/2",
    explanation: "Even faces are 2, 4, 6 (3 out of 6 outcomes) = 3/6 = 1/2.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "m-c8-10", classLevel: 8, subject: "mathematics", topic: "Number Systems & Algebra", difficulty: "medium", type: "mcq",
    prompt: "Any non-zero number raised to the power 0 equals ___.", options: ["0", "1", "The number itself", "Undefined"], correctAnswer: "1",
    explanation: "By exponent rules, a⁰ = 1 for any non-zero number a.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },

  // Extra Science (5 per class 1-8 => 40)
  {
    id: "s-c1-06", classLevel: 1, subject: "science", topic: "Human Body", difficulty: "easy", type: "mcq",
    prompt: "Which body part helps you hear music?", options: ["Eyes", "Ears", "Nose", "Teeth"], correctAnswer: "Ears",
    explanation: "We use our ears to listen to sounds.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "s-c1-07", classLevel: 1, subject: "science", topic: "Plants & Animals", difficulty: "easy", type: "mcq",
    prompt: "Which animal gives us milk?", options: ["Cow", "Crow", "Frog", "Spider"], correctAnswer: "Cow",
    explanation: "Cows, buffaloes, and goats give us milk.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "s-c1-08", classLevel: 1, subject: "science", topic: "Living & Non-Living", difficulty: "medium", type: "mcq",
    prompt: "Which of these is a non-living thing?", options: ["Mango tree", "Butterfly", "Pencil", "Sparrow"], correctAnswer: "Pencil",
    explanation: "A pencil cannot breathe, eat, or grow on its own.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "s-c1-09", classLevel: 1, subject: "science", topic: "Environment & Water", difficulty: "easy", type: "mcq",
    prompt: "What should we drink every day to stay hydrated and healthy?", options: ["Clean water", "Soap", "Ink", "Sand"], correctAnswer: "Clean water",
    explanation: "Clean drinking water keeps our body healthy.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "s-c1-10", classLevel: 1, subject: "science", topic: "Space & Planets", difficulty: "medium", type: "true_false",
    prompt: "True or False: We can see stars shining in the night sky.", options: ["True", "False"], correctAnswer: "True",
    explanation: "Stars twinkle in the dark night sky.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },

  {
    id: "s-c2-06", classLevel: 2, subject: "science", topic: "Human Body", difficulty: "easy", type: "mcq",
    prompt: "Which organ helps us smell flowers?", options: ["Tongue", "Skin", "Nose", "Ears"], correctAnswer: "Nose",
    explanation: "Our nose detects scents and helps us breathe.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "s-c2-07", classLevel: 2, subject: "science", topic: "Plants & Animals", difficulty: "medium", type: "mcq",
    prompt: "Which bird cannot fly but can run very fast?", options: ["Pigeon", "Ostrich", "Eagle", "Parrot"], correctAnswer: "Ostrich",
    explanation: "The ostrich is the world's largest flightless bird and fastest runner on two legs.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "s-c2-08", classLevel: 2, subject: "science", topic: "Space & Planets", difficulty: "medium", type: "mcq",
    prompt: "Which planet do we live on?", options: ["Mars", "Earth", "Jupiter", "Venus"], correctAnswer: "Earth",
    explanation: "Earth is our home planet.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "s-c2-09", classLevel: 2, subject: "science", topic: "Matter & Materials", difficulty: "medium", type: "mcq",
    prompt: "Which material is transparent so we can see through window panes?", options: ["Wood", "Glass", "Brick", "Iron"], correctAnswer: "Glass",
    explanation: "Clear glass lets light pass right through.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "s-c2-10", classLevel: 2, subject: "science", topic: "Environment & Water", difficulty: "hard", type: "mcq",
    prompt: "What falls from dark rain clouds to fill rivers and lakes?", options: ["Dust", "Rain", "Smoke", "Sand"], correctAnswer: "Rain",
    explanation: "Rain brings fresh water from clouds back to Earth.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },

  {
    id: "s-c3-06", classLevel: 3, subject: "science", topic: "Plants & Animals", difficulty: "easy", type: "mcq",
    prompt: "What do we call animals that eat both plants and meat?", options: ["Herbivores", "Carnivores", "Omnivores", "Decomposers"], correctAnswer: "Omnivores",
    explanation: "Omnivores (like bears and crows) eat both plants and animals.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "s-c3-07", classLevel: 3, subject: "science", topic: "Human Body", difficulty: "medium", type: "mcq",
    prompt: "Which organs inside your chest fill with air when you breathe in?", options: ["Kidneys", "Lungs", "Stomach", "Liver"], correctAnswer: "Lungs",
    explanation: "Our pair of lungs takes in oxygen when we inhale.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "s-c3-08", classLevel: 3, subject: "science", topic: "Space & Planets", difficulty: "medium", type: "mcq",
    prompt: "Which planet is called the Red Planet?", options: ["Venus", "Mars", "Jupiter", "Neptune"], correctAnswer: "Mars",
    explanation: "Iron oxide dust gives Mars its reddish appearance.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "s-c3-09", classLevel: 3, subject: "science", topic: "Environment & Water", difficulty: "medium", type: "mcq",
    prompt: "The process of liquid water turning into water vapour on heating is called ___.", options: ["Freezing", "Evaporation", "Melting", "Condensation"], correctAnswer: "Evaporation",
    explanation: "Heat turns liquid water into invisible water vapour via evaporation.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "s-c3-10", classLevel: 3, subject: "science", topic: "Force, Motion & Energy", difficulty: "hard", type: "mcq",
    prompt: "A push or a pull on an object is called a ___.", options: ["Sound", "Force", "Shadow", "Heat"], correctAnswer: "Force",
    explanation: "In science, a push or pull is defined as a force.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },

  {
    id: "s-c4-06", classLevel: 4, subject: "science", topic: "Human Body", difficulty: "easy", type: "mcq",
    prompt: "Which mineral in milk makes our bones and teeth strong?", options: ["Iron", "Calcium", "Iodine", "Sodium"], correctAnswer: "Calcium",
    explanation: "Calcium builds strong bones and teeth.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "s-c4-07", classLevel: 4, subject: "science", topic: "Plants & Animals", difficulty: "medium", type: "mcq",
    prompt: "What green pigment in leaves traps sunlight for photosynthesis?",
    options: ["Haemoglobin", "Chlorophyll", "Melanin", "Starch"], correctAnswer: "Chlorophyll",
    explanation: "Chlorophyll gives leaves their green colour and absorbs sunlight.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "s-c4-08", classLevel: 4, subject: "science", topic: "Space & Planets", difficulty: "medium", type: "mcq",
    prompt: "Which is the largest planet in our solar system?", options: ["Saturn", "Uranus", "Jupiter", "Neptune"], correctAnswer: "Jupiter",
    explanation: "Jupiter is the biggest planet in our solar system.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "s-c4-09", classLevel: 4, subject: "science", topic: "Matter & Materials", difficulty: "medium", type: "true_false",
    prompt: "True or False: Solids have a fixed shape and fixed volume.", options: ["True", "False"], correctAnswer: "True",
    explanation: "Particles in solids are tightly packed, giving them a definite shape and volume.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "s-c4-10", classLevel: 4, subject: "science", topic: "Plants & Animals", difficulty: "hard", type: "mcq",
    prompt: "Which mammal can fly like a bird?", options: ["Penguin", "Bat", "Ostrich", "Dolphin"], correctAnswer: "Bat",
    explanation: "Bats are the only mammals capable of true sustained flight.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },

  {
    id: "s-c5-06", classLevel: 5, subject: "science", topic: "Environment & Water", difficulty: "easy", type: "mcq",
    prompt: "Which layer in Earth's upper atmosphere protects us from harmful UV rays?", options: ["Carbon layer", "Ozone layer", "Nitrogen layer", "Dust layer"], correctAnswer: "Ozone layer",
    explanation: "The ozone layer absorbs most of the Sun's harmful ultraviolet radiation.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "s-c5-07", classLevel: 5, subject: "science", topic: "Force, Motion & Energy", difficulty: "medium", type: "mcq",
    prompt: "Which force slows down a rolling ball on the floor until it stops?", options: ["Friction", "Magnetism", "Electricity", "Buoyancy"], correctAnswer: "Friction",
    explanation: "Friction acts between surfaces in contact and opposes motion.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "s-c5-08", classLevel: 5, subject: "science", topic: "Human Body", difficulty: "medium", type: "mcq",
    prompt: "Which part of the human nervous system controls thinking, memory, and movement?", options: ["Heart", "Brain", "Lungs", "Skin"], correctAnswer: "Brain",
    explanation: "The brain is the control centre of the nervous system.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "s-c5-09", classLevel: 5, subject: "science", topic: "Space & Planets", difficulty: "medium", type: "mcq",
    prompt: "How long does Earth take to complete one full revolution around the Sun?", options: ["24 hours", "30 days", "About 365 days", "7 days"], correctAnswer: "About 365 days",
    explanation: "One revolution around the Sun takes about 365.25 days (one year).", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "s-c5-10", classLevel: 5, subject: "science", topic: "Plants & Animals", difficulty: "hard", type: "mcq",
    prompt: "Seeds of coconut trees mainly travel to new islands by ___.", options: ["Wind", "Water", "Explosion", "Birds only"], correctAnswer: "Water",
    explanation: "Coconuts have fibrous husks that float and disperse via ocean water.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },

  {
    id: "s-c6-06", classLevel: 6, subject: "science", topic: "Human Body", difficulty: "easy", type: "mcq",
    prompt: "Which joint allows your shoulder to rotate freely in all directions?", options: ["Hinge joint", "Pivot joint", "Ball and socket joint", "Fixed joint"], correctAnswer: "Ball and socket joint",
    explanation: "The shoulder and hip have ball-and-socket joints for wide circular motion.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "s-c6-07", classLevel: 6, subject: "science", topic: "Environment & Water", difficulty: "medium", type: "mcq",
    prompt: "Which gas makes up about 78% of Earth's air?", options: ["Oxygen", "Nitrogen", "Carbon dioxide", "Argon"], correctAnswer: "Nitrogen",
    explanation: "Air is ~78% nitrogen, ~21% oxygen, and ~1% other gases.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "s-c6-08", classLevel: 6, subject: "science", topic: "Light, Sound & Electricity", difficulty: "medium", type: "mcq",
    prompt: "What happens in an electric circuit when the switch is turned OFF?", options: ["Circuit becomes closed", "Circuit becomes open and current stops", "Voltage doubles", "Bulb shines brighter"], correctAnswer: "Circuit becomes open and current stops",
    explanation: "An open switch breaks the path so electric current cannot flow.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "s-c6-09", classLevel: 6, subject: "science", topic: "Plants & Animals", difficulty: "medium", type: "mcq",
    prompt: "In a flower, which part develops into a fruit after fertilisation?", options: ["Petal", "Sepal", "Ovary", "Anther"], correctAnswer: "Ovary",
    explanation: "After fertilisation, the ovules form seeds and the ovary ripens into a fruit.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "s-c6-10", classLevel: 6, subject: "science", topic: "Force, Motion & Energy", difficulty: "hard", type: "mcq",
    prompt: "Motion of a swing moving back and forth repeatedly is called ___ motion.", options: ["Rectilinear", "Circular", "Periodic", "Random"], correctAnswer: "Periodic",
    explanation: "Motion that repeats itself at regular intervals is periodic motion.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },

  {
    id: "s-c7-06", classLevel: 7, subject: "science", topic: "Human Body", difficulty: "easy", type: "mcq",
    prompt: "Which blood cells help fight infections in our body?", options: ["Red blood cells", "White blood cells", "Platelets", "Plasma"], correctAnswer: "White blood cells",
    explanation: "White blood cells (WBCs) defend the body against germs and disease.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "s-c7-07", classLevel: 7, subject: "science", topic: "Force, Motion & Energy", difficulty: "medium", type: "mcq",
    prompt: "Heat travels from the Sun to Earth through space mainly by ___.", options: ["Conduction", "Convection", "Radiation", "Evaporation"], correctAnswer: "Radiation",
    explanation: "Thermal radiation does not require a medium and travels through vacuum.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "s-c7-08", classLevel: 7, subject: "science", topic: "Light, Sound & Electricity", difficulty: "medium", type: "mcq",
    prompt: "Which mirror is used as a rear-view mirror in vehicles to see a wider area?", options: ["Plane mirror", "Concave mirror", "Convex mirror", "Silver block"], correctAnswer: "Convex mirror",
    explanation: "Convex mirrors form upright, diminished images over a wide field of view.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "s-c7-09", classLevel: 7, subject: "science", topic: "Plants & Animals", difficulty: "hard", type: "mcq",
    prompt: "Which vascular tissue in plants transports water from roots to leaves?", options: ["Phloem", "Xylem", "Stomata", "Cortex"], correctAnswer: "Xylem",
    explanation: "Xylem carries water and minerals upward; phloem transports food.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "s-c7-10", classLevel: 7, subject: "science", topic: "Matter & Materials", difficulty: "medium", type: "mcq",
    prompt: "What is the normal average temperature of a healthy human body in Celsius?", options: ["35°C", "37°C", "39°C", "42°C"], correctAnswer: "37°C",
    explanation: "Normal human body temperature is approximately 37°C (98.6°F).", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },

  {
    id: "s-c8-06", classLevel: 8, subject: "science", topic: "Matter & Materials", difficulty: "easy", type: "mcq",
    prompt: "What is the chemical symbol for Gold?", options: ["Go", "Gd", "Au", "Ag"], correctAnswer: "Au",
    explanation: "Au comes from the Latin word 'aurum' meaning gold (Ag is silver).", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "s-c8-07", classLevel: 8, subject: "science", topic: "Force, Motion & Energy", difficulty: "medium", type: "mcq",
    prompt: "Pressure is equal to Force divided by ___.", options: ["Mass", "Volume", "Area", "Speed"], correctAnswer: "Area",
    explanation: "Pressure = Force / Area, measured in Pascals (N/m²).", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "s-c8-08", classLevel: 8, subject: "science", topic: "Light, Sound & Electricity", difficulty: "medium", type: "mcq",
    prompt: "Which property of a sound wave determines its loudness?", options: ["Frequency", "Amplitude", "Speed", "Wavelength"], correctAnswer: "Amplitude",
    explanation: "Larger amplitude produces louder sound; frequency determines pitch.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "s-c8-09", classLevel: 8, subject: "science", topic: "Environment & Water", difficulty: "medium", type: "mcq",
    prompt: "Which microorganism is used in baking bread and making dough rise?", options: ["Amoeba", "Yeast", "Virus", "Algae"], correctAnswer: "Yeast",
    explanation: "Yeast respires and releases carbon dioxide gas bubbles that make dough fluffy.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
  {
    id: "s-c8-10", classLevel: 8, subject: "science", topic: "Light, Sound & Electricity", difficulty: "hard", type: "mcq",
    prompt: "In reflection of light, the angle of incidence is always ___ the angle of reflection.", options: ["Greater than", "Less than", "Equal to", "Double"], correctAnswer: "Equal to",
    explanation: "The first law of reflection states ∠i = ∠r.", timeLimitSeconds: 5, source: "curated", verificationStatus: "verified",
  },
];
