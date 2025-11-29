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

  // Get Spanish and English language IDs for sample lessons
  const [spanish] = await db.select().from(languages).where(eq(languages.code, "es"));
  const [english] = await db.select().from(languages).where(eq(languages.code, "en"));
  
  if (english) {
    // Seed lessons for English with short stories
    const englishLessons = [
      {
        languageId: english.id,
        title: "The Kind Stranger - A Short Story",
        description: "قصة قصيرة: الغريب اللطيف - تعلم المفردات والقواعد من خلال القصة",
        level: "A1",
        orderIndex: 1,
        estimatedMinutes: 20,
        pointsReward: 30,
        isPublished: true,
      },
      {
        languageId: english.id,
        title: "A Day at the Park",
        description: "قصة قصيرة: يوم في الحديقة - مفردات الطبيعة والأنشطة اليومية",
        level: "A1",
        orderIndex: 2,
        estimatedMinutes: 15,
        pointsReward: 25,
        isPublished: true,
      },
      {
        languageId: english.id,
        title: "The Lost Key",
        description: "قصة قصيرة: المفتاح المفقود - تعلم كيفية وصف المواقف والأحداث",
        level: "A2",
        orderIndex: 3,
        estimatedMinutes: 25,
        pointsReward: 35,
        isPublished: true,
      },
      {
        languageId: english.id,
        title: "Making New Friends",
        description: "قصة قصيرة: تكوين صداقات جديدة - محادثات اجتماعية وتعبيرات شائعة",
        level: "A2",
        orderIndex: 4,
        estimatedMinutes: 20,
        pointsReward: 30,
        isPublished: true,
      },
      {
        languageId: english.id,
        title: "The Coffee Shop Mystery",
        description: "قصة قصيرة: لغز المقهى - قصة تشويقية بسيطة لتطوير مهارات القراءة",
        level: "B1",
        orderIndex: 5,
        estimatedMinutes: 30,
        pointsReward: 40,
        isPublished: true,
      },
    ];

    const insertedEnglishLessons = await db.insert(lessons).values(englishLessons).returning();
    console.log(`✓ Created ${insertedEnglishLessons.length} English lessons`);

    // Add content for "The Kind Stranger" story
    if (insertedEnglishLessons[0]) {
      const storyContent = [
        {
          lessonId: insertedEnglishLessons[0].id,
          contentType: "text",
          orderIndex: 1,
          title: "The Story - القصة",
          content: `One sunny morning, Sarah walked to the market. She wanted to buy fresh vegetables.
الترجمة: في صباح مشمس، مشت سارة إلى السوق. أرادت شراء خضروات طازجة.

At the market, Sarah saw an old man. He looked confused.
الترجمة: في السوق، رأت سارة رجلاً عجوزاً. بدا مرتبكاً.

"Can I help you?" Sarah asked kindly.
الترجمة: "هل يمكنني مساعدتك؟" سألت سارة بلطف.

"I lost my wallet," the old man said sadly.
الترجمة: "لقد فقدت محفظتي،" قال الرجل العجوز بحزن.

Sarah helped him search. They found the wallet under a vegetable stand.
الترجمة: ساعدته سارة في البحث. وجدوا المحفظة تحت كشك الخضروات.

"Thank you so much!" the old man smiled happily.
الترجمة: "شكراً جزيلاً!" ابتسم الرجل العجوز بسعادة.`,
        },
        {
          lessonId: insertedEnglishLessons[0].id,
          contentType: "text",
          orderIndex: 2,
          title: "Key Vocabulary - المفردات الأساسية",
          content: `sunny - مشمس
morning - صباح
market - سوق
fresh - طازج
vegetables - خضروات
old - عجوز/قديم
confused - مرتبك
help - مساعدة
kindly - بلطف
lost - فقد/ضائع
wallet - محفظة
sadly - بحزن
search - يبحث
found - وجد
under - تحت
stand - كشك/موقف
thank you - شكراً
smiled - ابتسم
happily - بسعادة`,
        },
        {
          lessonId: insertedEnglishLessons[0].id,
          contentType: "text",
          orderIndex: 3,
          title: "Grammar Focus - التركيز النحوي",
          content: `Past Simple Tense - الماضي البسيط:
- walked (مشت)
- wanted (أرادت)
- saw (رأت)
- looked (بدا)
- asked (سألت)
- said (قال)
- helped (ساعد)
- found (وجد)

Modal Verb "Can" - فعل الاستطاعة:
- Can I help you? (هل يمكنني مساعدتك؟)

Adjectives - الصفات:
- sunny (مشمس)
- fresh (طازج)
- old (عجوز)
- confused (مرتبك)
- sad (حزين)
- happy (سعيد)`,
        },
      ];

      await db.insert(lessonContent).values(storyContent);

      // Add exercises for the story
      const storyExercises = [
        {
          lessonId: insertedEnglishLessons[0].id,
          type: "multiple_choice",
          question: "Where did Sarah go? - إلى أين ذهبت سارة؟",
          options: ["To the market - إلى السوق", "To school - إلى المدرسة", "To home - إلى المنزل", "To work - إلى العمل"],
          correctAnswer: "To the market - إلى السوق",
          explanation: "Sarah walked to the market to buy fresh vegetables. - مشت سارة إلى السوق لشراء خضروات طازجة.",
          points: 10,
          orderIndex: 1,
        },
        {
          lessonId: insertedEnglishLessons[0].id,
          type: "multiple_choice",
          question: "What did the old man lose? - ماذا فقد الرجل العجوز؟",
          options: ["His wallet - محفظته", "His keys - مفاتيحه", "His phone - هاتفه", "His bag - حقيبته"],
          correctAnswer: "His wallet - محفظته",
          explanation: "The old man lost his wallet. - فقد الرجل العجوز محفظته.",
          points: 10,
          orderIndex: 2,
        },
        {
          lessonId: insertedEnglishLessons[0].id,
          type: "multiple_choice",
          question: "How did Sarah help? - كيف ساعدت سارة؟",
          options: ["She helped him search - ساعدته في البحث", "She gave him money - أعطته مالاً", "She called police - اتصلت بالشرطة", "She did nothing - لم تفعل شيئاً"],
          correctAnswer: "She helped him search - ساعدته في البحث",
          explanation: "Sarah helped the old man search for his wallet. - ساعدت سارة الرجل العجوز في البحث عن محفظته.",
          points: 10,
          orderIndex: 3,
        },
      ];

      await db.insert(exercises).values(storyExercises);
      console.log(`✓ Added content and exercises for "The Kind Stranger" story`);
    }
  }
  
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
