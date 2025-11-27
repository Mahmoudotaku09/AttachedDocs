import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { PageLoader, LoadingSpinner } from "@/components/LoadingSpinner";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle,
  Clock,
  Star,
  Volume2,
  VolumeX,
  Play,
  Pause,
  RotateCcw,
  Trophy,
  Sparkles,
} from "lucide-react";
import type { Lesson, LessonContent, Exercise, UserProgress } from "@shared/schema";

interface LessonWithContent extends Lesson {
  content: LessonContent[];
  exercises: Exercise[];
  progress?: UserProgress;
}

export default function LessonDetail() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showExercises, setShowExercises] = useState(false);
  const [exerciseIndex, setExerciseIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswerChecked, setIsAnswerChecked] = useState(false);
  const [correctAnswers, setCorrectAnswers] = useState(0);

  const { data: lesson, isLoading } = useQuery<LessonWithContent>({
    queryKey: ["/api/lessons", id],
  });

  const updateProgressMutation = useMutation({
    mutationFn: async (data: { lessonId: number; progressPercent: number; status: string }) => {
      return apiRequest("POST", "/api/progress", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/lessons"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
    },
  });

  const submitExerciseMutation = useMutation({
    mutationFn: async (data: { exerciseId: number; answer: string }) => {
      return apiRequest("POST", "/api/exercises/submit", data);
    },
  });

  useEffect(() => {
    if (lesson && !showExercises) {
      const totalSteps = lesson.content.length;
      const progress = Math.round(((currentStep + 1) / totalSteps) * 100);
      updateProgressMutation.mutate({
        lessonId: lesson.id,
        progressPercent: progress,
        status: progress === 100 ? "completed" : "in_progress",
      });
    }
  }, [currentStep, lesson]);

  if (isLoading) {
    return <PageLoader text="Loading lesson..." />;
  }

  if (!lesson) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="py-12 text-center">
            <BookOpen className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
            <h2 className="mb-2 text-xl font-semibold">Lesson not found</h2>
            <p className="mb-4 text-muted-foreground">
              The lesson you're looking for doesn't exist or has been removed.
            </p>
            <Link href="/lessons">
              <Button>Back to Lessons</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const totalSteps = lesson.content.length;
  const currentContent = lesson.content[currentStep];
  const progressPercent = ((currentStep + 1) / totalSteps) * 100;

  const handleNextStep = () => {
    if (currentStep < totalSteps - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      if (lesson.exercises.length > 0) {
        setShowExercises(true);
      } else {
        handleCompleteLesson();
      }
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleCheckAnswer = async () => {
    if (!selectedAnswer) return;
    
    const currentExercise = lesson.exercises[exerciseIndex];
    const isCorrect = selectedAnswer === currentExercise.correctAnswer;
    
    if (isCorrect) {
      setCorrectAnswers(correctAnswers + 1);
    }
    
    setIsAnswerChecked(true);

    await submitExerciseMutation.mutateAsync({
      exerciseId: currentExercise.id,
      answer: selectedAnswer,
    });
  };

  const handleNextExercise = () => {
    if (exerciseIndex < lesson.exercises.length - 1) {
      setExerciseIndex(exerciseIndex + 1);
      setSelectedAnswer(null);
      setIsAnswerChecked(false);
    } else {
      handleCompleteLesson();
    }
  };

  const handleCompleteLesson = () => {
    updateProgressMutation.mutate({
      lessonId: lesson.id,
      progressPercent: 100,
      status: "completed",
    });
    
    toast({
      title: "Lesson Complete!",
      description: `You earned ${lesson.pointsReward} points!`,
    });
    
    navigate("/lessons");
  };

  if (showExercises) {
    const currentExercise = lesson.exercises[exerciseIndex];
    const options = currentExercise.options as string[] || [];
    const exerciseProgress = ((exerciseIndex + 1) / lesson.exercises.length) * 100;

    return (
      <div className="min-h-screen bg-background">
        <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="mx-auto max-w-3xl p-4">
            <div className="mb-3 flex items-center justify-between">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setShowExercises(false);
                  setCurrentStep(totalSteps - 1);
                }}
                data-testid="button-back-to-content"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
              <div className="text-sm text-muted-foreground">
                Exercise {exerciseIndex + 1} of {lesson.exercises.length}
              </div>
            </div>
            <Progress value={exerciseProgress} className="h-2" />
          </div>
        </header>

        <main className="mx-auto max-w-2xl px-4 py-8">
          <Card data-testid="card-exercise">
            <CardHeader>
              <div className="mb-2 flex items-center gap-2">
                <Badge>{currentExercise.type.replace("_", " ")}</Badge>
                <Badge variant="outline">+{currentExercise.points} pts</Badge>
              </div>
              <CardTitle className="text-xl" data-testid="text-question">
                {currentExercise.question}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {currentExercise.audioUrl && (
                <Button
                  variant="outline"
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="w-full"
                  data-testid="button-play-audio"
                >
                  {isPlaying ? (
                    <Pause className="mr-2 h-4 w-4" />
                  ) : (
                    <Volume2 className="mr-2 h-4 w-4" />
                  )}
                  {isPlaying ? "Pause Audio" : "Play Audio"}
                </Button>
              )}

              <div className="space-y-3">
                {options.map((option, idx) => (
                  <button
                    key={idx}
                    onClick={() => !isAnswerChecked && setSelectedAnswer(option)}
                    disabled={isAnswerChecked}
                    className={`w-full rounded-lg border p-4 text-left transition-all ${
                      selectedAnswer === option
                        ? isAnswerChecked
                          ? option === currentExercise.correctAnswer
                            ? "border-primary bg-primary/10"
                            : "border-destructive bg-destructive/10"
                          : "border-primary bg-primary/5"
                        : isAnswerChecked && option === currentExercise.correctAnswer
                        ? "border-primary bg-primary/10"
                        : "hover-elevate"
                    }`}
                    data-testid={`option-${idx}`}
                  >
                    <div className="flex items-center justify-between">
                      <span>{option}</span>
                      {isAnswerChecked && option === currentExercise.correctAnswer && (
                        <CheckCircle className="h-5 w-5 text-primary" />
                      )}
                    </div>
                  </button>
                ))}
              </div>

              {isAnswerChecked && currentExercise.explanation && (
                <div className="rounded-lg border bg-muted p-4">
                  <p className="text-sm font-medium">Explanation:</p>
                  <p className="text-sm text-muted-foreground">
                    {currentExercise.explanation}
                  </p>
                </div>
              )}

              <div className="flex gap-3">
                {!isAnswerChecked ? (
                  <Button
                    className="flex-1"
                    onClick={handleCheckAnswer}
                    disabled={!selectedAnswer}
                    data-testid="button-check-answer"
                  >
                    Check Answer
                  </Button>
                ) : (
                  <Button
                    className="flex-1"
                    onClick={handleNextExercise}
                    data-testid="button-next-exercise"
                  >
                    {exerciseIndex < lesson.exercises.length - 1 ? (
                      <>
                        Next Exercise
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </>
                    ) : (
                      <>
                        Complete Lesson
                        <Trophy className="ml-2 h-4 w-4" />
                      </>
                    )}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          <div className="mt-6 text-center text-sm text-muted-foreground">
            <Sparkles className="mb-2 inline-block h-5 w-5 text-primary" />
            <p>
              {correctAnswers} correct out of {exerciseIndex + (isAnswerChecked ? 1 : 0)} attempted
            </p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="mx-auto max-w-3xl p-4">
          <div className="mb-3 flex items-center justify-between">
            <Link href="/lessons">
              <Button variant="ghost" size="sm" data-testid="button-back-to-lessons">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
            </Link>
            <div className="flex items-center gap-3">
              <Badge variant="outline">{lesson.level}</Badge>
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <Clock className="h-4 w-4" />
                {lesson.estimatedMinutes} min
              </div>
            </div>
          </div>
          <Progress value={progressPercent} className="h-2" />
          <div className="mt-2 text-center text-sm text-muted-foreground">
            Step {currentStep + 1} of {totalSteps}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8">
        <div className="mb-6">
          <h1 className="mb-2 text-2xl font-bold" data-testid="text-lesson-title">
            {lesson.title}
          </h1>
          {lesson.description && (
            <p className="text-muted-foreground">{lesson.description}</p>
          )}
        </div>

        {currentContent && (
          <Card className="mb-8" data-testid="card-lesson-content">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Badge variant="secondary">
                  {currentContent.contentType.charAt(0).toUpperCase() +
                    currentContent.contentType.slice(1)}
                </Badge>
              </div>
              {currentContent.title && (
                <CardTitle>{currentContent.title}</CardTitle>
              )}
            </CardHeader>
            <CardContent className="space-y-4">
              {currentContent.audioUrl && (
                <div className="flex items-center gap-3 rounded-lg border bg-muted p-4">
                  <Button
                    size="icon"
                    variant="default"
                    onClick={() => setIsPlaying(!isPlaying)}
                    data-testid="button-audio-control"
                  >
                    {isPlaying ? (
                      <Pause className="h-4 w-4" />
                    ) : (
                      <Play className="h-4 w-4" />
                    )}
                  </Button>
                  <div className="flex-1">
                    <div className="h-2 rounded-full bg-primary/20">
                      <div
                        className="h-full rounded-full bg-primary transition-all"
                        style={{ width: isPlaying ? "50%" : "0%" }}
                      />
                    </div>
                  </div>
                  <Button size="icon" variant="ghost" data-testid="button-replay">
                    <RotateCcw className="h-4 w-4" />
                  </Button>
                </div>
              )}

              {currentContent.content && (
                <div
                  className="prose prose-sm max-w-none dark:prose-invert"
                  data-testid="text-content"
                >
                  {currentContent.content.split("\n").map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={handlePrevStep}
            disabled={currentStep === 0}
            className="flex-1"
            data-testid="button-prev"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Previous
          </Button>
          <Button
            onClick={handleNextStep}
            className="flex-1"
            data-testid="button-next"
          >
            {currentStep < totalSteps - 1 ? (
              <>
                Next
                <ArrowRight className="ml-2 h-4 w-4" />
              </>
            ) : lesson.exercises.length > 0 ? (
              <>
                Start Exercises
                <Sparkles className="ml-2 h-4 w-4" />
              </>
            ) : (
              <>
                Complete
                <CheckCircle className="ml-2 h-4 w-4" />
              </>
            )}
          </Button>
        </div>

        <div className="mt-8 flex items-center justify-center gap-6 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Star className="h-4 w-4 text-chart-4" />
            <span>+{lesson.pointsReward} points on completion</span>
          </div>
          {lesson.exercises.length > 0 && (
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4" />
              <span>{lesson.exercises.length} exercises</span>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
