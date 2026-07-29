import { PrismaClient, CefrLevel } from "@prisma/client";

const prisma = new PrismaClient();

const LANGUAGES = [
  { code: "en", name: "English", flagEmoji: "🇬🇧" },
  { code: "ko", name: "Korean", flagEmoji: "🇰🇷" },
  { code: "ja", name: "Japanese", flagEmoji: "🇯🇵" },
  { code: "zh", name: "Chinese", flagEmoji: "🇨🇳" },
  { code: "fr", name: "French", flagEmoji: "🇫🇷" },
  { code: "ky", name: "Kyrgyz", flagEmoji: "🇰🇬" },
  { code: "de", name: "German", flagEmoji: "🇩🇪" },
  { code: "es", name: "Spanish", flagEmoji: "🇪🇸" },
  { code: "tr", name: "Turkish", flagEmoji: "🇹🇷" },
  { code: "ar", name: "Arabic", flagEmoji: "🇸🇦" },
  { code: "ru", name: "Russian", flagEmoji: "🇷🇺" },
];

const LEVELS: { level: CefrLevel; title: string; order: number }[] = [
  { level: "A1", title: "Beginner", order: 1 },
  { level: "A2", title: "Elementary", order: 2 },
  { level: "B1", title: "Intermediate", order: 3 },
  { level: "B2", title: "Upper Intermediate", order: 4 },
  { level: "C1", title: "Advanced", order: 5 },
  { level: "C2", title: "Mastery", order: 6 },
];

async function main() {
  console.log("Seeding languages + course shells for all 11 languages...");
  for (const lang of LANGUAGES) {
    const language = await prisma.language.upsert({
      where: { code: lang.code },
      update: {},
      create: lang,
    });

    for (const lvl of LEVELS) {
      await prisma.course.upsert({
        where: { languageId_level: { languageId: language.id, level: lvl.level } },
        update: {},
        create: {
          languageId: language.id,
          level: lvl.level,
          title: `${lang.name} ${lvl.level} — ${lvl.title}`,
          description: `${lvl.title} level ${lang.name} course covering grammar, vocabulary, listening, reading, writing, and speaking.`,
          order: lvl.order,
        },
      });
    }
  }

  console.log("Seeding real A1 content for English and Korean...");
  await seedEnglishA1();
  await seedKoreanA1();

  console.log("Seed complete.");
}

async function seedEnglishA1() {
  const language = await prisma.language.findUniqueOrThrow({ where: { code: "en" } });
  const course = await prisma.course.findUniqueOrThrow({
    where: { languageId_level: { languageId: language.id, level: "A1" } },
  });

  const words = [
    { term: "hello", translation: "a greeting used when meeting someone", ipa: "/həˈloʊ/", exampleSentence: "Hello, how are you?", exampleTranslation: "A friendly greeting.", synonyms: ["hi", "hey"], antonyms: ["goodbye"], tags: ["greetings"] },
    { term: "goodbye", translation: "a farewell", ipa: "/ˌɡʊdˈbaɪ/", exampleSentence: "Goodbye, see you tomorrow!", exampleTranslation: "A farewell expression.", synonyms: ["bye"], antonyms: ["hello"], tags: ["greetings"] },
    { term: "please", translation: "used to make a polite request", ipa: "/pliːz/", exampleSentence: "Can you help me, please?", exampleTranslation: "Polite request marker.", synonyms: [], antonyms: [], tags: ["politeness"] },
    { term: "thank you", translation: "an expression of gratitude", ipa: "/ˈθæŋk juː/", exampleSentence: "Thank you for your help.", exampleTranslation: "Expression of gratitude.", synonyms: ["thanks"], antonyms: [], tags: ["politeness"] },
    { term: "water", translation: "a clear liquid essential for life", ipa: "/ˈwɔːtər/", exampleSentence: "I would like a glass of water.", exampleTranslation: "The liquid H2O.", synonyms: [], antonyms: [], tags: ["food", "nouns"] },
  ];
  for (const w of words) {
    await prisma.word.upsert({
      where: { id: `en-${w.term}` },
      update: {},
      create: { id: `en-${w.term}`, languageId: language.id, ...w },
    });
  }

  const lesson = await prisma.lesson.create({
    data: {
      courseId: course.id,
      title: "Greetings & Introductions",
      order: 1,
      type: "vocabulary",
      content: {
        explanation:
          "In this lesson you'll learn how to greet people and introduce yourself in English, one of the first things you need in any new language.",
        examples: [
          { text: "Hello! My name is Anna.", note: "Standard greeting + self-introduction" },
          { text: "Nice to meet you.", note: "Said after being introduced" },
        ],
      },
      exercises: {
        create: [
          {
            type: "multiple_choice",
            prompt: "Which word means 'a farewell'?",
            order: 1,
            data: { options: ["hello", "goodbye", "please", "water"], correctAnswer: "goodbye" },
          },
          {
            type: "fill_blank",
            prompt: "Can you help me, ____?",
            order: 2,
            data: { correctAnswer: "please" },
          },
        ],
      },
    },
  });

  console.log(`English A1: seeded ${words.length} words and lesson "${lesson.title}"`);
}

async function seedKoreanA1() {
  const language = await prisma.language.findUniqueOrThrow({ where: { code: "ko" } });
  const course = await prisma.course.findUniqueOrThrow({
    where: { languageId_level: { languageId: language.id, level: "A1" } },
  });

  const words = [
    { term: "안녕하세요", translation: "hello (polite)", ipa: "annyeonghaseyo", exampleSentence: "안녕하세요, 만나서 반갑습니다.", exampleTranslation: "Hello, nice to meet you.", synonyms: [], antonyms: ["안녕히 가세요"], tags: ["greetings"] },
    { term: "감사합니다", translation: "thank you (polite)", ipa: "gamsahamnida", exampleSentence: "도와주셔서 감사합니다.", exampleTranslation: "Thank you for helping me.", synonyms: ["고맙습니다"], antonyms: [], tags: ["politeness"] },
    { term: "네", translation: "yes", ipa: "ne", exampleSentence: "네, 맞아요.", exampleTranslation: "Yes, that's right.", synonyms: [], antonyms: ["아니요"], tags: ["basics"] },
    { term: "아니요", translation: "no", ipa: "aniyo", exampleSentence: "아니요, 괜찮아요.", exampleTranslation: "No, it's okay.", synonyms: [], antonyms: ["네"], tags: ["basics"] },
    { term: "물", translation: "water", ipa: "mul", exampleSentence: "물 주세요.", exampleTranslation: "Water, please.", synonyms: [], antonyms: [], tags: ["food", "nouns"] },
  ];
  for (const w of words) {
    await prisma.word.upsert({
      where: { id: `ko-${w.ipa}` },
      update: {},
      create: { id: `ko-${w.ipa}`, languageId: language.id, ...w },
    });
  }

  const lesson = await prisma.lesson.create({
    data: {
      courseId: course.id,
      title: "인사말 (Greetings)",
      order: 1,
      type: "vocabulary",
      content: {
        explanation:
          "Korean has formality levels built into its grammar. This lesson covers polite (존댓말) greetings suitable for meeting new people.",
        examples: [
          { text: "안녕하세요 (annyeonghaseyo)", note: "Polite hello, used with strangers and elders" },
          { text: "감사합니다 (gamsahamnida)", note: "Polite thank you" },
        ],
      },
      exercises: {
        create: [
          {
            type: "multiple_choice",
            prompt: "Which word means 'yes'?",
            order: 1,
            data: { options: ["네", "아니요", "물", "감사합니다"], correctAnswer: "네" },
          },
          {
            type: "matching",
            prompt: "Match the Korean word to its English meaning.",
            order: 2,
            data: {
              pairs: [
                { left: "안녕하세요", right: "hello" },
                { left: "물", right: "water" },
              ],
              correctAnswer: ["hello", "water"],
            },
          },
        ],
      },
    },
  });

  console.log(`Korean A1: seeded ${words.length} words and lesson "${lesson.title}"`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
