import { useState } from 'react';
import { motion } from 'framer-motion';
import { useCourses, useDeleteCourse } from '@/hooks/useCourses';
import { useLanguages } from '@/hooks/useLanguages';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Loader2, 
  Plus, 
  Trash2, 
  Edit, 
  BookOpen,
  Sparkles,
  FolderOpen,
  GraduationCap,
  Globe
} from 'lucide-react';
import CourseCreationWizard from './CourseCreationWizard';
import ExerciseEditor from './ExerciseEditor';
import AICoursGenerator from './AICoursGenerator';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

type ViewMode = 'list' | 'create' | 'edit-exercises' | 'ai-generate';

export default function CourseStudio() {
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [selectedCourseTitle, setSelectedCourseTitle] = useState<string>('');
  const [courseToDelete, setCourseToDelete] = useState<string | null>(null);

  const { data: courses, isLoading } = useCourses();
  const { data: languages } = useLanguages();
  const deleteCourse = useDeleteCourse();

  const getLanguageName = (code: string) => {
    const lang = languages?.find(l => l.code === code);
    return lang ? `${lang.flag_emoji || '🌍'} ${lang.name}` : code;
  };

  const handleCreateSuccess = (courseId: string) => {
    setSelectedCourseId(courseId);
    const course = courses?.find(c => c.id === courseId);
    setSelectedCourseTitle(course?.title || 'Nouveau cours');
    setViewMode('edit-exercises');
  };

  const handleEditExercises = (courseId: string, courseTitle: string) => {
    setSelectedCourseId(courseId);
    setSelectedCourseTitle(courseTitle);
    setViewMode('edit-exercises');
  };

  const handleDeleteCourse = async () => {
    if (courseToDelete) {
      await deleteCourse.mutateAsync(courseToDelete);
      setCourseToDelete(null);
    }
  };

  const handleAISuccess = () => {
    setViewMode('list');
  };

  // Course Creation Wizard View
  if (viewMode === 'create') {
    return (
      <CourseCreationWizard 
        onSuccess={handleCreateSuccess}
        onCancel={() => setViewMode('list')}
      />
    );
  }

  // Exercise Editor View
  if (viewMode === 'edit-exercises' && selectedCourseId) {
    return (
      <ExerciseEditor 
        courseId={selectedCourseId}
        courseTitle={selectedCourseTitle}
        onBack={() => {
          setViewMode('list');
          setSelectedCourseId(null);
        }}
      />
    );
  }

  // AI Generation View
  if (viewMode === 'ai-generate') {
    return (
      <div className="space-y-4">
        <Button variant="outline" onClick={() => setViewMode('list')} className="mb-4">
          ← Retour à la liste
        </Button>
        <AICoursGenerator onSuccess={handleAISuccess} />
      </div>
    );
  }

  // Main List View
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-primary" />
            Studio de Cours
          </h2>
          <p className="text-muted-foreground">
            Créez et gérez vos cours et exercices
          </p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            onClick={() => setViewMode('ai-generate')}
            className="gap-2"
          >
            <Sparkles className="w-4 h-4" />
            Génération IA
          </Button>
          <Button 
            variant="gradient" 
            onClick={() => setViewMode('create')}
            className="gap-2"
          >
            <Plus className="w-4 h-4" />
            Nouveau cours
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-primary/10 to-primary/5">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-primary/20 rounded-xl">
                <FolderOpen className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{courses?.length || 0}</p>
                <p className="text-sm text-muted-foreground">Cours total</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-accent/10 to-accent/5">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-accent/20 rounded-xl">
                <Globe className="w-6 h-6 text-accent" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {new Set(courses?.map(c => c.language_code)).size || 0}
                </p>
                <p className="text-sm text-muted-foreground">Langues</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-orange-500/10 to-orange-500/5">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-orange-500/20 rounded-xl">
                <GraduationCap className="w-6 h-6 text-orange-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {courses?.filter(c => c.level === 'débutant').length || 0}
                </p>
                <p className="text-sm text-muted-foreground">Cours débutant</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Courses List */}
      <Card>
        <CardHeader>
          <CardTitle>Tous les cours</CardTitle>
          <CardDescription>
            Cliquez sur un cours pour gérer ses exercices
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : courses?.length === 0 ? (
            <div className="text-center py-12">
              <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground mb-4">
                Aucun cours trouvé. Créez votre premier cours !
              </p>
              <Button onClick={() => setViewMode('create')} variant="outline">
                <Plus className="w-4 h-4 mr-2" />
                Créer un cours
              </Button>
            </div>
          ) : (
            <div className="grid gap-4">
              {courses?.map((course, index) => (
                <motion.div
                  key={course.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <div 
                    className="p-4 rounded-xl border hover:border-primary/50 hover:bg-accent/50 transition-all cursor-pointer group"
                    onClick={() => handleEditExercises(course.id, course.title)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                          <BookOpen className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                          <h3 className="font-semibold group-hover:text-primary transition-colors">
                            {course.title}
                          </h3>
                          <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
                            <span className="flex items-center gap-1">
                              {getLanguageName(course.source_language || 'fr')} → {getLanguageName(course.language_code)}
                            </span>
                            <span className="px-2 py-0.5 bg-muted rounded-full text-xs capitalize">
                              {course.level}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEditExercises(course.id, course.title);
                          }}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:text-destructive hover:bg-destructive/10"
                          onClick={(e) => {
                            e.stopPropagation();
                            setCourseToDelete(course.id);
                          }}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!courseToDelete} onOpenChange={() => setCourseToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer ce cours ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible. Toutes les leçons et exercices associés seront également supprimés.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteCourse}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteCourse.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                'Supprimer'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
