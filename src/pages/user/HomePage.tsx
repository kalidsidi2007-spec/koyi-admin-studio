import { GameHeader } from '@/components/user/GameHeader';
import { BottomTabBar } from '@/components/user/BottomTabBar';
import { Stairway } from '@/components/user/Stairway';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <GameHeader />
      <Stairway />
      <BottomTabBar />
    </div>
  );
}
