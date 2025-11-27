import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ThemeToggle } from "@/components/ThemeToggle";
import {
  BookOpen,
  Trophy,
  Zap,
  Globe,
  CheckCircle,
  ArrowRight,
  MessageCircle,
  BarChart3,
  Sparkles,
} from "lucide-react";

const languages = [
  { name: "English", nativeName: "English", flag: "EN" },
  { name: "Spanish", nativeName: "Espanol", flag: "ES" },
  { name: "French", nativeName: "Francais", flag: "FR" },
  { name: "German", nativeName: "Deutsch", flag: "DE" },
  { name: "Arabic", nativeName: "العربية", flag: "AR" },
  { name: "Japanese", nativeName: "日本語", flag: "JP" },
];

const features = [
  {
    icon: BookOpen,
    title: "Interactive Lessons",
    description: "Engaging content with audio, text, and visual learning materials",
  },
  {
    icon: Zap,
    title: "Quick Exercises",
    description: "Practice with quizzes, fill-in-the-blank, and matching games",
  },
  {
    icon: Trophy,
    title: "Achievements & Rewards",
    description: "Earn points, badges, and track your learning streaks",
  },
  {
    icon: BarChart3,
    title: "Progress Tracking",
    description: "Monitor your improvement with detailed analytics",
  },
  {
    icon: MessageCircle,
    title: "Real Conversations",
    description: "Learn practical phrases for everyday situations",
  },
  {
    icon: Globe,
    title: "Multiple Languages",
    description: "Choose from 6+ languages to learn at your own pace",
  },
];

const levels = ["A1", "A2", "B1", "B2", "C1", "C2"];

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Globe className="h-5 w-5" />
            </div>
            <span className="text-xl font-bold" data-testid="text-logo">
              LinguaLearn
            </span>
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <a href="/api/login">
              <Button data-testid="button-login">
                Get Started
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </a>
          </div>
        </div>
      </header>

      <main>
        <section className="relative overflow-hidden py-20 sm:py-32">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/10" />
          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border bg-card px-4 py-1.5">
                <Sparkles className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium">Start learning today for free</span>
              </div>
              <h1 className="mb-6 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl" data-testid="text-hero-title">
                Master Any Language with{" "}
                <span className="text-primary">Interactive Learning</span>
              </h1>
              <p className="mb-10 text-lg text-muted-foreground sm:text-xl" data-testid="text-hero-description">
                Learn through engaging lessons, practice with interactive exercises,
                and track your progress with our gamified approach to language learning.
              </p>
              <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
                <a href="/api/login">
                  <Button size="lg" className="px-8 py-6 text-lg" data-testid="button-start-learning">
                    Start Learning Free
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </a>
                <Button size="lg" variant="outline" className="px-8 py-6 text-lg" data-testid="button-learn-more">
                  Learn More
                </Button>
              </div>
            </div>

            <div className="mt-16 grid grid-cols-3 gap-4 sm:grid-cols-6">
              {languages.map((lang) => (
                <div
                  key={lang.name}
                  className="flex flex-col items-center gap-2 rounded-xl border bg-card p-4 transition-all hover-elevate"
                  data-testid={`card-language-${lang.flag.toLowerCase()}`}
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-lg font-bold text-primary">
                    {lang.flag}
                  </div>
                  <span className="text-sm font-medium">{lang.name}</span>
                  <span className="text-xs text-muted-foreground">{lang.nativeName}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-y bg-card py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-12 text-center">
              <h2 className="mb-4 text-3xl font-bold sm:text-4xl" data-testid="text-features-title">
                Everything you need to succeed
              </h2>
              <p className="mx-auto max-w-2xl text-muted-foreground">
                Our platform combines proven learning methods with modern technology
                to help you achieve fluency faster.
              </p>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feature, index) => (
                <Card key={index} className="border hover-elevate" data-testid={`card-feature-${index}`}>
                  <CardContent className="p-6">
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                      <feature.icon className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="mb-2 text-lg font-semibold">{feature.title}</h3>
                    <p className="text-sm text-muted-foreground">{feature.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-12 text-center">
              <h2 className="mb-4 text-3xl font-bold sm:text-4xl" data-testid="text-levels-title">
                Structured Learning Path
              </h2>
              <p className="mx-auto max-w-2xl text-muted-foreground">
                Progress through internationally recognized CEFR levels from beginner to advanced.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
              {levels.map((level, index) => (
                <Card
                  key={level}
                  className="border text-center hover-elevate"
                  data-testid={`card-level-${level.toLowerCase()}`}
                >
                  <CardContent className="p-6">
                    <div className="mb-3 inline-flex h-14 w-14 items-center justify-center rounded-full bg-primary text-xl font-bold text-primary-foreground">
                      {level}
                    </div>
                    <h3 className="mb-1 font-semibold">
                      {index < 2 ? "Beginner" : index < 4 ? "Intermediate" : "Advanced"}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      {index < 2
                        ? "Basic phrases & vocabulary"
                        : index < 4
                        ? "Complex conversations"
                        : "Near-native fluency"}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="border-t bg-card py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="mb-4 text-3xl font-bold sm:text-4xl" data-testid="text-cta-title">
                Ready to start your language journey?
              </h2>
              <p className="mb-8 text-muted-foreground">
                Join thousands of learners who are already on their path to fluency.
              </p>
              <a href="/api/login">
                <Button size="lg" className="px-8 py-6 text-lg" data-testid="button-cta-start">
                  Start Learning Now
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </a>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-primary" />
                  <span>Free to start</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-primary" />
                  <span>No credit card required</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-primary" />
                  <span>Learn at your own pace</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="flex items-center gap-2">
              <Globe className="h-5 w-5 text-primary" />
              <span className="font-semibold">LinguaLearn</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Interactive language learning platform
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
