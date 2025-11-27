import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageLoader, LoadingSpinner } from "@/components/LoadingSpinner";
import { Progress } from "@/components/ui/progress";
import {
  Trophy,
  Award,
  Star,
  Flame,
  BookOpen,
  Target,
  Zap,
  Crown,
  Medal,
  Lock,
  Sparkles,
} from "lucide-react";
import type { Achievement } from "@shared/schema";

interface AchievementWithStatus extends Achievement {
  isEarned: boolean;
  earnedAt?: string;
  progress?: number;
}

const iconMap: Record<string, typeof Trophy> = {
  trophy: Trophy,
  award: Award,
  star: Star,
  flame: Flame,
  book: BookOpen,
  target: Target,
  zap: Zap,
  crown: Crown,
  medal: Medal,
};

export default function Achievements() {
  const { data: achievements, isLoading } = useQuery<AchievementWithStatus[]>({
    queryKey: ["/api/achievements/all"],
  });

  if (isLoading) {
    return <PageLoader text="Loading achievements..." />;
  }

  const earnedAchievements = achievements?.filter((a) => a.isEarned) || [];
  const lockedAchievements = achievements?.filter((a) => !a.isEarned) || [];
  const totalPoints = earnedAchievements.reduce((sum, a) => sum + (a.pointsReward || 0), 0);

  return (
    <div className="min-h-screen p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-5xl space-y-8">
        <div className="text-center">
          <div className="mb-4 inline-flex items-center justify-center gap-2 rounded-full border bg-card px-4 py-1.5">
            <Trophy className="h-4 w-4 text-chart-4" />
            <span className="text-sm font-medium">Your Achievements</span>
          </div>
          <h1 className="mb-3 text-3xl font-bold sm:text-4xl" data-testid="text-page-title">
            Achievements & Badges
          </h1>
          <p className="mx-auto max-w-xl text-muted-foreground">
            Complete learning milestones to earn badges and bonus points
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Card data-testid="stat-earned">
            <CardContent className="flex items-center gap-4 p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-chart-4/10">
                <Award className="h-6 w-6 text-chart-4" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Earned</p>
                <p className="text-2xl font-bold">{earnedAchievements.length}</p>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="stat-total">
            <CardContent className="flex items-center gap-4 p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                <Trophy className="h-6 w-6 text-muted-foreground" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total</p>
                <p className="text-2xl font-bold">{achievements?.length || 0}</p>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="stat-points">
            <CardContent className="flex items-center gap-4 p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <Star className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Points Earned</p>
                <p className="text-2xl font-bold">{totalPoints.toLocaleString()}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {earnedAchievements.length > 0 && (
          <div>
            <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold">
              <Sparkles className="h-5 w-5 text-chart-4" />
              Earned Achievements
              <Badge variant="secondary">{earnedAchievements.length}</Badge>
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {earnedAchievements.map((achievement) => {
                const IconComponent = iconMap[achievement.iconName || "trophy"] || Trophy;
                return (
                  <Card
                    key={achievement.id}
                    className="border-chart-4/30 bg-chart-4/5"
                    data-testid={`achievement-earned-${achievement.id}`}
                  >
                    <CardContent className="p-6">
                      <div className="mb-4 flex items-start justify-between">
                        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-chart-4 text-white">
                          <IconComponent className="h-7 w-7" />
                        </div>
                        <Badge className="bg-chart-4 text-white">Earned</Badge>
                      </div>
                      <h3 className="mb-1 text-lg font-semibold">{achievement.name}</h3>
                      <p className="mb-3 text-sm text-muted-foreground">
                        {achievement.description}
                      </p>
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-1 text-chart-4">
                          <Star className="h-4 w-4" />
                          <span>+{achievement.pointsReward} pts</span>
                        </div>
                        {achievement.earnedAt && (
                          <span className="text-xs text-muted-foreground">
                            {new Date(achievement.earnedAt).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        {lockedAchievements.length > 0 && (
          <div>
            <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold">
              <Lock className="h-5 w-5 text-muted-foreground" />
              Locked Achievements
              <Badge variant="outline">{lockedAchievements.length}</Badge>
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {lockedAchievements.map((achievement) => {
                const IconComponent = iconMap[achievement.iconName || "trophy"] || Trophy;
                const progress = achievement.progress || 0;
                
                return (
                  <Card
                    key={achievement.id}
                    className="border-dashed opacity-75"
                    data-testid={`achievement-locked-${achievement.id}`}
                  >
                    <CardContent className="p-6">
                      <div className="mb-4 flex items-start justify-between">
                        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
                          <IconComponent className="h-7 w-7" />
                        </div>
                        <Lock className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <h3 className="mb-1 text-lg font-semibold text-muted-foreground">
                        {achievement.name}
                      </h3>
                      <p className="mb-3 text-sm text-muted-foreground">
                        {achievement.description}
                      </p>
                      {progress > 0 && (
                        <div className="mb-3">
                          <div className="mb-1 flex justify-between text-xs">
                            <span>Progress</span>
                            <span>{progress}%</span>
                          </div>
                          <Progress value={progress} className="h-1.5" />
                        </div>
                      )}
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Star className="h-4 w-4" />
                        <span>+{achievement.pointsReward} pts</span>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        {!achievements || achievements.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="py-16 text-center">
              <Trophy className="mx-auto mb-4 h-16 w-16 text-muted-foreground/50" />
              <h3 className="mb-2 text-xl font-semibold">No Achievements Yet</h3>
              <p className="mb-4 text-muted-foreground">
                Start learning to earn your first achievements!
              </p>
            </CardContent>
          </Card>
        ) : null}
      </div>
    </div>
  );
}
