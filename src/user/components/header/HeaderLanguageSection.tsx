import { useState } from 'react';
import { motion } from 'framer-motion';
import { useLanguages } from '@/hooks/useLanguages';
import { LanguageSelectorPopup } from './LanguageSelectorPopup';

interface HeaderLanguageSectionProps {
  targetLang: string;
  langNames: Record<string, string>;
  level: {
    level: number;
    color: string;
  };
}

export function HeaderLanguageSection({ targetLang, langNames, level }: HeaderLanguageSectionProps) {
  const [showPopup, setShowPopup] = useState(false);
  const { data: languages } = useLanguages();
  
  const currentLanguage = languages?.find(l => l.code === targetLang);
  const flagEmoji = currentLanguage?.flag_emoji || '🏳️';

  return (
    <>
      <motion.button
        whileTap={{ scale: 0.95 }}
        onClick={() => setShowPopup(true)}
        className="flex items-center gap-2 p-1 rounded-xl hover:bg-muted/50 transition-colors"
      >
        {/* Flag emoji from database */}
        <div className="w-10 h-10 rounded-xl bg-muted/50 border border-border/30 shadow-sm flex items-center justify-center text-2xl">
          {flagEmoji}
        </div>
      </motion.button>

      <LanguageSelectorPopup
        isOpen={showPopup}
        onClose={() => setShowPopup(false)}
        currentLanguageCode={targetLang}
      />
    </>
  );
}
