import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ProgressRing } from "@/components/ProgressRing";
import { LoadingSpinner, PageLoader } from "@/components/LoadingSpinner";
import {
  BookOpen,
  Trophy,
  Flame,
  Star,
  ArrowRight,
  Play,
  CheckCircle,
  Target,
  Sparkles,
} from "lucide-react";
import type { Language, Lesson, UserProgress, Achievement } from "@shared/schema";

interface DashboardStats {
  totalLessons: number;
  completedLessons: number;
  totalPoints: number;
  streakDays: number;
  currentLevel: string;
}

interface LessonWithProgress extends Lesson {
  progress?: UserProgress;
}

export default function Home() {
  const { user } = useAuth();

  const { data: stats, isLoading: statsLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
  });

  const { data: languages, isLoading: languagesLoading } = useQuery<Language[]>({
    queryKey: ["/api/languages"],
  });

  const { data: recentLessons, isLoading: lessonsLoading } = useQuery<LessonWithProgress[]>({
    queryKey: ["/api/lessons/recent"],
  });

  const { data: achievements, isLoading: achievementsLoading } = useQuery<Achievement[]>({
    queryKey: ["/api/achievements/recent"],
  });

  if (statsLoading) {
    return <PageLoader text="Loading your dashboard..." />;
  }

  const progressPercent = stats
    ? Math.round((stats.completedLessons / Math.max(stats.totalLessons, 1)) * 100)
    : 0;

  return (
    <div className="min-h-screen p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold sm:text-3xl" data-testid="text-welcome">
              Welcome back, {user?.firstName || "Learner"}!
            </h1>
            <p className="text-muted-foreground">
              Continue your language learning journey
            </p>
          </div>
          <Link href="/lessons">
            <Button size="lg" data-testid="button-continue-learning">
              <Play className="mr-2 h-4 w-4" />
              Continue Learning
            </Button>
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card data-testid="card-stat-lessons">
            <CardContent className="flex items-center gap-4 p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <BookOpen className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Lessons Completed</p>
                <p className="text-2xl font-bold">
                  {stats?.completedLessons || 0}
                  <span className="text-sm font-normal text-muted-foreground">
                    /{stats?.totalLessons || 0}
                  </span>
                </p>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-stat-points">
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

          <Card data-testid="card-stat-streak">
            <CardContent className="flex items-center gap-4 p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
                <Flame className="h-6 w-6 text-destructive" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Day Streak</p>
                <p className="text-2xl font-bold">{stats?.streakDays || 0} days</p>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-stat-level">
            <CardContent className="flex items-center gap-4 p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-chart-3/10">
                <Target className="h-6 w-6 text-chart-3" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Current Level</p>
                <p className="text-2xl font-bold">{stats?.currentLevel || "A1"}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2" data-testid="card-progress-overview">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5 text-primary" />
                Learning Progress
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center gap-6 sm:flex-row">
                <ProgressRing progress={progressPercent} size={120} strokeWidth={10} />
                <div className="flex-1 space-y-4">
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-sm font-medium">Overall Progress</span>
                      <span className="text-sm text-muted-foreground">{progressPercent}%</span>
                    </div>
                    <Progress value={progressPercent} className="h-2" />
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-primary" />
                      <span>{stats?.completedLessons || 0} lessons completed</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <BookOpen className="h-4 w-4 text-muted-foreground" />
                      <span>{(stats?.totalLessons || 0) - (stats?.completedLessons || 0)} remaining</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-achievements">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-chart-4" />
                Recent Achievements
              </CardTitle>
            </CardHeader>
            <CardContent>
              {achievementsLoading ? (
                <LoadingSpinner size="sm" />
              ) : achievements && achievements.length > 0 ? (
                <div className="space-y-3">
                  {achievements.slice(0, 3).map((achievement) => (
                    <div
                      key={achievement.id}
                      className="flex items-center gap-3 rounded-lg border p-3"
                      data-testid={`achievement-${achievement.id}`}
                    >
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-chart-4/10">
                        <Trophy className="h-5 w-5 text-chart-4" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium">{achievement.name}</p>
                        <p className="text-xs text-muted-foreground">
                          +{achievement.pointsReward} points
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-4 text-center text-sm text-muted-foreground">
                  <Sparkles className="mx-auto mb-2 h-8 w-8 opacity-50" />
                  <p>Complete lessons to earn achievements!</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card data-testid="card-continue-lessons">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-primary" />
                  Continue Learning
                </CardTitle>
                <Link href="/lessons">
                  <Button variant="ghost" size="sm" data-testid="link-view-all-lessons">
                    View All
                    <ArrowRight className="ml-1 h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              {lessonsLoading ? (
                <LoadingSpinner size="sm" />
              ) : recentLessons && recentLessons.length > 0 ? (
                <div className="space-y-3">
                  {recentLessons.slice(0, 4).map((lesson) => (
                    <Link key={lesson.id} href={`/lesson/${lesson.id}`}>
                      <div
                        className="flex cursor-pointer items-center gap-4 rounded-lg border p-4 transition-colors hover-elevate"
                        data-testid={`lesson-card-${lesson.id}`}
                      >
                        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                          <BookOpen className="h-6 w-6 text-primary" />
                        </div>
                        <div className="flex-1">
                          <div className="mb-1 flex items-center gap-2">
                            <h3 className="font-medium">{lesson.title}</h3>
                            <Badge variant="secondary" className="text-xs">
                              {lesson.level}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span>{lesson.estimatedMinutes} min</span>
                            <span>+{lesson.pointsReward} pts</span>
                          </div>
                        </div>
                        <div className="text-right">
                          {lesson.progress?.status === "completed" ? (
                            <CheckCircle className="h-5 w-5 text-primary" />
                          ) : lesson.progress?.progressPercent ? (
                            <span className="text-sm font-medium text-primary">
                              {lesson.progress.progressPercent}%
                            </span>
                          ) : (
                            <Badge variant="outline">New</Badge>
                          )}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center">
                  <BookOpen className="mx-auto mb-3 h-12 w-12 text-muted-foreground/50" />
                  <p className="text-muted-foreground">No lessons available yet</p>
                  <Link href="/languages">
                    <Button className="mt-4" data-testid="button-choose-language">
                      Choose a Language
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          <Card data-testid="card-languages">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-chart-3" />
                  Your Languages
                </CardTitle>
                <Link href="/languages">
                  <Button variant="ghost" size="sm" data-testid="link-manage-languages">
                    Manage
                    <ArrowRight className="ml-1 h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              {languagesLoading ? (
                <LoadingSpinner size="sm" />
              ) : languages && languages.length > 0 ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  {languages.slice(0, 4).map((language) => (
                    <Link key={language.id} href={`/lessons?language=${language.id}`}>
                      <div
                        className="flex cursor-pointer items-center gap-3 rounded-lg border p-4 transition-colors hover-elevate"
                        data-testid={`language-card-${language.id}`}
                      >
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-lg font-bold text-primary">
                          {language.code.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium">{language.name}</p>
                          <p className="text-xs text-muted-foreground">{language.nativeName}</p>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center">
                  <Sparkles className="mx-auto mb-3 h-12 w-12 text-muted-foreground/50" />
                  <p className="text-muted-foreground">Choose your first language to learn</p>
                  <Link href="/languages">
                    <Button className="mt-4" data-testid="button-explore-languages">
                      Explore Languages
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
