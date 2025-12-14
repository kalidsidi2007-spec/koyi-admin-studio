import { Globe } from 'lucide-react';
import { LevelBadge } from './LevelBadge';

interface HeaderLanguageSectionProps {
  targetLang: string;
  langNames: Record<string, string>;
  level: {
    level: number;
    color: string;
  };
}

export function HeaderLanguageSection({ targetLang, langNames, level }: HeaderLanguageSectionProps) {
  return (
    <div className="flex items-center gap-2">
      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
        <Globe className="w-4 h-4 text-primary" />
      </div>
      <span className="font-bold text-foreground text-sm">{langNames[targetLang]}</span>
      
      <LevelBadge level={level.level} color={level.color} />
    </div>
  );
}
