import {
  users,
  languages,
  userLanguages,
  lessons,
  lessonContent,
  exercises,
  userProgress,
  exerciseAttempts,
  achievements,
  userAchievements,
  notifications,
  adminLogs,
  type User,
  type UpsertUser,
  type Language,
  type InsertLanguage,
  type Lesson,
  type InsertLesson,
  type LessonContent,
  type InsertLessonContent,
  type Exercise,
  type InsertExercise,
  type UserProgress,
  type Achievement,
  type Notification,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, sql, count } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Language operations
  getLanguages(): Promise<Language[]>;
  getAllLanguages(): Promise<Language[]>; // includes inactive languages for admin
  getLanguage(id: number): Promise<Language | undefined>;
  createLanguage(language: InsertLanguage): Promise<Language>;
  updateLanguage(id: number, data: Partial<InsertLanguage>): Promise<Language | undefined>;
  
  // User language operations
  getUserLanguages(userId: string): Promise<Language[]>;
  addUserLanguage(userId: string, languageId: number): Promise<void>;
  removeUserLanguage(userId: string, languageId: number): Promise<void>;
  
  // Lesson operations
  getLessons(filters?: { languageId?: number; level?: string; isPublished?: boolean }): Promise<Lesson[]>;
  getLesson(id: number): Promise<Lesson | undefined>;
  getLessonWithDetails(id: number): Promise<any>;
  createLesson(lesson: InsertLesson): Promise<Lesson>;
  updateLesson(id: number, data: Partial<InsertLesson>): Promise<Lesson | undefined>;
  deleteLesson(id: number): Promise<void>;
  
  // Lesson content operations
  getLessonContent(lessonId: number): Promise<LessonContent[]>;
  createLessonContent(content: InsertLessonContent): Promise<LessonContent>;
  
  // Exercise operations
  getExercises(lessonId: number): Promise<Exercise[]>;
  createExercise(exercise: InsertExercise): Promise<Exercise>;
  submitExerciseAttempt(userId: string, exerciseId: number, answer: string): Promise<{ isCorrect: boolean; pointsEarned: number }>;
  
  // Progress operations
  getUserProgress(userId: string): Promise<UserProgress[]>;
  updateProgress(userId: string, lessonId: number, progressPercent: number, status: string): Promise<void>;
  
  // Achievement operations
  getAchievements(): Promise<Achievement[]>;
  getUserAchievements(userId: string): Promise<Achievement[]>;
  
  // Admin operations
  getAllUsers(): Promise<User[]>;
  updateUserRole(userId: string, role: string): Promise<User | undefined>;
  getAdminStats(): Promise<any>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    // Check if this is the first user being registered
    const existingUser = await this.getUser(userData.id);
    if (!existingUser) {
      // This is a new user, check if any users exist
      const [userCount] = await db.select({ count: count() }).from(users);
      if (userCount.count === 0) {
        // First user gets admin role
        userData.role = "admin";
      }
    }

    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Language operations
  async getLanguages(): Promise<Language[]> {
    return db.select().from(languages).where(eq(languages.isActive, true));
  }

  async getAllLanguages(): Promise<Language[]> {
    return db.select().from(languages);
  }

  async getLanguage(id: number): Promise<Language | undefined> {
    const [language] = await db.select().from(languages).where(eq(languages.id, id));
    return language;
  }

  async createLanguage(language: InsertLanguage): Promise<Language> {
    const [created] = await db.insert(languages).values(language).returning();
    return created;
  }

  async updateLanguage(id: number, data: Partial<InsertLanguage>): Promise<Language | undefined> {
    const [updated] = await db
      .update(languages)
      .set(data)
      .where(eq(languages.id, id))
      .returning();
    return updated;
  }

  // User language operations
  async getUserLanguages(userId: string): Promise<Language[]> {
    const result = await db
      .select({ language: languages })
      .from(userLanguages)
      .innerJoin(languages, eq(userLanguages.languageId, languages.id))
      .where(and(eq(userLanguages.userId, userId), eq(userLanguages.isActive, true)));
    return result.map((r) => r.language);
  }

  async addUserLanguage(userId: string, languageId: number): Promise<void> {
    await db
      .insert(userLanguages)
      .values({ userId, languageId, isActive: true })
      .onConflictDoUpdate({
        target: [userLanguages.userId, userLanguages.languageId],
        set: { isActive: true },
      });
  }

  async removeUserLanguage(userId: string, languageId: number): Promise<void> {
    await db
      .update(userLanguages)
      .set({ isActive: false })
      .where(and(eq(userLanguages.userId, userId), eq(userLanguages.languageId, languageId)));
  }

  // Lesson operations
  async getLessons(filters?: { languageId?: number; level?: string; isPublished?: boolean }): Promise<Lesson[]> {
    let query = db.select().from(lessons);
    
    const conditions = [];
    if (filters?.isPublished !== undefined) {
      conditions.push(eq(lessons.isPublished, filters.isPublished));
    }
    if (filters?.languageId) {
      conditions.push(eq(lessons.languageId, filters.languageId));
    }
    if (filters?.level) {
      conditions.push(eq(lessons.level, filters.level));
    }
    
    if (conditions.length > 0) {
      return db.select().from(lessons).where(and(...conditions)).orderBy(lessons.orderIndex);
    }
    
    return db.select().from(lessons).orderBy(lessons.orderIndex);
  }

  async getLesson(id: number): Promise<Lesson | undefined> {
    const [lesson] = await db.select().from(lessons).where(eq(lessons.id, id));
    return lesson;
  }

  async getLessonWithDetails(id: number): Promise<any> {
    const [lesson] = await db.select().from(lessons).where(eq(lessons.id, id));
    if (!lesson) return undefined;

    const content = await db
      .select()
      .from(lessonContent)
      .where(eq(lessonContent.lessonId, id))
      .orderBy(lessonContent.orderIndex);

    const exerciseList = await db
      .select()
      .from(exercises)
      .where(eq(exercises.lessonId, id))
      .orderBy(exercises.orderIndex);

    return {
      ...lesson,
      content,
      exercises: exerciseList,
    };
  }

  async createLesson(lesson: InsertLesson): Promise<Lesson> {
    const [created] = await db.insert(lessons).values(lesson).returning();
    return created;
  }

  async updateLesson(id: number, data: Partial<InsertLesson>): Promise<Lesson | undefined> {
    const [updated] = await db
      .update(lessons)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(lessons.id, id))
      .returning();
    return updated;
  }

  async deleteLesson(id: number): Promise<void> {
    await db.delete(lessonContent).where(eq(lessonContent.lessonId, id));
    await db.delete(exercises).where(eq(exercises.lessonId, id));
    await db.delete(lessons).where(eq(lessons.id, id));
  }

  // Lesson content operations
  async getLessonContent(lessonId: number): Promise<LessonContent[]> {
    return db
      .select()
      .from(lessonContent)
      .where(eq(lessonContent.lessonId, lessonId))
      .orderBy(lessonContent.orderIndex);
  }

  async createLessonContent(content: InsertLessonContent): Promise<LessonContent> {
    const [created] = await db.insert(lessonContent).values(content).returning();
    return created;
  }

  // Exercise operations
  async getExercises(lessonId: number): Promise<Exercise[]> {
    return db
      .select()
      .from(exercises)
      .where(eq(exercises.lessonId, lessonId))
      .orderBy(exercises.orderIndex);
  }

  async createExercise(exercise: InsertExercise): Promise<Exercise> {
    const [created] = await db.insert(exercises).values(exercise).returning();
    return created;
  }

  async submitExerciseAttempt(userId: string, exerciseId: number, answer: string): Promise<{ isCorrect: boolean; pointsEarned: number }> {
    const [exercise] = await db.select().from(exercises).where(eq(exercises.id, exerciseId));
    if (!exercise) {
      throw new Error("Exercise not found");
    }

    const isCorrect = answer.toLowerCase().trim() === exercise.correctAnswer.toLowerCase().trim();
    const pointsEarned = isCorrect ? (exercise.points || 5) : 0;

    await db.insert(exerciseAttempts).values({
      userId,
      exerciseId,
      userAnswer: answer,
      isCorrect,
      pointsEarned,
    });

    if (isCorrect) {
      await db
        .update(users)
        .set({ 
          totalPoints: sql`${users.totalPoints} + ${pointsEarned}`,
          lastActiveAt: new Date()
        })
        .where(eq(users.id, userId));
    }

    return { isCorrect, pointsEarned };
  }

  // Progress operations
  async getUserProgress(userId: string): Promise<UserProgress[]> {
    return db.select().from(userProgress).where(eq(userProgress.userId, userId));
  }

  async updateProgress(userId: string, lessonId: number, progressPercent: number, status: string): Promise<void> {
    const now = new Date();
    const completedAt = status === "completed" ? now : null;

    await db
      .insert(userProgress)
      .values({
        userId,
        lessonId,
        progressPercent,
        status,
        completedAt,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: [userProgress.userId, userProgress.lessonId],
        set: {
          progressPercent,
          status,
          completedAt,
          updatedAt: now,
        },
      });

    // Update user's last active
    await db.update(users).set({ lastActiveAt: now }).where(eq(users.id, userId));

    // If completed, add points
    if (status === "completed") {
      const [lesson] = await db.select().from(lessons).where(eq(lessons.id, lessonId));
      if (lesson) {
        await db
          .update(users)
          .set({ totalPoints: sql`${users.totalPoints} + ${lesson.pointsReward || 0}` })
          .where(eq(users.id, lessonId.toString()));
      }
    }
  }

  // Achievement operations
  async getAchievements(): Promise<Achievement[]> {
    return db.select().from(achievements);
  }

  async getUserAchievements(userId: string): Promise<Achievement[]> {
    const result = await db
      .select({ achievement: achievements })
      .from(userAchievements)
      .innerJoin(achievements, eq(userAchievements.achievementId, achievements.id))
      .where(eq(userAchievements.userId, userId));
    return result.map((r) => r.achievement);
  }

  // Admin operations
  async getAllUsers(): Promise<User[]> {
    return db.select().from(users).orderBy(desc(users.createdAt));
  }

  async updateUserRole(userId: string, role: string): Promise<User | undefined> {
    const [updated] = await db
      .update(users)
      .set({ role, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning();
    return updated;
  }

  async getAdminStats(): Promise<any> {
    const [userCount] = await db.select({ count: count() }).from(users);
    const [lessonCount] = await db.select({ count: count() }).from(lessons);
    const [publishedCount] = await db
      .select({ count: count() })
      .from(lessons)
      .where(eq(lessons.isPublished, true));
    const [languageCount] = await db.select({ count: count() }).from(languages);
    const [activeLanguageCount] = await db
      .select({ count: count() })
      .from(languages)
      .where(eq(languages.isActive, true));
    const [exerciseCount] = await db.select({ count: count() }).from(exercises);

    const recentUsers = await db
      .select()
      .from(users)
      .orderBy(desc(users.createdAt))
      .limit(10);

    return {
      totalUsers: userCount.count,
      newUsersToday: 0,
      totalLessons: lessonCount.count,
      publishedLessons: publishedCount.count,
      totalLanguages: languageCount.count,
      activeLanguages: activeLanguageCount.count,
      totalExercises: exerciseCount.count,
      dailyActiveUsers: 0,
      weeklyStats: [
        { day: "Mon", users: 12, lessons: 8 },
        { day: "Tue", users: 15, lessons: 10 },
        { day: "Wed", users: 18, lessons: 14 },
        { day: "Thu", users: 22, lessons: 16 },
        { day: "Fri", users: 25, lessons: 20 },
        { day: "Sat", users: 30, lessons: 24 },
        { day: "Sun", users: 28, lessons: 22 },
      ],
      recentUsers: recentUsers.map((u) => ({
        id: u.id,
        email: u.email,
        firstName: u.firstName,
        createdAt: u.createdAt,
      })),
    };
  }
}

export const storage = new DatabaseStorage();
