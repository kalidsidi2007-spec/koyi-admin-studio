import { Users, BookOpen, GraduationCap, Zap, TrendingUp, Trophy, Target, Flame } from 'lucide-react';
import { useDailyStats, useLanguages, useUserProfiles, useStatsOverview } from '@/hooks/useStats';
import StatCard from './StatCard';
import EngagementChart from './EngagementChart';
import LanguagePopularityChart from './LanguagePopularityChart';
import CompletionPieChart from './CompletionPieChart';
import NigerMap from './NigerMap';
import PopularCourses from './PopularCourses';
import XPScatterChart from './XPScatterChart';

export default function DashboardHome() {
  const { data: dailyStats, isLoading: statsLoading } = useDailyStats(30);
  const { data: languages, isLoading: languagesLoading } = useLanguages();
  const { data: userProfiles, isLoading: profilesLoading } = useUserProfiles(50);
  const { data: overview, isLoading: overviewLoading } = useStatsOverview();

  return (
    <div className="space-y-6 animate-slide-in">
      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Utilisateurs Actifs"
          value={overview?.todayActiveUsers || 0}
          subtitle="Aujourd'hui"
          icon={Users}
          trend={{ value: 12, positive: true }}
          iconClassName="bg-primary/10 text-primary"
        />
        <StatCard
          title="Nouveaux Inscrits"
          value={overview?.todayNewUsers || 0}
          subtitle="Aujourd'hui"
          icon={TrendingUp}
          trend={{ value: 8, positive: true }}
          iconClassName="bg-accent/10 text-accent"
        />
        <StatCard
          title="Leçons Complétées"
          value={overview?.todayLessonsCompleted || 0}
          subtitle="Aujourd'hui"
          icon={GraduationCap}
          iconClassName="bg-info/10 text-info"
        />
        <StatCard
          title="XP Gagnés"
          value={overview?.todayXpEarned?.toLocaleString() || 0}
          subtitle="Aujourd'hui"
          icon={Zap}
          iconClassName="bg-warning/10 text-warning"
        />
      </div>

      {/* Content Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Cours"
          value={overview?.totalCourses || 0}
          icon={BookOpen}
          iconClassName="bg-primary/10 text-primary"
        />
        <StatCard
          title="Total Leçons"
          value={overview?.totalLessons || 0}
          icon={Target}
          iconClassName="bg-accent/10 text-accent"
        />
        <StatCard
          title="Total Exercices"
          value={overview?.totalExercises || 0}
          icon={Trophy}
          iconClassName="bg-info/10 text-info"
        />
        <StatCard
          title="Utilisateurs Enregistrés"
          value={overview?.totalUsers || 0}
          icon={Flame}
          iconClassName="bg-warning/10 text-warning"
        />
      </div>

      {/* Bento Grid */}
      <div className="bento-grid">
        <EngagementChart data={dailyStats || []} isLoading={statsLoading} />
        <LanguagePopularityChart data={languages || []} isLoading={languagesLoading} />
        
        <CompletionPieChart
          completed={overview?.totalLessons || 0}
          inProgress={Math.floor((overview?.totalLessons || 0) * 0.3)}
          notStarted={Math.floor((overview?.totalLessons || 0) * 0.2)}
          isLoading={overviewLoading}
        />
        <NigerMap />
        
        <XPScatterChart data={userProfiles || []} isLoading={profilesLoading} />
        <PopularCourses />
      </div>
    </div>
  );
}
