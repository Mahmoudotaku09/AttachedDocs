import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageLoader, LoadingSpinner } from "@/components/LoadingSpinner";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";
import {
  Users,
  BookOpen,
  Globe,
  TrendingUp,
  Activity,
  ArrowRight,
  UserPlus,
  PlusCircle,
  Eye,
  Settings,
} from "lucide-react";

interface AdminStats {
  totalUsers: number;
  newUsersToday: number;
  totalLessons: number;
  publishedLessons: number;
  totalLanguages: number;
  activeLanguages: number;
  totalExercises: number;
  dailyActiveUsers: number;
  weeklyStats: { day: string; users: number; lessons: number }[];
  recentUsers: { id: string; email: string; firstName: string; createdAt: string }[];
}

export default function AdminDashboard() {
  const { user } = useAuth();
  
  const { data: stats, isLoading } = useQuery<AdminStats>({
    queryKey: ["/api/admin/stats"],
  });

  if (isLoading) {
    return <PageLoader text="Loading dashboard..." />;
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl" data-testid="text-admin-title">
            Admin Dashboard
          </h1>
          <p className="text-muted-foreground">
            Welcome back, {user?.firstName || "Admin"}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/admin/lessons/new">
            <Button data-testid="button-new-lesson">
              <PlusCircle className="mr-2 h-4 w-4" />
              New Lesson
            </Button>
          </Link>
          <Link href="/admin/settings">
            <Button variant="outline" data-testid="button-settings">
              <Settings className="mr-2 h-4 w-4" />
              Settings
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card data-testid="stat-users">
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-chart-2/10">
              <Users className="h-6 w-6 text-chart-2" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Users</p>
              <p className="text-2xl font-bold">{stats?.totalUsers?.toLocaleString() || 0}</p>
              <p className="text-xs text-primary">+{stats?.newUsersToday || 0} today</p>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="stat-lessons">
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
              <BookOpen className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Lessons</p>
              <p className="text-2xl font-bold">{stats?.totalLessons || 0}</p>
              <p className="text-xs text-muted-foreground">
                {stats?.publishedLessons || 0} published
              </p>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="stat-languages">
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-chart-3/10">
              <Globe className="h-6 w-6 text-chart-3" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Languages</p>
              <p className="text-2xl font-bold">{stats?.totalLanguages || 0}</p>
              <p className="text-xs text-muted-foreground">
                {stats?.activeLanguages || 0} active
              </p>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="stat-active">
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-chart-4/10">
              <Activity className="h-6 w-6 text-chart-4" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Active Today</p>
              <p className="text-2xl font-bold">{stats?.dailyActiveUsers || 0}</p>
              <p className="text-xs text-muted-foreground">users learning</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card data-testid="chart-activity">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Weekly Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              {stats?.weeklyStats && stats.weeklyStats.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.weeklyStats}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis
                      dataKey="day"
                      tick={{ fontSize: 12 }}
                      className="text-muted-foreground"
                    />
                    <YAxis tick={{ fontSize: 12 }} className="text-muted-foreground" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                      }}
                    />
                    <Bar
                      dataKey="users"
                      fill="hsl(var(--chart-2))"
                      radius={[4, 4, 0, 0]}
                      name="Active Users"
                    />
                    <Bar
                      dataKey="lessons"
                      fill="hsl(var(--primary))"
                      radius={[4, 4, 0, 0]}
                      name="Lessons Completed"
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-muted-foreground">
                  No activity data available
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-recent-users">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <UserPlus className="h-5 w-5 text-chart-2" />
                Recent Users
              </CardTitle>
              <Link href="/admin/users">
                <Button variant="ghost" size="sm">
                  View All
                  <ArrowRight className="ml-1 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats?.recentUsers && stats.recentUsers.length > 0 ? (
                stats.recentUsers.slice(0, 5).map((user) => (
                  <div
                    key={user.id}
                    className="flex items-center gap-4 rounded-lg border p-3"
                    data-testid={`user-row-${user.id}`}
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-sm font-medium">
                      {user.firstName?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase() || "U"}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">
                        {user.firstName || user.email?.split("@")[0] || "User"}
                      </p>
                      <p className="text-sm text-muted-foreground">{user.email}</p>
                    </div>
                    <Badge variant="secondary">New</Badge>
                  </div>
                ))
              ) : (
                <p className="py-4 text-center text-sm text-muted-foreground">
                  No recent users
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link href="/admin/users">
          <Card className="cursor-pointer border transition-colors hover-elevate">
            <CardContent className="flex items-center gap-4 p-6">
              <Users className="h-8 w-8 text-chart-2" />
              <div>
                <p className="font-semibold">Manage Users</p>
                <p className="text-sm text-muted-foreground">View and edit users</p>
              </div>
              <ArrowRight className="ml-auto h-5 w-5 text-muted-foreground" />
            </CardContent>
          </Card>
        </Link>

        <Link href="/admin/lessons">
          <Card className="cursor-pointer border transition-colors hover-elevate">
            <CardContent className="flex items-center gap-4 p-6">
              <BookOpen className="h-8 w-8 text-primary" />
              <div>
                <p className="font-semibold">Manage Lessons</p>
                <p className="text-sm text-muted-foreground">Create and edit content</p>
              </div>
              <ArrowRight className="ml-auto h-5 w-5 text-muted-foreground" />
            </CardContent>
          </Card>
        </Link>

        <Link href="/admin/languages">
          <Card className="cursor-pointer border transition-colors hover-elevate">
            <CardContent className="flex items-center gap-4 p-6">
              <Globe className="h-8 w-8 text-chart-3" />
              <div>
                <p className="font-semibold">Languages</p>
                <p className="text-sm text-muted-foreground">Manage available languages</p>
              </div>
              <ArrowRight className="ml-auto h-5 w-5 text-muted-foreground" />
            </CardContent>
          </Card>
        </Link>

        <Link href="/admin/analytics">
          <Card className="cursor-pointer border transition-colors hover-elevate">
            <CardContent className="flex items-center gap-4 p-6">
              <Activity className="h-8 w-8 text-chart-4" />
              <div>
                <p className="font-semibold">Analytics</p>
                <p className="text-sm text-muted-foreground">View detailed reports</p>
              </div>
              <ArrowRight className="ml-auto h-5 w-5 text-muted-foreground" />
            </CardContent>
          </Card>
        </Link>
      </div>
    </div>
  );
}
