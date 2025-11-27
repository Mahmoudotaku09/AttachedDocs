import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { PageLoader, LoadingSpinner } from "@/components/LoadingSpinner";
import { ProgressRing } from "@/components/ProgressRing";
import {
  Trophy,
  Star,
  Flame,
  Target,
  BookOpen,
  CheckCircle,
  Calendar,
  TrendingUp,
  Award,
  Sparkles,
} from "lucide-react";
import type { Achievement, UserProgress, Language } from "@shared/schema";

interface ProgressStats {
  totalLessons: number;
  completedLessons: number;
  inProgressLessons: number;
  totalPoints: number;
  streakDays: number;
  currentLevel: string;
  totalExercises: number;
  correctExercises: number;
  weeklyActivity: { day: string; lessons: number }[];
}

interface UserAchievementWithDetails extends Achievement {
  earnedAt: string;
}

interface LanguageProgress {
  language: Language;
  totalLessons: number;
  completedLessons: number;
  progressPercent: number;
}

export default function ProgressPage() {
  const { data: stats, isLoading: statsLoading } = useQuery<ProgressStats>({
    queryKey: ["/api/progress/stats"],
  });

  const { data: achievements, isLoading: achievementsLoading } = useQuery<UserAchievementWithDetails[]>({
    queryKey: ["/api/achievements"],
  });

  const { data: languageProgress, isLoading: langLoading } = useQuery<LanguageProgress[]>({
    queryKey: ["/api/progress/by-language"],
  });

  if (statsLoading) {
    return <PageLoader text="Loading your progress..." />;
  }

  const overallProgress = stats
    ? Math.round((stats.completedLessons / Math.max(stats.totalLessons, 1)) * 100)
    : 0;

  const accuracy = stats && stats.totalExercises > 0
    ? Math.round((stats.correctExercises / stats.totalExercises) * 100)
    : 0;

  return (
    <div className="min-h-screen p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="text-center">
          <h1 className="mb-3 text-3xl font-bold sm:text-4xl" data-testid="text-page-title">
            Your Progress
          </h1>
          <p className="text-muted-foreground">
            Track your learning journey and achievements
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card data-testid="stat-lessons">
            <CardContent className="flex items-center gap-4 p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <BookOpen className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Lessons Completed</p>
                <p className="text-2xl font-bold">{stats?.completedLessons || 0}</p>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="stat-points">
            <CardContent className="flex items-center gap-4 p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-chart-4/10">
                <Star className="h-6 w-6 text-chart-4" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Points</p>
                <p className="text-2xl font-bold">{stats?.totalPoints?.toLocaleString() || 0}</p>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="stat-streak">
            <CardContent className="flex items-center gap-4 p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
                <Flame className="h-6 w-6 text-destructive" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Day Streak</p>
                <p className="text-2xl font-bold">{stats?.streakDays || 0}</p>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="stat-accuracy">
            <CardContent className="flex items-center gap-4 p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-chart-2/10">
                <Target className="h-6 w-6 text-chart-2" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Accuracy</p>
                <p className="text-2xl font-bold">{accuracy}%</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2" data-testid="card-overall-progress">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                Overall Progress
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center gap-8 sm:flex-row">
                <ProgressRing progress={overallProgress} size={140} strokeWidth={12} />
                <div className="flex-1 space-y-4">
                  <div>
                    <div className="mb-2 flex justify-between text-sm">
                      <span>Lessons Progress</span>
                      <span className="font-medium">
                        {stats?.completedLessons || 0} / {stats?.totalLessons || 0}
                      </span>
                    </div>
                    <Progress value={overallProgress} className="h-3" />
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-primary" />
                      <span>Completed: {stats?.completedLessons || 0}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <BookOpen className="h-4 w-4 text-chart-4" />
                      <span>In Progress: {stats?.inProgressLessons || 0}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Target className="h-4 w-4 text-chart-2" />
                      <span>Current Level: {stats?.currentLevel || "A1"}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Star className="h-4 w-4 text-chart-3" />
                      <span>Exercises: {stats?.correctExercises || 0}/{stats?.totalExercises || 0}</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-weekly">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-chart-2" />
                This Week
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {stats?.weeklyActivity?.map((day, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <span className="w-10 text-sm text-muted-foreground">{day.day}</span>
                    <div className="flex-1">
                      <div className="h-2 rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-primary transition-all"
                          style={{ width: `${Math.min(day.lessons * 20, 100)}%` }}
                        />
                      </div>
                    </div>
                    <span className="text-sm font-medium">{day.lessons}</span>
                  </div>
                )) || (
                  <p className="text-center text-sm text-muted-foreground">
                    No activity data yet
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card data-testid="card-language-progress">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-chart-3" />
              Progress by Language
            </CardTitle>
          </CardHeader>
          <CardContent>
            {langLoading ? (
              <LoadingSpinner size="sm" />
            ) : languageProgress && languageProgress.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {languageProgress.map((lp) => (
                  <Link key={lp.language.id} href={`/lessons?language=${lp.language.id}`}>
                    <div className="flex cursor-pointer items-center gap-4 rounded-lg border p-4 transition-colors hover-elevate">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-lg font-bold text-primary">
                        {lp.language.code.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">{lp.language.name}</p>
                        <div className="mt-1 flex items-center gap-2">
                          <Progress value={lp.progressPercent} className="h-2 flex-1" />
                          <span className="text-xs text-muted-foreground">
                            {lp.progressPercent}%
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {lp.completedLessons}/{lp.totalLessons} lessons
                        </p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center">
                <BookOpen className="mx-auto mb-3 h-12 w-12 text-muted-foreground/50" />
                <p className="text-muted-foreground">Start learning to track your progress</p>
                <Link href="/languages">
                  <Button className="mt-4">Choose a Language</Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>

        <Card data-testid="card-achievements">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-chart-4" />
              Achievements
            </CardTitle>
          </CardHeader>
          <CardContent>
            {achievementsLoading ? (
              <LoadingSpinner size="sm" />
            ) : achievements && achievements.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {achievements.map((achievement) => (
                  <div
                    key={achievement.id}
                    className="flex flex-col items-center rounded-lg border p-4 text-center"
                    data-testid={`achievement-${achievement.id}`}
                  >
                    <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-chart-4/10">
                      <Award className="h-8 w-8 text-chart-4" />
                    </div>
                    <h3 className="mb-1 font-semibold">{achievement.name}</h3>
                    <p className="mb-2 text-xs text-muted-foreground">
                      {achievement.description}
                    </p>
                    <Badge variant="secondary">+{achievement.pointsReward} pts</Badge>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center">
                <Trophy className="mx-auto mb-3 h-12 w-12 text-muted-foreground/50" />
                <p className="text-muted-foreground">
                  Complete lessons to earn achievements!
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
