import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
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
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Globe,
  Plus,
  Edit,
  MoreVertical,
  BookOpen,
  Users,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Language } from "@shared/schema";

const languageFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  nativeName: z.string().min(1, "Native name is required"),
  code: z.string().min(2).max(10, "Code must be 2-10 characters"),
  flagEmoji: z.string().optional(),
  isActive: z.boolean().default(true),
});

type LanguageFormData = z.infer<typeof languageFormSchema>;

interface LanguageWithStats extends Language {
  lessonCount: number;
  userCount: number;
}

export default function AdminLanguages() {
  const { toast } = useToast();
  const [showDialog, setShowDialog] = useState(false);
  const [editingLanguage, setEditingLanguage] = useState<LanguageWithStats | null>(null);

  const { data: languages, isLoading } = useQuery<LanguageWithStats[]>({
    queryKey: ["/api/admin/languages"],
  });

  const form = useForm<LanguageFormData>({
    resolver: zodResolver(languageFormSchema),
    defaultValues: {
      name: "",
      nativeName: "",
      code: "",
      flagEmoji: "",
      isActive: true,
    },
  });

  const saveMutation = useMutation({
    mutationFn: async (data: LanguageFormData) => {
      if (editingLanguage) {
        return apiRequest("PATCH", `/api/admin/languages/${editingLanguage.id}`, data);
      } else {
        return apiRequest("POST", "/api/admin/languages", data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/languages"] });
      queryClient.invalidateQueries({ queryKey: ["/api/languages"] });
      setShowDialog(false);
      setEditingLanguage(null);
      form.reset();
      toast({
        title: editingLanguage ? "Language updated" : "Language created",
        description: "Your changes have been saved.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save language.",
        variant: "destructive",
      });
    },
  });

  const toggleActiveMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: number; isActive: boolean }) => {
      return apiRequest("PATCH", `/api/admin/languages/${id}`, { isActive });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/languages"] });
      queryClient.invalidateQueries({ queryKey: ["/api/languages"] });
    },
  });

  const openEditDialog = (language: LanguageWithStats) => {
    setEditingLanguage(language);
    form.reset({
      name: language.name,
      nativeName: language.nativeName,
      code: language.code,
      flagEmoji: language.flagEmoji || "",
      isActive: language.isActive ?? true,
    });
    setShowDialog(true);
  };

  const openNewDialog = () => {
    setEditingLanguage(null);
    form.reset({
      name: "",
      nativeName: "",
      code: "",
      flagEmoji: "",
      isActive: true,
    });
    setShowDialog(true);
  };

  const onSubmit = (data: LanguageFormData) => {
    saveMutation.mutate(data);
  };

  if (isLoading) {
    return <PageLoader text="Loading languages..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl" data-testid="text-page-title">
            Language Management
          </h1>
          <p className="text-muted-foreground">{languages?.length || 0} languages configured</p>
        </div>
        <Button onClick={openNewDialog} data-testid="button-add-language">
          <Plus className="mr-2 h-4 w-4" />
          Add Language
        </Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Language</TableHead>
                <TableHead>Code</TableHead>
                <TableHead>Lessons</TableHead>
                <TableHead>Learners</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {languages?.map((language) => (
                <TableRow key={language.id} data-testid={`language-row-${language.id}`}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-lg font-bold text-primary">
                        {language.code.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium">{language.name}</p>
                        <p className="text-sm text-muted-foreground">{language.nativeName}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{language.code}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <BookOpen className="h-4 w-4 text-muted-foreground" />
                      {language.lessonCount || 0}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      {language.userCount || 0}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Switch
                      checked={language.isActive ?? true}
                      onCheckedChange={(checked) =>
                        toggleActiveMutation.mutate({ id: language.id, isActive: checked })
                      }
                      data-testid={`switch-active-${language.id}`}
                    />
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => openEditDialog(language)}>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {languages?.length === 0 && (
            <div className="py-12 text-center">
              <Globe className="mx-auto mb-4 h-12 w-12 text-muted-foreground/50" />
              <p className="mb-4 text-muted-foreground">No languages configured</p>
              <Button onClick={openNewDialog}>
                <Plus className="mr-2 h-4 w-4" />
                Add First Language
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingLanguage ? "Edit Language" : "Add New Language"}
            </DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name (English)</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Spanish" {...field} data-testid="input-name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="nativeName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Native Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Espanol" {...field} data-testid="input-native-name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="code"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Language Code</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g., es"
                          {...field}
                          maxLength={10}
                          data-testid="input-code"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="flagEmoji"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Flag (optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="ES" {...field} data-testid="input-flag" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="isActive"
                render={({ field }) => (
                  <FormItem className="flex items-center justify-between rounded-lg border p-4">
                    <div>
                      <FormLabel className="mb-0">Active</FormLabel>
                      <p className="text-sm text-muted-foreground">
                        Make this language available to learners
                      </p>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        data-testid="switch-active"
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowDialog(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={saveMutation.isPending}>
                  {saveMutation.isPending ? (
                    <LoadingSpinner size="sm" />
                  ) : editingLanguage ? (
                    "Update"
                  ) : (
                    "Create"
                  )}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
