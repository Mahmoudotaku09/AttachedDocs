import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated, isAdmin } from "./replitAuth";

export async function registerRoutes(server: Server, app: Express): Promise<void> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // ============ PUBLIC LANGUAGE ROUTES ============
  app.get('/api/languages', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const userLanguages = await storage.getUserLanguages(userId);
      res.json(userLanguages);
    } catch (error) {
      console.error("Error fetching languages:", error);
      res.status(500).json({ message: "Failed to fetch languages" });
    }
  });

  app.get('/api/languages/with-status', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const allLanguages = await storage.getLanguages();
      const userLanguages = await storage.getUserLanguages(userId);
      const userLangIds = new Set(userLanguages.map(l => l.id));

      const languagesWithStatus = await Promise.all(
        allLanguages.map(async (lang) => {
          const lessons = await storage.getLessons({ languageId: lang.id, isPublished: true });
          return {
            ...lang,
            isSelected: userLangIds.has(lang.id),
            lessonCount: lessons.length,
          };
        })
      );

      res.json(languagesWithStatus);
    } catch (error) {
      console.error("Error fetching languages:", error);
      res.status(500).json({ message: "Failed to fetch languages" });
    }
  });

  app.post('/api/user/languages', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { languageId } = req.body;
      await storage.addUserLanguage(userId, languageId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error adding language:", error);
      res.status(500).json({ message: "Failed to add language" });
    }
  });

  app.delete('/api/user/languages/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const languageId = parseInt(req.params.id);
      await storage.removeUserLanguage(userId, languageId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error removing language:", error);
      res.status(500).json({ message: "Failed to remove language" });
    }
  });

  // ============ LESSON ROUTES ============
  app.get('/api/lessons', isAuthenticated, async (req: any, res) => {
    try {
      const { language, level } = req.query;
      const filters: any = { isPublished: true };
      if (language && language !== 'all') filters.languageId = parseInt(language);
      if (level && level !== 'all') filters.level = level;

      const lessons = await storage.getLessons(filters);
      const userId = req.user.claims.sub;
      const progress = await storage.getUserProgress(userId);
      const progressMap = new Map(progress.map(p => [p.lessonId, p]));

      const lessonsWithProgress = lessons.map(lesson => ({
        ...lesson,
        progress: progressMap.get(lesson.id),
      }));

      res.json(lessonsWithProgress);
    } catch (error) {
      console.error("Error fetching lessons:", error);
      res.status(500).json({ message: "Failed to fetch lessons" });
    }
  });

  app.get('/api/lessons/recent', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const userLanguages = await storage.getUserLanguages(userId);
      const languageIds = userLanguages.map(l => l.id);

      if (languageIds.length === 0) {
        return res.json([]);
      }

      const allLessons: any[] = [];
      for (const langId of languageIds) {
        const lessons = await storage.getLessons({ languageId: langId, isPublished: true });
        allLessons.push(...lessons);
      }

      const progress = await storage.getUserProgress(userId);
      const progressMap = new Map(progress.map(p => [p.lessonId, p]));

      const lessonsWithProgress = allLessons
        .map(lesson => ({
          ...lesson,
          progress: progressMap.get(lesson.id),
        }))
        .sort((a, b) => {
          const aInProgress = a.progress?.status === 'in_progress';
          const bInProgress = b.progress?.status === 'in_progress';
          if (aInProgress && !bInProgress) return -1;
          if (!aInProgress && bInProgress) return 1;
          return (a.orderIndex || 0) - (b.orderIndex || 0);
        })
        .slice(0, 10);

      res.json(lessonsWithProgress);
    } catch (error) {
      console.error("Error fetching recent lessons:", error);
      res.status(500).json({ message: "Failed to fetch recent lessons" });
    }
  });

  app.get('/api/lessons/:id', isAuthenticated, async (req: any, res) => {
    try {
      const lessonId = parseInt(req.params.id);
      const lesson = await storage.getLessonWithDetails(lessonId);
      
      if (!lesson) {
        return res.status(404).json({ message: "Lesson not found" });
      }

      const userId = req.user.claims.sub;
      const progress = await storage.getUserProgress(userId);
      const lessonProgress = progress.find(p => p.lessonId === lessonId);

      res.json({
        ...lesson,
        progress: lessonProgress,
      });
    } catch (error) {
      console.error("Error fetching lesson:", error);
      res.status(500).json({ message: "Failed to fetch lesson" });
    }
  });

  // ============ PROGRESS ROUTES ============
  app.post('/api/progress', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { lessonId, progressPercent, status } = req.body;
      await storage.updateProgress(userId, lessonId, progressPercent, status);
      res.json({ success: true });
    } catch (error) {
      console.error("Error updating progress:", error);
      res.status(500).json({ message: "Failed to update progress" });
    }
  });

  app.get('/api/progress/stats', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      const progress = await storage.getUserProgress(userId);
      const userLanguages = await storage.getUserLanguages(userId);

      let totalLessons = 0;
      for (const lang of userLanguages) {
        const lessons = await storage.getLessons({ languageId: lang.id, isPublished: true });
        totalLessons += lessons.length;
      }

      const completedLessons = progress.filter(p => p.status === 'completed').length;
      const inProgressLessons = progress.filter(p => p.status === 'in_progress').length;

      res.json({
        totalLessons,
        completedLessons,
        inProgressLessons,
        totalPoints: user?.totalPoints || 0,
        streakDays: user?.streakDays || 0,
        currentLevel: user?.currentLevel || 'A1',
        totalExercises: 0,
        correctExercises: 0,
        weeklyActivity: [
          { day: 'Mon', lessons: 2 },
          { day: 'Tue', lessons: 1 },
          { day: 'Wed', lessons: 3 },
          { day: 'Thu', lessons: 0 },
          { day: 'Fri', lessons: 2 },
          { day: 'Sat', lessons: 4 },
          { day: 'Sun', lessons: 1 },
        ],
      });
    } catch (error) {
      console.error("Error fetching progress stats:", error);
      res.status(500).json({ message: "Failed to fetch progress stats" });
    }
  });

  app.get('/api/progress/by-language', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const userLanguages = await storage.getUserLanguages(userId);
      const progress = await storage.getUserProgress(userId);

      const languageProgress = await Promise.all(
        userLanguages.map(async (lang) => {
          const lessons = await storage.getLessons({ languageId: lang.id, isPublished: true });
          const completed = lessons.filter(l => 
            progress.some(p => p.lessonId === l.id && p.status === 'completed')
          ).length;

          return {
            language: lang,
            totalLessons: lessons.length,
            completedLessons: completed,
            progressPercent: lessons.length > 0 ? Math.round((completed / lessons.length) * 100) : 0,
          };
        })
      );

      res.json(languageProgress);
    } catch (error) {
      console.error("Error fetching language progress:", error);
      res.status(500).json({ message: "Failed to fetch language progress" });
    }
  });

  // ============ EXERCISE ROUTES ============
  app.post('/api/exercises/submit', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { exerciseId, answer } = req.body;
      const result = await storage.submitExerciseAttempt(userId, exerciseId, answer);
      res.json(result);
    } catch (error) {
      console.error("Error submitting exercise:", error);
      res.status(500).json({ message: "Failed to submit exercise" });
    }
  });

  // ============ ACHIEVEMENT ROUTES ============
  app.get('/api/achievements', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const achievements = await storage.getUserAchievements(userId);
      res.json(achievements);
    } catch (error) {
      console.error("Error fetching achievements:", error);
      res.status(500).json({ message: "Failed to fetch achievements" });
    }
  });

  app.get('/api/achievements/recent', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const achievements = await storage.getUserAchievements(userId);
      res.json(achievements.slice(0, 5));
    } catch (error) {
      console.error("Error fetching achievements:", error);
      res.status(500).json({ message: "Failed to fetch achievements" });
    }
  });

  app.get('/api/achievements/all', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const allAchievements = await storage.getAchievements();
      const userAchievements = await storage.getUserAchievements(userId);
      const earnedIds = new Set(userAchievements.map(a => a.id));

      const achievementsWithStatus = allAchievements.map(a => ({
        ...a,
        isEarned: earnedIds.has(a.id),
      }));

      res.json(achievementsWithStatus);
    } catch (error) {
      console.error("Error fetching achievements:", error);
      res.status(500).json({ message: "Failed to fetch achievements" });
    }
  });

  // ============ DASHBOARD STATS ============
  app.get('/api/dashboard/stats', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      const progress = await storage.getUserProgress(userId);
      const userLanguages = await storage.getUserLanguages(userId);

      let totalLessons = 0;
      for (const lang of userLanguages) {
        const lessons = await storage.getLessons({ languageId: lang.id, isPublished: true });
        totalLessons += lessons.length;
      }

      const completedLessons = progress.filter(p => p.status === 'completed').length;

      res.json({
        totalLessons,
        completedLessons,
        totalPoints: user?.totalPoints || 0,
        streakDays: user?.streakDays || 0,
        currentLevel: user?.currentLevel || 'A1',
      });
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });

  // ============ GEMINI AI ROUTES ============
  app.post('/api/gemini/analyze-story', isAuthenticated, async (req, res) => {
    try {
      const { text, language } = req.body;
      const { geminiService } = await import('./gemini');
      const analysis = await geminiService.analyzeStory(text, language);
      res.json(analysis);
    } catch (error) {
      console.error("Error analyzing story:", error);
      res.status(500).json({ message: "Failed to analyze story" });
    }
  });

  app.post('/api/gemini/generate-story', isAuthenticated, async (req, res) => {
    try {
      const { words, language, level, theme } = req.body;
      const { geminiService } = await import('./gemini');
      const story = await geminiService.generateStory({ words, language, level, theme });
      res.json({ story });
    } catch (error) {
      console.error("Error generating story:", error);
      res.status(500).json({ message: "Failed to generate story" });
    }
  });

  app.post('/api/gemini/memorization-exercises', isAuthenticated, async (req, res) => {
    try {
      const { words } = req.body;
      const { geminiService } = await import('./gemini');
      const exercises = await geminiService.createMemorizationExercises(words);
      res.json(exercises);
    } catch (error) {
      console.error("Error creating exercises:", error);
      res.status(500).json({ message: "Failed to create memorization exercises" });
    }
  });

  app.post('/api/gemini/improve-story', isAuthenticated, async (req, res) => {
    try {
      const { story, suggestions } = req.body;
      const { geminiService } = await import('./gemini');
      const improved = await geminiService.improveStory(story, suggestions);
      res.json({ improvedStory: improved });
    } catch (error) {
      console.error("Error improving story:", error);
      res.status(500).json({ message: "Failed to improve story" });
    }
  });

  app.post('/api/gemini/explain-word', isAuthenticated, async (req, res) => {
    try {
      const { word, language } = req.body;
      const { geminiService } = await import('./gemini');
      const explanation = await geminiService.generateWordExplanation(word, language);
      res.json({ explanation });
    } catch (error) {
      console.error("Error explaining word:", error);
      res.status(500).json({ message: "Failed to explain word" });
    }
  });

  // ============ ADMIN ROUTES ============
  app.get('/api/admin/stats', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const stats = await storage.getAdminStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching admin stats:", error);
      res.status(500).json({ message: "Failed to fetch admin stats" });
    }
  });

  app.get('/api/admin/users', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      const usersWithStats = users.map(user => ({
        ...user,
        lessonsCompleted: 0,
      }));
      res.json(usersWithStats);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.patch('/api/admin/users/:id/role', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const userId = req.params.id;
      const { role } = req.body;
      const updated = await storage.updateUserRole(userId, role);
      res.json(updated);
    } catch (error) {
      console.error("Error updating user role:", error);
      res.status(500).json({ message: "Failed to update user role" });
    }
  });

  // Admin Languages
  app.get('/api/admin/languages', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const allLanguages = await storage.getAllLanguages();
      const languagesWithStats = await Promise.all(
        allLanguages.map(async (lang) => {
          const lessons = await storage.getLessons({ languageId: lang.id });
          return {
            ...lang,
            lessonCount: lessons.length,
            userCount: 0,
          };
        })
      );
      res.json(languagesWithStats);
    } catch (error) {
      console.error("Error fetching languages:", error);
      res.status(500).json({ message: "Failed to fetch languages" });
    }
  });

  app.post('/api/admin/languages', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const language = await storage.createLanguage(req.body);
      res.json(language);
    } catch (error) {
      console.error("Error creating language:", error);
      res.status(500).json({ message: "Failed to create language" });
    }
  });

  app.patch('/api/admin/languages/:id', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updated = await storage.updateLanguage(id, req.body);
      res.json(updated);
    } catch (error) {
      console.error("Error updating language:", error);
      res.status(500).json({ message: "Failed to update language" });
    }
  });

  // Admin Lessons
  app.get('/api/admin/lessons', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const lessons = await storage.getLessons();
      const languages = await storage.getLanguages();
      const langMap = new Map(languages.map(l => [l.id, l]));

      const lessonsWithDetails = await Promise.all(
        lessons.map(async (lesson) => {
          const content = await storage.getLessonContent(lesson.id);
          const exercises = await storage.getExercises(lesson.id);
          return {
            ...lesson,
            language: langMap.get(lesson.languageId),
            contentCount: content.length,
            exerciseCount: exercises.length,
          };
        })
      );
      res.json(lessonsWithDetails);
    } catch (error) {
      console.error("Error fetching lessons:", error);
      res.status(500).json({ message: "Failed to fetch lessons" });
    }
  });

  app.get('/api/admin/lessons/:id', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const lesson = await storage.getLessonWithDetails(id);
      if (!lesson) {
        return res.status(404).json({ message: "Lesson not found" });
      }
      res.json(lesson);
    } catch (error) {
      console.error("Error fetching lesson:", error);
      res.status(500).json({ message: "Failed to fetch lesson" });
    }
  });

  app.post('/api/admin/lessons', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const lesson = await storage.createLesson(req.body);
      res.json(lesson);
    } catch (error) {
      console.error("Error creating lesson:", error);
      res.status(500).json({ message: "Failed to create lesson" });
    }
  });

  app.patch('/api/admin/lessons/:id', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updated = await storage.updateLesson(id, req.body);
      res.json(updated);
    } catch (error) {
      console.error("Error updating lesson:", error);
      res.status(500).json({ message: "Failed to update lesson" });
    }
  });

  app.delete('/api/admin/lessons/:id', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteLesson(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting lesson:", error);
      res.status(500).json({ message: "Failed to delete lesson" });
    }
  });
}
