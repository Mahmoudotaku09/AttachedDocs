import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageLoader, LoadingSpinner } from "@/components/LoadingSpinner";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Globe,
  CheckCircle,
  BookOpen,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import type { Language, UserLanguage } from "@shared/schema";

interface LanguageWithStatus extends Language {
  isSelected: boolean;
  lessonCount: number;
}

export default function Languages() {
  const { user } = useAuth();
  const { toast } = useToast();

  const { data: languages, isLoading } = useQuery<LanguageWithStatus[]>({
    queryKey: ["/api/languages/with-status"],
  });

  const selectMutation = useMutation({
    mutationFn: async (languageId: number) => {
      return apiRequest("POST", "/api/user/languages", { languageId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/languages"] });
      queryClient.invalidateQueries({ queryKey: ["/api/languages/with-status"] });
      toast({
        title: "Language added!",
        description: "You can now access lessons for this language.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add language. Please try again.",
        variant: "destructive",
      });
    },
  });

  const unselectMutation = useMutation({
    mutationFn: async (languageId: number) => {
      return apiRequest("DELETE", `/api/user/languages/${languageId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/languages"] });
      queryClient.invalidateQueries({ queryKey: ["/api/languages/with-status"] });
      toast({
        title: "Language removed",
        description: "You can add it back anytime.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to remove language. Please try again.",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return <PageLoader text="Loading languages..." />;
  }

  const selectedLanguages = languages?.filter((l) => l.isSelected) || [];
  const availableLanguages = languages?.filter((l) => !l.isSelected) || [];

  return (
    <div className="min-h-screen p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-5xl space-y-8">
        <div className="text-center">
          <div className="mb-4 inline-flex items-center justify-center gap-2 rounded-full border bg-card px-4 py-1.5">
            <Globe className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">Language Selection</span>
          </div>
          <h1 className="mb-3 text-3xl font-bold sm:text-4xl" data-testid="text-page-title">
            Choose Your Languages
          </h1>
          <p className="mx-auto max-w-xl text-muted-foreground">
            Select the languages you want to learn. You can learn multiple languages at once!
          </p>
        </div>

        {selectedLanguages.length > 0 && (
          <div>
            <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold">
              <Sparkles className="h-5 w-5 text-primary" />
              Your Languages
              <Badge variant="secondary">{selectedLanguages.length}</Badge>
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {selectedLanguages.map((language) => (
                <Card
                  key={language.id}
                  className="relative border-primary/20 bg-primary/5"
                  data-testid={`card-selected-language-${language.id}`}
                >
                  <div className="absolute right-3 top-3">
                    <CheckCircle className="h-5 w-5 text-primary" />
                  </div>
                  <CardContent className="p-6">
                    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary text-2xl font-bold text-primary-foreground">
                      {language.code.slice(0, 2).toUpperCase()}
                    </div>
                    <h3 className="mb-1 text-xl font-semibold">{language.name}</h3>
                    <p className="mb-3 text-sm text-muted-foreground">{language.nativeName}</p>
                    <div className="mb-4 flex items-center gap-2 text-sm">
                      <BookOpen className="h-4 w-4 text-muted-foreground" />
                      <span>{language.lessonCount} lessons available</span>
                    </div>
                    <div className="flex gap-2">
                      <Link href={`/lessons?language=${language.id}`}>
                        <Button className="flex-1" data-testid={`button-start-${language.id}`}>
                          Start Learning
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                      </Link>
                      <Button
                        variant="outline"
                        onClick={() => unselectMutation.mutate(language.id)}
                        disabled={unselectMutation.isPending}
                        data-testid={`button-remove-${language.id}`}
                      >
                        Remove
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        <div>
          <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold">
            <Globe className="h-5 w-5" />
            Available Languages
          </h2>
          {availableLanguages.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {availableLanguages.map((language) => (
                <Card
                  key={language.id}
                  className="border hover-elevate"
                  data-testid={`card-available-language-${language.id}`}
                >
                  <CardContent className="p-6">
                    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted text-2xl font-bold">
                      {language.code.slice(0, 2).toUpperCase()}
                    </div>
                    <h3 className="mb-1 text-xl font-semibold">{language.name}</h3>
                    <p className="mb-3 text-sm text-muted-foreground">{language.nativeName}</p>
                    <div className="mb-4 flex items-center gap-2 text-sm text-muted-foreground">
                      <BookOpen className="h-4 w-4" />
                      <span>{language.lessonCount} lessons available</span>
                    </div>
                    <Button
                      className="w-full"
                      variant="outline"
                      onClick={() => selectMutation.mutate(language.id)}
                      disabled={selectMutation.isPending}
                      data-testid={`button-add-${language.id}`}
                    >
                      {selectMutation.isPending ? (
                        <LoadingSpinner size="sm" />
                      ) : (
                        <>
                          Add Language
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="border-dashed">
              <CardContent className="py-12 text-center">
                <Globe className="mx-auto mb-4 h-12 w-12 text-muted-foreground/50" />
                <p className="text-muted-foreground">
                  You've added all available languages!
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
