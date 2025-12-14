import { Outlet } from 'react-router-dom';
import { GameProvider } from '@/contexts/GameContext';

export default function UserLayout() {
  return (
    <GameProvider>
      <Outlet />
    </GameProvider>
  );
}
