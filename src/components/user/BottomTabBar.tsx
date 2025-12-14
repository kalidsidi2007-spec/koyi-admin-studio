import { useLocation, useNavigate } from 'react-router-dom';
import { Home, Dumbbell, Gem, User } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

const tabs = [
  { id: 'learn', path: '/app', icon: Home, label: 'Apprendre' },
  { id: 'dojo', path: '/app/dojo', icon: Dumbbell, label: 'Dojo' },
  { id: 'shop', path: '/app/shop', icon: Gem, label: 'Boutique' },
  { id: 'profile', path: '/app/profile', icon: User, label: 'Profil' },
];

export function BottomTabBar() {
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path: string) => {
    if (path === '/app') return location.pathname === '/app';
    return location.pathname.startsWith(path);
  };

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50">
      <motion.nav
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        className="flex items-center justify-around bg-white/80 backdrop-blur-xl border border-white/20 rounded-3xl shadow-xl py-2 px-4"
      >
        {tabs.map((tab) => {
          const active = isActive(tab.path);
          return (
            <motion.button
              key={tab.id}
              onClick={() => navigate(tab.path)}
              whileTap={{ scale: 0.9 }}
              className={cn(
                'flex flex-col items-center gap-1 px-4 py-2 rounded-2xl transition-all duration-300',
                active
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <tab.icon className="w-6 h-6" />
              <span className="text-xs font-medium">{tab.label}</span>
            </motion.button>
          );
        })}
      </motion.nav>
    </div>
  );
}
