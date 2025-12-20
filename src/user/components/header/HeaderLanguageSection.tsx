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
      {/* Niger flag container */}
      <div className="w-10 h-7 rounded-md overflow-hidden border border-border/30 shadow-sm flex flex-col">
        <div className="flex-1 bg-orange-500" />
        <div className="flex-1 bg-white flex items-center justify-center">
          <div className="w-1.5 h-1.5 rounded-full bg-orange-500" />
        </div>
        <div className="flex-1 bg-green-600" />
      </div>
    </div>
  );
}
