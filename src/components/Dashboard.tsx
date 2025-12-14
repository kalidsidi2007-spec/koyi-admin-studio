import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Languages, BookOpen, GraduationCap, LogOut, Plus, Menu } from 'lucide-react';
import CoursesList from './CoursesList';
import CourseForm from './CourseForm';
import LessonEditor from './LessonEditor';

type View = 'courses' | 'new-course' | 'lesson-editor';

export default function Dashboard() {
  const { user, signOut } = useAuth();
  const [currentView, setCurrentView] = useState<View>('courses');
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleEditLesson = (courseId: string, lessonId: string) => {
    setSelectedCourseId(courseId);
    setSelectedLessonId(lessonId);
    setCurrentView('lesson-editor');
  };

  return (
    <div className="min-h-screen flex bg-background">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-0'} transition-all duration-300 bg-sidebar border-r border-sidebar-border overflow-hidden`}>
        <div className="p-6 h-full flex flex-col">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center">
              <Languages className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="font-bold text-lg text-sidebar-foreground">Koyi</h1>
              <p className="text-xs text-muted-foreground">Admin</p>
            </div>
          </div>

          {/* Navigation */}
          <nav className="space-y-2 flex-1">
            <Button
              variant={currentView === 'courses' ? 'secondary' : 'ghost'}
              className="w-full justify-start"
              onClick={() => setCurrentView('courses')}
            >
              <BookOpen className="w-4 h-4" />
              Mes Cours
            </Button>
            <Button
              variant={currentView === 'new-course' ? 'secondary' : 'ghost'}
              className="w-full justify-start"
              onClick={() => setCurrentView('new-course')}
            >
              <Plus className="w-4 h-4" />
              Nouveau Cours
            </Button>
          </nav>

          {/* User */}
          <div className="pt-4 border-t border-sidebar-border">
            <p className="text-sm text-muted-foreground truncate mb-2">{user?.email}</p>
            <Button variant="ghost" size="sm" className="w-full justify-start" onClick={signOut}>
              <LogOut className="w-4 h-4" />
              Déconnexion
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        {/* Header */}
        <header className="h-16 border-b border-border flex items-center px-6 gap-4 bg-card">
          <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(!sidebarOpen)}>
            <Menu className="w-5 h-5" />
          </Button>
          <div className="flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-primary" />
            <h2 className="font-semibold">
              {currentView === 'courses' && 'Tableau de Bord'}
              {currentView === 'new-course' && 'Créer un Cours'}
              {currentView === 'lesson-editor' && 'Éditeur de Leçon'}
            </h2>
          </div>
        </header>

        {/* Content */}
        <div className="p-6">
          {currentView === 'courses' && (
            <CoursesList onEditLesson={handleEditLesson} />
          )}
          {currentView === 'new-course' && (
            <CourseForm onSuccess={() => setCurrentView('courses')} />
          )}
          {currentView === 'lesson-editor' && selectedCourseId && selectedLessonId && (
            <LessonEditor
              courseId={selectedCourseId}
              lessonId={selectedLessonId}
              onBack={() => setCurrentView('courses')}
            />
          )}
        </div>
      </main>
    </div>
  );
}
