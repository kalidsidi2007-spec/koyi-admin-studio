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
import HomePage from "./pages/user/HomePage";
import DojoPage from "./pages/user/DojoPage";
import ShopPage from "./pages/user/ShopPage";
import ProfilePage from "./pages/user/ProfilePage";
import LessonPage from "./pages/user/LessonPage";
import LessonCompletePage from "./pages/user/LessonCompletePage";
import NoLivesPage from "./pages/user/NoLivesPage";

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
              <Route index element={<HomePage />} />
              <Route path="dojo" element={<DojoPage />} />
              <Route path="shop" element={<ShopPage />} />
              <Route path="profile" element={<ProfilePage />} />
              <Route path="lesson/:lessonId" element={<LessonPage />} />
              <Route path="lesson-complete" element={<LessonCompletePage />} />
              <Route path="no-lives" element={<NoLivesPage />} />
            </Route>
            
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
