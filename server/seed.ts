import { db } from "./db";
import { languages, lessons, lessonContent, exercises, achievements } from "@shared/schema";
import { eq } from "drizzle-orm";

async function seed() {
  console.log("Seeding database...");

  // Seed languages
  const seedLanguages = [
    { name: "English", nativeName: "English", code: "en", flagEmoji: "EN", isActive: true },
    { name: "Spanish", nativeName: "Espanol", code: "es", flagEmoji: "ES", isActive: true },
    { name: "French", nativeName: "Francais", code: "fr", flagEmoji: "FR", isActive: true },
    { name: "German", nativeName: "Deutsch", code: "de", flagEmoji: "DE", isActive: true },
    { name: "Japanese", nativeName: "Japanese", code: "ja", flagEmoji: "JP", isActive: true },
    { name: "Arabic", nativeName: "Arabic", code: "ar", flagEmoji: "AR", isActive: true },
  ];

  const insertedLanguages = await db.insert(languages).values(seedLanguages).onConflictDoNothing().returning();
  console.log(`Inserted ${insertedLanguages.length} languages`);

  // Get Spanish language ID for sample lessons
  const [spanish] = await db.select().from(languages).where(eq(languages.code, "es"));
  
  if (spanish) {
    // Seed lessons for Spanish
    const spanishLessons = [
      {
        languageId: spanish.id,
        title: "Basic Greetings",
        description: "Learn essential Spanish greetings and introductions",
        level: "A1",
        orderIndex: 1,
        estimatedMinutes: 15,
        pointsReward: 20,
        isPublished: true,
      },
      {
        languageId: spanish.id,
        title: "Numbers 1-20",
        description: "Master counting in Spanish from 1 to 20",
        level: "A1",
        orderIndex: 2,
        estimatedMinutes: 20,
        pointsReward: 25,
        isPublished: true,
      },
      {
        languageId: spanish.id,
        title: "Everyday Vocabulary",
        description: "Common words and phrases for daily life",
        level: "A1",
        orderIndex: 3,
        estimatedMinutes: 25,
        pointsReward: 30,
        isPublished: true,
      },
      {
        languageId: spanish.id,
        title: "Present Tense Verbs",
        description: "Introduction to regular verb conjugation",
        level: "A2",
        orderIndex: 4,
        estimatedMinutes: 30,
        pointsReward: 40,
        isPublished: true,
      },
      {
        languageId: spanish.id,
        title: "Restaurant Conversations",
        description: "Order food and interact at restaurants",
        level: "A2",
        orderIndex: 5,
        estimatedMinutes: 25,
        pointsReward: 35,
        isPublished: true,
      },
    ];

    const insertedLessons = await db.insert(lessons).values(spanishLessons).onConflictDoNothing().returning();
    console.log(`Inserted ${insertedLessons.length} lessons`);

    // Add content to first lesson
    if (insertedLessons.length > 0) {
      const firstLesson = insertedLessons[0];
      
      const lessonContentData = [
        {
          lessonId: firstLesson.id,
          contentType: "text",
          title: "Introduction",
          content: "Welcome to your first Spanish lesson! In this lesson, you will learn the most common greetings used in Spanish-speaking countries.\n\nSpanish is spoken by over 500 million people worldwide, making it one of the most widely spoken languages. Learning basic greetings is the perfect first step in your language journey!",
          orderIndex: 0,
        },
        {
          lessonId: firstLesson.id,
          contentType: "vocabulary",
          title: "Key Phrases",
          content: "Hola - Hello\nBuenos dias - Good morning\nBuenas tardes - Good afternoon\nBuenas noches - Good evening/night\nAdios - Goodbye\nHasta luego - See you later\nComo estas? - How are you?\nMuy bien, gracias - Very well, thank you",
          orderIndex: 1,
        },
        {
          lessonId: firstLesson.id,
          contentType: "grammar",
          title: "Usage Tips",
          content: "When meeting someone for the first time, use 'Mucho gusto' (Nice to meet you).\n\nThe greeting you use depends on the time of day:\n- Buenos dias: Until around 12 PM\n- Buenas tardes: From 12 PM to sunset\n- Buenas noches: After sunset",
          orderIndex: 2,
        },
      ];

      await db.insert(lessonContent).values(lessonContentData).onConflictDoNothing();

      // Add exercises to first lesson
      const exerciseData = [
        {
          lessonId: firstLesson.id,
          type: "multiple_choice",
          question: "How do you say 'Hello' in Spanish?",
          options: JSON.stringify(["Adios", "Hola", "Gracias", "Por favor"]),
          correctAnswer: "Hola",
          explanation: "'Hola' is the most common way to say hello in Spanish.",
          points: 5,
          orderIndex: 0,
        },
        {
          lessonId: firstLesson.id,
          type: "multiple_choice",
          question: "Which greeting would you use in the morning?",
          options: JSON.stringify(["Buenas noches", "Buenas tardes", "Buenos dias", "Hasta luego"]),
          correctAnswer: "Buenos dias",
          explanation: "'Buenos dias' is used to greet someone in the morning.",
          points: 5,
          orderIndex: 1,
        },
        {
          lessonId: firstLesson.id,
          type: "multiple_choice",
          question: "What does 'Como estas?' mean?",
          options: JSON.stringify(["Where are you?", "How are you?", "What is your name?", "Nice to meet you"]),
          correctAnswer: "How are you?",
          explanation: "'Como estas?' is an informal way to ask someone how they are doing.",
          points: 5,
          orderIndex: 2,
        },
        {
          lessonId: firstLesson.id,
          type: "multiple_choice",
          question: "How would you say 'Goodbye' in Spanish?",
          options: JSON.stringify(["Hola", "Gracias", "Adios", "Si"]),
          correctAnswer: "Adios",
          explanation: "'Adios' means goodbye in Spanish.",
          points: 5,
          orderIndex: 3,
        },
      ];

      await db.insert(exercises).values(exerciseData).onConflictDoNothing();
      console.log("Inserted lesson content and exercises");
    }
  }

  // Seed achievements
  const achievementData = [
    {
      name: "First Steps",
      description: "Complete your first lesson",
      iconName: "star",
      requirement: JSON.stringify({ type: "lessons_completed", count: 1 }),
      pointsReward: 50,
    },
    {
      name: "Dedicated Learner",
      description: "Complete 5 lessons",
      iconName: "book",
      requirement: JSON.stringify({ type: "lessons_completed", count: 5 }),
      pointsReward: 100,
    },
    {
      name: "Knowledge Seeker",
      description: "Complete 10 lessons",
      iconName: "target",
      requirement: JSON.stringify({ type: "lessons_completed", count: 10 }),
      pointsReward: 200,
    },
    {
      name: "Streak Starter",
      description: "Maintain a 3-day learning streak",
      iconName: "flame",
      requirement: JSON.stringify({ type: "streak_days", count: 3 }),
      pointsReward: 75,
    },
    {
      name: "Week Warrior",
      description: "Maintain a 7-day learning streak",
      iconName: "flame",
      requirement: JSON.stringify({ type: "streak_days", count: 7 }),
      pointsReward: 150,
    },
    {
      name: "Perfect Score",
      description: "Get 100% on any exercise set",
      iconName: "trophy",
      requirement: JSON.stringify({ type: "perfect_score", count: 1 }),
      pointsReward: 100,
    },
    {
      name: "Polyglot Beginner",
      description: "Start learning 2 languages",
      iconName: "globe",
      requirement: JSON.stringify({ type: "languages_started", count: 2 }),
      pointsReward: 75,
    },
    {
      name: "Level Up",
      description: "Reach A2 level in any language",
      iconName: "award",
      requirement: JSON.stringify({ type: "level_reached", level: "A2" }),
      pointsReward: 200,
    },
  ];

  await db.insert(achievements).values(achievementData).onConflictDoNothing();
  console.log("Inserted achievements");

  console.log("Seeding complete!");
}

seed()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Seeding failed:", error);
    process.exit(1);
  });
