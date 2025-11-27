import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { PageLoader, LoadingSpinner } from "@/components/LoadingSpinner";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ArrowLeft,
  Save,
  Plus,
  Trash2,
  GripVertical,
  BookOpen,
  FileText,
  Volume2,
  HelpCircle,
  Eye,
} from "lucide-react";
import type { Lesson, Language, LessonContent, Exercise } from "@shared/schema";

const lessonFormSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  languageId: z.number().min(1, "Language is required"),
  level: z.string().min(1, "Level is required"),
  estimatedMinutes: z.number().min(1).default(15),
  pointsReward: z.number().min(0).default(10),
  isPublished: z.boolean().default(false),
});

type LessonFormData = z.infer<typeof lessonFormSchema>;

interface LessonWithDetails extends Lesson {
  content: LessonContent[];
  exercises: Exercise[];
}

const levels = ["A1", "A2", "B1", "B2", "C1", "C2"];

export default function AdminLessonEditor() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const isNew = id === "new";

  const { data: lesson, isLoading: lessonLoading } = useQuery<LessonWithDetails>({
    queryKey: ["/api/admin/lessons", id],
    enabled: !isNew,
  });

  const { data: languages } = useQuery<Language[]>({
    queryKey: ["/api/languages"],
  });

  const form = useForm<LessonFormData>({
    resolver: zodResolver(lessonFormSchema),
    defaultValues: {
      title: "",
      description: "",
      languageId: 0,
      level: "A1",
      estimatedMinutes: 15,
      pointsReward: 10,
      isPublished: false,
    },
  });

  useEffect(() => {
    if (lesson) {
      form.reset({
        title: lesson.title,
        description: lesson.description || "",
        languageId: lesson.languageId,
        level: lesson.level,
        estimatedMinutes: lesson.estimatedMinutes || 15,
        pointsReward: lesson.pointsReward || 10,
        isPublished: lesson.isPublished || false,
      });
    }
  }, [lesson, form]);

  const saveMutation = useMutation({
    mutationFn: async (data: LessonFormData) => {
      if (isNew) {
        return apiRequest("POST", "/api/admin/lessons", data);
      } else {
        return apiRequest("PATCH", `/api/admin/lessons/${id}`, data);
      }
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/lessons"] });
      toast({
        title: isNew ? "Lesson created" : "Lesson updated",
        description: "Your changes have been saved.",
      });
      if (isNew && data.id) {
        navigate(`/admin/lessons/${data.id}`);
      }
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save lesson.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: LessonFormData) => {
    saveMutation.mutate(data);
  };

  if (!isNew && lessonLoading) {
    return <PageLoader text="Loading lesson..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/admin/lessons")}
            data-testid="button-back"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold" data-testid="text-page-title">
              {isNew ? "Create New Lesson" : "Edit Lesson"}
            </h1>
            <p className="text-muted-foreground">
              {isNew ? "Fill in the details below" : `Editing: ${lesson?.title}`}
            </p>
          </div>
        </div>
        <div className="flex gap-3">
          {!isNew && (
            <Button
              variant="outline"
              onClick={() => navigate(`/lesson/${id}`)}
              data-testid="button-preview"
            >
              <Eye className="mr-2 h-4 w-4" />
              Preview
            </Button>
          )}
          <Button
            onClick={form.handleSubmit(onSubmit)}
            disabled={saveMutation.isPending}
            data-testid="button-save"
          >
            {saveMutation.isPending ? (
              <LoadingSpinner size="sm" />
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Save
              </>
            )}
          </Button>
        </div>
      </div>

      <Tabs defaultValue="details">
        <TabsList>
          <TabsTrigger value="details" data-testid="tab-details">
            <BookOpen className="mr-2 h-4 w-4" />
            Details
          </TabsTrigger>
          <TabsTrigger value="content" disabled={isNew} data-testid="tab-content">
            <FileText className="mr-2 h-4 w-4" />
            Content
            {lesson?.content && (
              <Badge variant="secondary" className="ml-2">
                {lesson.content.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="exercises" disabled={isNew} data-testid="tab-exercises">
            <HelpCircle className="mr-2 h-4 w-4" />
            Exercises
            {lesson?.exercises && (
              <Badge variant="secondary" className="ml-2">
                {lesson.exercises.length}
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="details" className="mt-6">
          <Card>
            <CardContent className="pt-6">
              <Form {...form}>
                <form className="space-y-6">
                  <div className="grid gap-6 sm:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="title"
                      render={({ field }) => (
                        <FormItem className="sm:col-span-2">
                          <FormLabel>Lesson Title</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="e.g., Basic Greetings"
                              {...field}
                              data-testid="input-title"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem className="sm:col-span-2">
                          <FormLabel>Description</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="Brief description of the lesson"
                              className="min-h-[100px]"
                              {...field}
                              data-testid="input-description"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="languageId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Language</FormLabel>
                          <Select
                            value={field.value?.toString()}
                            onValueChange={(v) => field.onChange(parseInt(v))}
                          >
                            <FormControl>
                              <SelectTrigger data-testid="select-language">
                                <SelectValue placeholder="Select language" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {languages?.map((lang) => (
                                <SelectItem key={lang.id} value={lang.id.toString()}>
                                  {lang.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="level"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Level</FormLabel>
                          <Select value={field.value} onValueChange={field.onChange}>
                            <FormControl>
                              <SelectTrigger data-testid="select-level">
                                <SelectValue placeholder="Select level" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {levels.map((level) => (
                                <SelectItem key={level} value={level}>
                                  {level} -{" "}
                                  {level.startsWith("A")
                                    ? "Beginner"
                                    : level.startsWith("B")
                                    ? "Intermediate"
                                    : "Advanced"}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="estimatedMinutes"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Estimated Duration (minutes)</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              min="1"
                              {...field}
                              onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                              data-testid="input-duration"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="pointsReward"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Points Reward</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              min="0"
                              {...field}
                              onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                              data-testid="input-points"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="isPublished"
                      render={({ field }) => (
                        <FormItem className="flex items-center justify-between rounded-lg border p-4 sm:col-span-2">
                          <div>
                            <FormLabel className="mb-0">Publish Lesson</FormLabel>
                            <p className="text-sm text-muted-foreground">
                              Make this lesson visible to students
                            </p>
                          </div>
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              data-testid="switch-publish"
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="content" className="mt-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Lesson Content</CardTitle>
                <Button size="sm" data-testid="button-add-content">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Content Block
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {lesson?.content && lesson.content.length > 0 ? (
                <div className="space-y-4">
                  {lesson.content.map((block, index) => (
                    <div
                      key={block.id}
                      className="flex items-start gap-4 rounded-lg border p-4"
                    >
                      <GripVertical className="h-5 w-5 cursor-grab text-muted-foreground" />
                      <div className="flex-1">
                        <div className="mb-2 flex items-center gap-2">
                          <Badge variant="secondary">{block.contentType}</Badge>
                          {block.title && <span className="font-medium">{block.title}</span>}
                        </div>
                        {block.content && (
                          <p className="line-clamp-2 text-sm text-muted-foreground">
                            {block.content}
                          </p>
                        )}
                        {block.audioUrl && (
                          <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                            <Volume2 className="h-4 w-4" />
                            Audio attached
                          </div>
                        )}
                      </div>
                      <Button variant="ghost" size="icon">
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-12 text-center">
                  <FileText className="mx-auto mb-4 h-12 w-12 text-muted-foreground/50" />
                  <p className="mb-4 text-muted-foreground">No content blocks yet</p>
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Add First Content Block
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="exercises" className="mt-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Exercises</CardTitle>
                <Button size="sm" data-testid="button-add-exercise">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Exercise
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {lesson?.exercises && lesson.exercises.length > 0 ? (
                <div className="space-y-4">
                  {lesson.exercises.map((exercise, index) => (
                    <div
                      key={exercise.id}
                      className="flex items-start gap-4 rounded-lg border p-4"
                    >
                      <GripVertical className="h-5 w-5 cursor-grab text-muted-foreground" />
                      <div className="flex-1">
                        <div className="mb-2 flex items-center gap-2">
                          <Badge>{exercise.type}</Badge>
                          <Badge variant="outline">+{exercise.points} pts</Badge>
                        </div>
                        <p className="font-medium">{exercise.question}</p>
                      </div>
                      <Button variant="ghost" size="icon">
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-12 text-center">
                  <HelpCircle className="mx-auto mb-4 h-12 w-12 text-muted-foreground/50" />
                  <p className="mb-4 text-muted-foreground">No exercises yet</p>
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Add First Exercise
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
