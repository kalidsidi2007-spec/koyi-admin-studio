import { useState } from 'react';
import Sidebar, { ViewType } from '../components/layout/Sidebar';
import DashboardHome from '../components/dashboard/DashboardHome';
import CoursesList from '../components/CoursesList';
import CourseForm from '../components/CourseForm';
import LessonEditor from '../components/LessonEditor';
import AICoursGenerator from '../components/AICoursGenerator';
import GamificationEngine from '../components/GamificationEngine';
import EnhancedUsersManagement from '../components/EnhancedUsersManagement';
import LanguagesManagement from '../components/LanguagesManagement';
import SmartPush from '../components/SmartPush';
import SettingsPage from '../components/SettingsPage';
import StatisticsPage from '../components/StatisticsPage';
import RealTimeDashboard from '../components/RealTimeDashboard';
import CoursesModeration from '../components/CoursesModeration';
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
  Wand2,
  Activity,
  Shield,
} from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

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
  realtime: { title: 'Temps Réel', icon: Activity },
  moderation: { title: 'Modération', icon: Shield },
};

export default function AdminDashboard() {
  const [currentView, setCurrentView] = useState<ViewType>('dashboard');
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [courseTab, setCourseTab] = useState<'list' | 'users' | 'manual' | 'ai'>('list');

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
      case 'realtime':
        return <RealTimeDashboard />;
      case 'moderation':
        return <CoursesModeration />;
      case 'courses':
        return (
          <div className="space-y-6 animate-slide-in">
            <Tabs value={courseTab} onValueChange={(v) => setCourseTab(v as any)}>
              <div className="flex justify-between items-center">
                <TabsList className="grid w-auto grid-cols-4">
                  <TabsTrigger value="list" className="gap-2">
                    <BookOpen className="w-4 h-4" />
                    Mes Cours
                  </TabsTrigger>
                  <TabsTrigger value="users" className="gap-2">
                    <Users className="w-4 h-4" />
                    Cours Utilisateurs
                  </TabsTrigger>
                  <TabsTrigger value="manual" className="gap-2">
                    <Plus className="w-4 h-4" />
                    Manuel
                  </TabsTrigger>
                  <TabsTrigger value="ai" className="gap-2">
                    <Wand2 className="w-4 h-4" />
                    IA
                  </TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="list" className="mt-6">
                <CoursesList onEditLesson={handleEditLesson} />
              </TabsContent>

              <TabsContent value="users" className="mt-6">
                <CoursesModeration />
              </TabsContent>

              <TabsContent value="manual" className="mt-6">
                <CourseForm onSuccess={() => setCourseTab('list')} />
              </TabsContent>

              <TabsContent value="ai" className="mt-6">
                <AICoursGenerator onSuccess={() => setCourseTab('list')} />
              </TabsContent>
            </Tabs>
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
        return <GamificationEngine />;
      case 'push':
        return <SmartPush />;
      case 'users':
        return <EnhancedUsersManagement />;
      case 'languages':
        return <LanguagesManagement />;
      case 'stats':
        return <StatisticsPage />;
      case 'settings':
        return <SettingsPage />;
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
