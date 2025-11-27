import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useSearch } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { PageLoader, LoadingSpinner } from "@/components/LoadingSpinner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  BookOpen,
  Clock,
  Star,
  CheckCircle,
  Lock,
  ArrowRight,
  Filter,
  Play,
} from "lucide-react";
import type { Lesson, Language, UserProgress } from "@shared/schema";

interface LessonWithDetails extends Lesson {
  language?: Language;
  progress?: UserProgress;
}

const levels = ["A1", "A2", "B1", "B2", "C1", "C2"];

export default function Lessons() {
  const searchString = useSearch();
  const params = new URLSearchParams(searchString);
  const initialLanguage = params.get("language") || "all";
  
  const [selectedLevel, setSelectedLevel] = useState<string>("all");
  const [selectedLanguage, setSelectedLanguage] = useState<string>(initialLanguage);

  const { data: lessons, isLoading: lessonsLoading } = useQuery<LessonWithDetails[]>({
    queryKey: ["/api/lessons", selectedLanguage, selectedLevel],
  });

  const { data: languages, isLoading: languagesLoading } = useQuery<Language[]>({
    queryKey: ["/api/languages"],
  });

  if (lessonsLoading || languagesLoading) {
    return <PageLoader text="Loading lessons..." />;
  }

  const filteredLessons = lessons?.filter((lesson) => {
    const languageMatch =
      selectedLanguage === "all" ||
      lesson.languageId.toString() === selectedLanguage;
    const levelMatch = selectedLevel === "all" || lesson.level === selectedLevel;
    return languageMatch && levelMatch;
  });

  const lessonsByLevel = levels.reduce((acc, level) => {
    acc[level] = filteredLessons?.filter((l) => l.level === level) || [];
    return acc;
  }, {} as Record<string, LessonWithDetails[]>);

  const totalLessons = filteredLessons?.length || 0;
  const completedLessons = filteredLessons?.filter(
    (l) => l.progress?.status === "completed"
  ).length || 0;

  return (
    <div className="min-h-screen p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold sm:text-3xl" data-testid="text-page-title">
              Lessons
            </h1>
            <p className="text-muted-foreground">
              {totalLessons} lessons available, {completedLessons} completed
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
              <SelectTrigger className="w-[160px]" data-testid="select-language">
                <SelectValue placeholder="Language" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Languages</SelectItem>
                {languages?.map((lang) => (
                  <SelectItem key={lang.id} value={lang.id.toString()}>
                    {lang.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedLevel} onValueChange={setSelectedLevel}>
              <SelectTrigger className="w-[140px]" data-testid="select-level">
                <SelectValue placeholder="Level" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Levels</SelectItem>
                {levels.map((level) => (
                  <SelectItem key={level} value={level}>
                    Level {level}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {totalLessons > 0 && (
          <Card data-testid="card-progress-summary">
            <CardContent className="flex items-center gap-4 p-4">
              <div className="flex-1">
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span>Course Progress</span>
                  <span className="font-medium">
                    {Math.round((completedLessons / totalLessons) * 100)}%
                  </span>
                </div>
                <Progress
                  value={(completedLessons / totalLessons) * 100}
                  className="h-2"
                />
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold">{completedLessons}</p>
                <p className="text-xs text-muted-foreground">of {totalLessons} lessons</p>
              </div>
            </CardContent>
          </Card>
        )}

        <Tabs defaultValue="all" className="w-full">
          <TabsList className="mb-4 w-full justify-start overflow-x-auto">
            <TabsTrigger value="all" data-testid="tab-all">
              All
            </TabsTrigger>
            {levels.map((level) => (
              <TabsTrigger
                key={level}
                value={level}
                disabled={!lessonsByLevel[level]?.length}
                data-testid={`tab-${level.toLowerCase()}`}
              >
                {level}
                {lessonsByLevel[level]?.length > 0 && (
                  <Badge variant="secondary" className="ml-2">
                    {lessonsByLevel[level].length}
                  </Badge>
                )}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="all">
            <LessonGrid lessons={filteredLessons || []} />
          </TabsContent>

          {levels.map((level) => (
            <TabsContent key={level} value={level}>
              <LessonGrid lessons={lessonsByLevel[level]} />
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </div>
  );
}

function LessonGrid({ lessons }: { lessons: LessonWithDetails[] }) {
  if (lessons.length === 0) {
    return (
      <Card className="border-dashed">
        <CardContent className="py-16 text-center">
          <BookOpen className="mx-auto mb-4 h-12 w-12 text-muted-foreground/50" />
          <h3 className="mb-2 text-lg font-semibold">No lessons found</h3>
          <p className="mb-4 text-muted-foreground">
            Try adjusting your filters or check back later for new content.
          </p>
          <Link href="/languages">
            <Button variant="outline" data-testid="button-browse-languages">
              Browse Languages
            </Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {lessons.map((lesson, index) => (
        <LessonCard key={lesson.id} lesson={lesson} index={index} />
      ))}
    </div>
  );
}

function LessonCard({ lesson, index }: { lesson: LessonWithDetails; index: number }) {
  const isCompleted = lesson.progress?.status === "completed";
  const isInProgress = lesson.progress?.status === "in_progress";
  const progressPercent = lesson.progress?.progressPercent || 0;

  return (
    <Link href={`/lesson/${lesson.id}`}>
      <Card
        className={`group cursor-pointer border transition-all hover-elevate ${
          isCompleted ? "border-primary/30 bg-primary/5" : ""
        }`}
        data-testid={`lesson-card-${lesson.id}`}
      >
        <CardContent className="p-5">
          <div className="mb-3 flex items-start justify-between">
            <div className="flex items-center gap-2">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                  isCompleted
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted"
                }`}
              >
                {isCompleted ? (
                  <CheckCircle className="h-5 w-5" />
                ) : (
                  <span className="text-sm font-bold">{index + 1}</span>
                )}
              </div>
              <Badge variant="outline">{lesson.level}</Badge>
            </div>
            {lesson.language && (
              <Badge variant="secondary" className="text-xs">
                {lesson.language.code.toUpperCase()}
              </Badge>
            )}
          </div>

          <h3 className="mb-2 font-semibold leading-tight">{lesson.title}</h3>
          {lesson.description && (
            <p className="mb-3 line-clamp-2 text-sm text-muted-foreground">
              {lesson.description}
            </p>
          )}

          <div className="mb-3 flex items-center gap-3 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              <span>{lesson.estimatedMinutes} min</span>
            </div>
            <div className="flex items-center gap-1">
              <Star className="h-4 w-4" />
              <span>{lesson.pointsReward} pts</span>
            </div>
          </div>

          {isInProgress && (
            <div className="mb-3">
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Progress</span>
                <span className="font-medium">{progressPercent}%</span>
              </div>
              <Progress value={progressPercent} className="h-1.5" />
            </div>
          )}

          <Button
            className="w-full"
            variant={isCompleted ? "outline" : "default"}
            data-testid={`button-start-lesson-${lesson.id}`}
          >
            {isCompleted ? (
              <>
                <CheckCircle className="mr-2 h-4 w-4" />
                Review
              </>
            ) : isInProgress ? (
              <>
                <Play className="mr-2 h-4 w-4" />
                Continue
              </>
            ) : (
              <>
                <ArrowRight className="mr-2 h-4 w-4" />
                Start Lesson
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    </Link>
  );
}
