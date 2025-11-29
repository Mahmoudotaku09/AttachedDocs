
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  BookOpen,
  Sparkles,
  BrainCircuit,
  FileText,
  Languages,
  Loader2,
} from "lucide-react";

export default function AIAssistant() {
  const { toast } = useToast();
  const [storyText, setStoryText] = useState("");
  const [words, setWords] = useState("");
  const [generatedStory, setGeneratedStory] = useState("");
  const [analysis, setAnalysis] = useState<any>(null);
  const [exercises, setExercises] = useState<any[]>([]);
  const [wordToExplain, setWordToExplain] = useState("");
  const [explanation, setExplanation] = useState("");

  const analyzeStoryMutation = useMutation({
    mutationFn: async (data: { text: string; language: string }) => {
      return apiRequest("POST", "/api/gemini/analyze-story", data);
    },
    onSuccess: (data) => {
      setAnalysis(data);
      toast({
        title: "Story Analyzed!",
        description: "Check the results below.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to analyze story. Make sure GEMINI_API_KEY is set in Secrets.",
        variant: "destructive",
      });
    },
  });

  const generateStoryMutation = useMutation({
    mutationFn: async (data: { words: string[]; language: string; level: string; theme?: string }) => {
      return apiRequest("POST", "/api/gemini/generate-story", data);
    },
    onSuccess: (data) => {
      setGeneratedStory(data.story);
      toast({
        title: "Story Generated!",
        description: "Your custom story is ready.",
      });
    },
  });

  const createExercisesMutation = useMutation({
    mutationFn: async (data: { words: any[] }) => {
      return apiRequest("POST", "/api/gemini/memorization-exercises", data);
    },
    onSuccess: (data) => {
      setExercises(data);
      toast({
        title: "Exercises Created!",
        description: `Generated ${data.length} memorization exercises.`,
      });
    },
  });

  const explainWordMutation = useMutation({
    mutationFn: async (data: { word: string; language: string }) => {
      return apiRequest("POST", "/api/gemini/explain-word", data);
    },
    onSuccess: (data) => {
      setExplanation(data.explanation);
    },
  });

  const handleAnalyzeStory = () => {
    if (!storyText.trim()) {
      toast({
        title: "Error",
        description: "Please enter a story to analyze.",
        variant: "destructive",
      });
      return;
    }
    analyzeStoryMutation.mutate({ text: storyText, language: "English" });
  };

  const handleGenerateStory = () => {
    const wordList = words.split(",").map(w => w.trim()).filter(w => w);
    if (wordList.length === 0) {
      toast({
        title: "Error",
        description: "Please enter at least one word.",
        variant: "destructive",
      });
      return;
    }
    generateStoryMutation.mutate({
      words: wordList,
      language: "English",
      level: "A2",
    });
  };

  const handleCreateExercises = () => {
    if (!analysis?.words || analysis.words.length === 0) {
      toast({
        title: "Error",
        description: "Please analyze a story first to extract words.",
        variant: "destructive",
      });
      return;
    }
    createExercisesMutation.mutate({ words: analysis.words });
  };

  const handleExplainWord = () => {
    if (!wordToExplain.trim()) return;
    explainWordMutation.mutate({ word: wordToExplain, language: "English" });
  };

  return (
    <div className="min-h-screen p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl flex items-center gap-2">
            <BrainCircuit className="h-8 w-8 text-primary" />
            AI Learning Assistant
          </h1>
          <p className="text-muted-foreground">
            Powered by Google Gemini - Generate stories, analyze vocabulary, and create exercises
          </p>
        </div>

        <Tabs defaultValue="analyze" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="analyze">
              <FileText className="mr-2 h-4 w-4" />
              Analyze Story
            </TabsTrigger>
            <TabsTrigger value="generate">
              <Sparkles className="mr-2 h-4 w-4" />
              Generate Story
            </TabsTrigger>
            <TabsTrigger value="exercises">
              <BookOpen className="mr-2 h-4 w-4" />
              Exercises
            </TabsTrigger>
            <TabsTrigger value="explain">
              <Languages className="mr-2 h-4 w-4" />
              Explain Word
            </TabsTrigger>
          </TabsList>

          <TabsContent value="analyze" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Analyze Story</CardTitle>
                <CardDescription>
                  Paste a story to extract vocabulary, grammar points, and difficulty level
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  placeholder="Paste your English story here..."
                  value={storyText}
                  onChange={(e) => setStoryText(e.target.value)}
                  rows={10}
                  className="font-mono"
                />
                <Button
                  onClick={handleAnalyzeStory}
                  disabled={analyzeStoryMutation.isPending}
                >
                  {analyzeStoryMutation.isPending && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Analyze with AI
                </Button>

                {analysis && (
                  <div className="space-y-4 mt-6">
                    <div>
                      <h3 className="font-semibold mb-2">Level: {analysis.level}</h3>
                      <p className="text-sm text-muted-foreground">{analysis.summary}</p>
                    </div>

                    <div>
                      <h3 className="font-semibold mb-2">Vocabulary ({analysis.words?.length || 0} words)</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {analysis.words?.map((word: any, idx: number) => (
                          <div key={idx} className="border rounded p-3">
                            <div className="font-medium">{word.word}</div>
                            <div className="text-sm text-muted-foreground">
                              {word.translation}
                            </div>
                            {word.definition && (
                              <div className="text-xs mt-1">{word.definition}</div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {analysis.grammar && analysis.grammar.length > 0 && (
                      <div>
                        <h3 className="font-semibold mb-2">Grammar Points</h3>
                        <div className="flex flex-wrap gap-2">
                          {analysis.grammar.map((point: string, idx: number) => (
                            <Badge key={idx} variant="secondary">{point}</Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="generate" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Generate Custom Story</CardTitle>
                <CardDescription>
                  Enter words separated by commas, and AI will create a story using them
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Input
                  placeholder="e.g., market, friend, happy, book, coffee"
                  value={words}
                  onChange={(e) => setWords(e.target.value)}
                />
                <Button
                  onClick={handleGenerateStory}
                  disabled={generateStoryMutation.isPending}
                >
                  {generateStoryMutation.isPending && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Generate Story
                </Button>

                {generatedStory && (
                  <div className="mt-6 p-4 border rounded-lg bg-muted/50">
                    <h3 className="font-semibold mb-3">Generated Story:</h3>
                    <div className="prose prose-sm max-w-none whitespace-pre-wrap">
                      {generatedStory}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="exercises" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Memorization Exercises</CardTitle>
                <CardDescription>
                  Create exercises from analyzed vocabulary for better retention
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button
                  onClick={handleCreateExercises}
                  disabled={createExercisesMutation.isPending || !analysis}
                >
                  {createExercisesMutation.isPending && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Create Exercises
                </Button>

                {exercises.length > 0 && (
                  <div className="space-y-4 mt-6">
                    {exercises.map((exercise, idx) => (
                      <div key={idx} className="border rounded-lg p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge>{exercise.type}</Badge>
                        </div>
                        <h4 className="font-medium mb-2">{exercise.question}</h4>
                        {exercise.options && (
                          <div className="space-y-2">
                            {exercise.options.map((option: string, optIdx: number) => (
                              <div
                                key={optIdx}
                                className={`p-2 border rounded ${
                                  option === exercise.correctAnswer
                                    ? "border-primary bg-primary/10"
                                    : ""
                                }`}
                              >
                                {option}
                              </div>
                            ))}
                          </div>
                        )}
                        {exercise.explanation && (
                          <p className="text-sm text-muted-foreground mt-2">
                            💡 {exercise.explanation}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="explain" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Word Explanation</CardTitle>
                <CardDescription>
                  Get detailed explanations, translations, and usage examples for any word
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    placeholder="Enter a word to explain..."
                    value={wordToExplain}
                    onChange={(e) => setWordToExplain(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleExplainWord()}
                  />
                  <Button
                    onClick={handleExplainWord}
                    disabled={explainWordMutation.isPending}
                  >
                    {explainWordMutation.isPending && (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}
                    Explain
                  </Button>
                </div>

                {explanation && (
                  <div className="mt-6 p-4 border rounded-lg bg-muted/50">
                    <div className="prose prose-sm max-w-none whitespace-pre-wrap">
                      {explanation}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
