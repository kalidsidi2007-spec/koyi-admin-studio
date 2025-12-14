import { useState } from 'react';
import Sidebar, { ViewType } from './layout/Sidebar';
import DashboardHome from './dashboard/DashboardHome';
import CoursesList from './CoursesList';
import CourseForm from './CourseForm';
import LessonEditor from './LessonEditor';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  BookOpen,
  Trophy,
  Bell,
  Users,
  Globe,
  BarChart3,
  Settings,
  Plus,
} from 'lucide-react';
import { Button } from './ui/button';

const VIEW_TITLES: Record<ViewType, { title: string; icon: typeof LayoutDashboard }> = {
  dashboard: { title: 'Tableau de Bord', icon: LayoutDashboard },
  courses: { title: 'Courses Studio', icon: BookOpen },
  'new-course': { title: 'Nouveau Cours', icon: Plus },
  'lesson-editor': { title: 'Éditeur de Leçon', icon: BookOpen },
  gamification: { title: 'Gamification Engine', icon: Trophy },
  push: { title: 'Smart Push', icon: Bell },
  users: { title: 'Utilisateurs', icon: Users },
  languages: { title: 'Langues', icon: Globe },
  stats: { title: 'Statistiques', icon: BarChart3 },
  settings: { title: 'Paramètres', icon: Settings },
};

export default function Dashboard() {
  const [currentView, setCurrentView] = useState<ViewType>('dashboard');
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleEditLesson = (courseId: string, lessonId: string) => {
    setSelectedCourseId(courseId);
    setSelectedLessonId(lessonId);
    setCurrentView('lesson-editor');
  };

  const viewInfo = VIEW_TITLES[currentView];
  const ViewIcon = viewInfo.icon;

  const renderContent = () => {
    switch (currentView) {
      case 'dashboard':
        return <DashboardHome />;
      case 'courses':
        return (
          <div className="space-y-4 animate-slide-in">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">Bibliothèque des Cours</h2>
              <Button onClick={() => setCurrentView('new-course')} className="gap-2">
                <Plus className="w-4 h-4" />
                Nouveau Cours
              </Button>
            </div>
            <CoursesList onEditLesson={handleEditLesson} />
          </div>
        );
      case 'new-course':
        return <CourseForm onSuccess={() => setCurrentView('courses')} />;
      case 'lesson-editor':
        return selectedCourseId && selectedLessonId ? (
          <LessonEditor
            courseId={selectedCourseId}
            lessonId={selectedLessonId}
            onBack={() => setCurrentView('courses')}
          />
        ) : null;
      case 'gamification':
        return (
          <div className="animate-slide-in text-center py-20">
            <Trophy className="w-16 h-16 mx-auto text-accent mb-4" />
            <h2 className="text-2xl font-bold mb-2">Gamification Engine</h2>
            <p className="text-muted-foreground">Configuration XP, Badges et Récompenses</p>
            <p className="text-sm text-muted-foreground mt-4">Bientôt disponible...</p>
          </div>
        );
      case 'push':
        return (
          <div className="animate-slide-in text-center py-20">
            <Bell className="w-16 h-16 mx-auto text-primary mb-4" />
            <h2 className="text-2xl font-bold mb-2">Smart Push</h2>
            <p className="text-muted-foreground">Notifications et Campagnes Marketing</p>
            <p className="text-sm text-muted-foreground mt-4">Bientôt disponible...</p>
          </div>
        );
      case 'users':
        return (
          <div className="animate-slide-in text-center py-20">
            <Users className="w-16 h-16 mx-auto text-primary mb-4" />
            <h2 className="text-2xl font-bold mb-2">Utilisateurs</h2>
            <p className="text-muted-foreground">Leaderboard et Gestion des Profils</p>
            <p className="text-sm text-muted-foreground mt-4">Bientôt disponible...</p>
          </div>
        );
      case 'languages':
        return (
          <div className="animate-slide-in text-center py-20">
            <Globe className="w-16 h-16 mx-auto text-accent mb-4" />
            <h2 className="text-2xl font-bold mb-2">Langues</h2>
            <p className="text-muted-foreground">Catalogue Linguistique</p>
            <p className="text-sm text-muted-foreground mt-4">Bientôt disponible...</p>
          </div>
        );
      case 'stats':
        return (
          <div className="animate-slide-in text-center py-20">
            <BarChart3 className="w-16 h-16 mx-auto text-primary mb-4" />
            <h2 className="text-2xl font-bold mb-2">Statistiques</h2>
            <p className="text-muted-foreground">Analyses Détaillées</p>
            <p className="text-sm text-muted-foreground mt-4">Bientôt disponible...</p>
          </div>
        );
      case 'settings':
        return (
          <div className="animate-slide-in text-center py-20">
            <Settings className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-2xl font-bold mb-2">Paramètres</h2>
            <p className="text-muted-foreground">Configuration Système</p>
            <p className="text-sm text-muted-foreground mt-4">Bientôt disponible...</p>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Sidebar
        currentView={currentView}
        onViewChange={setCurrentView}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
      />

      {/* Main Content */}
      <main
        className={cn(
          'min-h-screen transition-all duration-300',
          sidebarOpen ? 'ml-64' : 'ml-16'
        )}
      >
        {/* Header */}
        <header className="h-16 border-b border-border flex items-center px-6 bg-card sticky top-0 z-40">
          <div className="flex items-center gap-3">
            <ViewIcon className="w-5 h-5 text-primary" />
            <h1 className="font-semibold text-lg">{viewInfo.title}</h1>
          </div>
        </header>

        {/* Content */}
        <div className="p-6">
          {renderContent()}
        </div>
      </main>
    </div>
  );
}
