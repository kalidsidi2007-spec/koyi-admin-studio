import { useState } from 'react';
import { useCreateCourse } from '@/hooks/useCourses';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { LANGUAGES, LEVELS, LanguageCode } from '@/types/database';
import { Loader2 } from 'lucide-react';

type LevelType = typeof LEVELS[number];

interface CourseFormProps {
  onSuccess: () => void;
}

export default function CourseForm({ onSuccess }: CourseFormProps) {
  const [title, setTitle] = useState('');
  const [languageCode, setLanguageCode] = useState<LanguageCode>('ha');
  const [level, setLevel] = useState<LevelType>(LEVELS[0]);
  const [description, setDescription] = useState('');

  const createCourse = useCreateCourse();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    await createCourse.mutateAsync({
      title,
      language_code: languageCode,
      level,
      description: description || null,
    });

    onSuccess();
  };

  return (
    <Card className="max-w-xl mx-auto animate-fade-in">
      <CardHeader>
        <CardTitle>Créer un nouveau cours</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Titre du cours</label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Introduction au Hausa"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Langue</label>
            <select
              value={languageCode}
              onChange={(e) => setLanguageCode(e.target.value as LanguageCode)}
              className="w-full h-11 rounded-2xl border-2 border-input bg-background px-4"
            >
              {Object.entries(LANGUAGES).map(([code, name]) => (
                <option key={code} value={code}>{name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Niveau</label>
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value as LevelType)}
              className="w-full h-11 rounded-2xl border-2 border-input bg-background px-4"
            >
              {LEVELS.map((l) => (
                <option key={l} value={l}>{l.charAt(0).toUpperCase() + l.slice(1)}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Description (optionnel)</label>
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Décrivez le cours..."
            />
          </div>

          <Button type="submit" className="w-full" variant="gradient" disabled={createCourse.isPending}>
            {createCourse.isPending ? (
              <>
                <Loader2 className="animate-spin" />
                Création...
              </>
            ) : (
              'Créer le cours'
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
