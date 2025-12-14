import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GameHeader } from '@/components/user/GameHeader';
import { BottomTabBar } from '@/components/user/BottomTabBar';
import { Stairway } from '@/components/user/Stairway';

export default function HomePage() {
  const navigate = useNavigate();
  const [hasSelectedLanguage, setHasSelectedLanguage] = useState(false);

  useEffect(() => {
    const sourceLang = localStorage.getItem('koyi_source_lang');
    const targetLang = localStorage.getItem('koyi_target_lang');
    
    if (!sourceLang || !targetLang) {
      navigate('/app');
      return;
    }
    
    setHasSelectedLanguage(true);
  }, [navigate]);

  if (!hasSelectedLanguage) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <GameHeader />
      <Stairway />
      <BottomTabBar />
    </div>
  );
}
