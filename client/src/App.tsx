import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useAuth } from "@/hooks/useAuth";
import { PageLoader } from "@/components/LoadingSpinner";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { StudentSidebar } from "@/components/StudentSidebar";
import { AdminSidebar } from "@/components/AdminSidebar";

import Landing from "@/pages/Landing";
import Home from "@/pages/Home";
import Languages from "@/pages/Languages";
import Lessons from "@/pages/Lessons";
import LessonDetail from "@/pages/LessonDetail";
import Progress from "@/pages/Progress";
import Achievements from "@/pages/Achievements";
import NotFound from "@/pages/not-found";

import AdminDashboard from "@/pages/admin/AdminDashboard";
import AdminUsers from "@/pages/admin/AdminUsers";
import AdminLessons from "@/pages/admin/AdminLessons";
import AdminLessonEditor from "@/pages/admin/AdminLessonEditor";
import AdminLanguages from "@/pages/admin/AdminLanguages";
import AIAssistant from "@/pages/AIAssistant";

function StudentRouter() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/languages" component={Languages} />
      <Route path="/lessons" component={Lessons} />
      <Route path="/lesson/:id" component={LessonDetail} />
      <Route path="/progress" component={Progress} />
      <Route path="/achievements" component={Achievements} />
      <Route path="/ai-assistant" component={AIAssistant} />
      <Route component={NotFound} />
    </Switch>
  );
}

function AdminRouter() {
  return (
    <Switch>
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/admin/users" component={AdminUsers} />
      <Route path="/admin/lessons" component={AdminLessons} />
      <Route path="/admin/lessons/:id" component={AdminLessonEditor} />
      <Route path="/admin/languages" component={AdminLanguages} />
      <Route path="/admin/analytics" component={AdminDashboard} />
      <Route path="/admin/settings" component={AdminDashboard} />
      <Route component={NotFound} />
    </Switch>
  );
}

function StudentLayout() {
  const sidebarStyle = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  } as React.CSSProperties;

  return (
    <SidebarProvider style={sidebarStyle}>
      <div className="flex min-h-screen w-full">
        <StudentSidebar />
        <div className="flex flex-1 flex-col">
          <header className="sticky top-0 z-40 flex h-14 items-center justify-between gap-4 border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
            <ThemeToggle />
          </header>
          <main className="flex-1 overflow-auto">
            <StudentRouter />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function AdminLayout() {
  const sidebarStyle = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  } as React.CSSProperties;

  return (
    <SidebarProvider style={sidebarStyle}>
      <div className="flex min-h-screen w-full">
        <AdminSidebar />
        <div className="flex flex-1 flex-col">
          <header className="sticky top-0 z-40 flex h-14 items-center justify-between gap-4 border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
            <ThemeToggle />
          </header>
          <main className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
            <AdminRouter />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function AppRouter() {
  const { isAuthenticated, isLoading } = useAuth();
  const [location] = useLocation();

  if (isLoading) {
    return <PageLoader text="Loading..." />;
  }

  if (!isAuthenticated) {
    return <Landing />;
  }

  const isAdminRoute = location.startsWith("/admin");

  if (isAdminRoute) {
    return <AdminLayout />;
  }

  return <StudentLayout />;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <AppRouter />
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
