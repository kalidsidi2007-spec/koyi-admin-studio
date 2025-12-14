import React from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import NotFound from "./pages/NotFound";

// User App Pages
import UserLayout from "./pages/user/UserLayout";
import UserAuthPage from "./pages/user/UserAuthPage";
import HomePage from "./pages/user/HomePage";
import LanguageSelectionPage from "./pages/user/LanguageSelectionPage";
import CoursesPage from "./pages/user/CoursesPage";
import LeaderboardPage from "./pages/user/LeaderboardPage";
import CreationPage from "./pages/user/CreationPage";
import ProfilePage from "./pages/user/ProfilePage";
import LessonPage from "./pages/user/LessonPage";
import LessonCompletePage from "./pages/user/LessonCompletePage";
import NoLivesPage from "./pages/user/NoLivesPage";
import DojoPage from "./pages/user/DojoPage";
import ShopPage from "./pages/user/ShopPage";
import PracticePage from "./pages/user/PracticePage";
import HardModePage from "./pages/user/HardModePage";
import QuickReviewPage from "./pages/user/QuickReviewPage";
import TimedModePage from "./pages/user/TimedModePage";
import DailyChallengesPage from "./pages/user/DailyChallengesPage";
import FriendChallengePage from "./pages/user/FriendChallengePage";
import ChallengePlayPage from "./pages/user/ChallengePlayPage";
import DojoLeaderboardPage from "./pages/user/DojoLeaderboardPage";
import DojoFriendsLeaderboardPage from "./pages/user/DojoFriendsLeaderboardPage";
import BossBattlePage from "./pages/user/BossBattlePage";
import CoopBossBattlePage from "./pages/user/CoopBossBattlePage";
import FriendCoursesPage from "./pages/user/FriendCoursesPage";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            {/* Admin Dashboard */}
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<Auth />} />
            
            {/* User App Routes */}
            <Route path="/app" element={<UserLayout />}>
              <Route index element={<UserAuthPage />} />
              <Route path="select-language" element={<LanguageSelectionPage />} />
              <Route path="home" element={<HomePage />} />
              <Route path="courses" element={<CoursesPage />} />
              <Route path="dojo" element={<DojoPage />} />
              <Route path="shop" element={<ShopPage />} />
              <Route path="leaderboard" element={<LeaderboardPage />} />
              <Route path="creation" element={<CreationPage />} />
              <Route path="profile" element={<ProfilePage />} />
              <Route path="lesson/:lessonId" element={<LessonPage />} />
              <Route path="lesson-complete" element={<LessonCompletePage />} />
              <Route path="no-lives" element={<NoLivesPage />} />
              <Route path="practice/:courseId" element={<PracticePage />} />
              <Route path="hard-mode" element={<HardModePage />} />
              <Route path="quick-review" element={<QuickReviewPage />} />
              <Route path="timed-mode" element={<TimedModePage />} />
              <Route path="daily-challenges" element={<DailyChallengesPage />} />
              <Route path="friend-challenge" element={<FriendChallengePage />} />
              <Route path="challenge-play/:challengeId" element={<ChallengePlayPage />} />
              <Route path="dojo-leaderboard" element={<DojoLeaderboardPage />} />
              <Route path="dojo-friends-leaderboard" element={<DojoFriendsLeaderboardPage />} />
              <Route path="boss-battle" element={<BossBattlePage />} />
              <Route path="coop-boss" element={<CoopBossBattlePage />} />
              <Route path="coop-boss/:battleId" element={<CoopBossBattlePage />} />
              <Route path="friend-courses" element={<FriendCoursesPage />} />
            </Route>
            
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
