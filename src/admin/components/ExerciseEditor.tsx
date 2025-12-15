import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useExercises, useCreateExercise, useDeleteExercise, useUpdateExercise } from '@/hooks/useExercises';
import { useLessons, useCreateLesson } from '@/hooks/useLessons';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { EXERCISE_TYPES, EXERCISE_TYPE_LABELS, EXERCISE_TYPE_ICONS } from '@/types/database';
import { 
  Loader2, 
  Plus, 
  Trash2, 
  GripVertical,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Save,
  X,
  Sparkles,
  Pencil,
  Check
} from 'lucide-react';
import { toast } from 'sonner';

type ExerciseType = typeof EXERCISE_TYPES[number];

interface ExerciseEditorProps {
  courseId: string;
  courseTitle: string;
  onBack: () => void;
}

interface ExerciseFormData {
  type: ExerciseType;
  prompt: string;
  correct_answer: string;
  distractors: string[];
}

export default function ExerciseEditor({ courseId, courseTitle, onBack }: ExerciseEditorProps) {
  const { data: lessons, isLoading: lessonsLoading } = useLessons(courseId);
  const createLesson = useCreateLesson();
  const createExercise = useCreateExercise();
  const deleteExercise = useDeleteExercise();
  const updateExercise = useUpdateExercise();
  
  const [expandedLesson, setExpandedLesson] = useState<string | null>(null);
  const [isAddingLesson, setIsAddingLesson] = useState(false);
  const [newLessonTitle, setNewLessonTitle] = useState('');
  const [isAddingExercise, setIsAddingExercise] = useState<string | null>(null);
  const [editingExercise, setEditingExercise] = useState<string | null>(null);
  const [exerciseForm, setExerciseForm] = useState<ExerciseFormData>({
    type: 'multiple_choice',
    prompt: '',
    correct_answer: '',
    distractors: ['', '', ''],
  });

  const handleAddLesson = async () => {
    if (!newLessonTitle.trim()) return;
    
    await createLesson.mutateAsync({
      course_id: courseId,
      title: newLessonTitle,
      order_index: lessons?.length || 0,
    });
    
    setNewLessonTitle('');
    setIsAddingLesson(false);
  };

  const handleAddExercise = async (lessonId: string) => {
    if (!exerciseForm.prompt.trim() || !exerciseForm.correct_answer.trim()) {
      toast.error('Remplissez tous les champs obligatoires');
      return;
    }

    await createExercise.mutateAsync({
      lesson_id: lessonId,
      type: exerciseForm.type,
      prompt: exerciseForm.prompt,
      correct_answer: exerciseForm.correct_answer,
      distractors: exerciseForm.distractors.filter(d => d.trim()),
      audio_url: null,
    });

    setExerciseForm({
      type: 'multiple_choice',
      prompt: '',
      correct_answer: '',
      distractors: ['', '', ''],
    });
    setIsAddingExercise(null);
  };

  const updateDistractor = (index: number, value: string) => {
    const newDistractors = [...exerciseForm.distractors];
    newDistractors[index] = value;
    setExerciseForm({ ...exerciseForm, distractors: newDistractors });
  };

  const needsDistractors = (type: ExerciseType) => {
    return ['multiple_choice', 'matching_pairs'].includes(type);
  };

  const handleUpdateExercise = async (exerciseId: string, lessonId: string) => {
    if (!exerciseForm.prompt.trim() || !exerciseForm.correct_answer.trim()) {
      toast.error('Remplissez tous les champs obligatoires');
      return;
    }

    await updateExercise.mutateAsync({
      id: exerciseId,
      type: exerciseForm.type,
      prompt: exerciseForm.prompt,
      correct_answer: exerciseForm.correct_answer,
      distractors: exerciseForm.distractors.filter(d => d.trim()),
    });

    setExerciseForm({
      type: 'multiple_choice',
      prompt: '',
      correct_answer: '',
      distractors: ['', '', ''],
    });
    setEditingExercise(null);
  };

  const startEditExercise = (exercise: any) => {
    setExerciseForm({
      type: exercise.type as ExerciseType,
      prompt: exercise.prompt,
      correct_answer: exercise.correct_answer,
      distractors: exercise.distractors || ['', '', ''],
    });
    setEditingExercise(exercise.id);
    setIsAddingExercise(null);
  };

  if (lessonsLoading) {
    return (
      <Card className="max-w-4xl mx-auto">
        <CardContent className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-primary" />
                {courseTitle}
              </CardTitle>
              <CardDescription>
                Gérez les leçons et exercices de ce cours
              </CardDescription>
            </div>
            <Button variant="outline" onClick={onBack}>
              ← Retour aux cours
            </Button>
          </div>
        </CardHeader>
      </Card>

      {/* Lessons List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Leçons ({lessons?.length || 0})</h3>
          <Button 
            onClick={() => setIsAddingLesson(true)}
            variant="gradient"
            className="gap-2"
          >
            <Plus className="w-4 h-4" />
            Nouvelle leçon
          </Button>
        </div>

        {/* Add Lesson Form */}
        <AnimatePresence>
          {isAddingLesson && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <Card className="border-primary/50 bg-primary/5">
                <CardContent className="pt-4">
                  <div className="flex gap-3">
                    <Input
                      value={newLessonTitle}
                      onChange={(e) => setNewLessonTitle(e.target.value)}
                      placeholder="Titre de la leçon (ex: Les salutations)"
                      className="flex-1"
                      autoFocus
                    />
                    <Button 
                      onClick={handleAddLesson}
                      disabled={createLesson.isPending || !newLessonTitle.trim()}
                    >
                      {createLesson.isPending ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Save className="w-4 h-4" />
                      )}
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={() => setIsAddingLesson(false)}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Lessons */}
        {lessons?.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="py-12 text-center">
              <Sparkles className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground mb-4">
                Aucune leçon pour ce cours. Commencez par créer une leçon.
              </p>
              <Button onClick={() => setIsAddingLesson(true)} variant="outline">
                <Plus className="w-4 h-4 mr-2" />
                Créer la première leçon
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {lessons?.map((lesson, index) => (
              <LessonCard 
                key={lesson.id}
                lesson={lesson}
                index={index}
                isExpanded={expandedLesson === lesson.id}
                onToggle={() => setExpandedLesson(expandedLesson === lesson.id ? null : lesson.id)}
                isAddingExercise={isAddingExercise === lesson.id}
                onStartAddExercise={() => setIsAddingExercise(lesson.id)}
                onCancelAddExercise={() => setIsAddingExercise(null)}
                exerciseForm={exerciseForm}
                setExerciseForm={setExerciseForm}
                onAddExercise={() => handleAddExercise(lesson.id)}
                updateDistractor={updateDistractor}
                needsDistractors={needsDistractors}
                isCreatingExercise={createExercise.isPending}
                onDeleteExercise={(id) => deleteExercise.mutate(id)}
                editingExercise={editingExercise}
                onStartEditExercise={startEditExercise}
                onCancelEditExercise={() => {
                  setEditingExercise(null);
                  setExerciseForm({
                    type: 'multiple_choice',
                    prompt: '',
                    correct_answer: '',
                    distractors: ['', '', ''],
                  });
                }}
                onUpdateExercise={(id) => handleUpdateExercise(id, lesson.id)}
                isUpdatingExercise={updateExercise.isPending}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

interface LessonCardProps {
  lesson: any;
  index: number;
  isExpanded: boolean;
  onToggle: () => void;
  isAddingExercise: boolean;
  onStartAddExercise: () => void;
  onCancelAddExercise: () => void;
  exerciseForm: ExerciseFormData;
  setExerciseForm: (form: ExerciseFormData) => void;
  onAddExercise: () => void;
  updateDistractor: (index: number, value: string) => void;
  needsDistractors: (type: ExerciseType) => boolean;
  isCreatingExercise: boolean;
  onDeleteExercise: (id: string) => void;
  editingExercise: string | null;
  onStartEditExercise: (exercise: any) => void;
  onCancelEditExercise: () => void;
  onUpdateExercise: (id: string) => void;
  isUpdatingExercise: boolean;
}

function LessonCard({
  lesson,
  index,
  isExpanded,
  onToggle,
  isAddingExercise,
  onStartAddExercise,
  onCancelAddExercise,
  exerciseForm,
  setExerciseForm,
  onAddExercise,
  updateDistractor,
  needsDistractors,
  isCreatingExercise,
  onDeleteExercise,
  editingExercise,
  onStartEditExercise,
  onCancelEditExercise,
  onUpdateExercise,
  isUpdatingExercise,
}: LessonCardProps) {
  const { data: exercises, isLoading: exercisesLoading } = useExercises(lesson.id);

  return (
    <Card className={`transition-all ${isExpanded ? 'ring-2 ring-primary/50' : ''}`}>
      <CardHeader 
        className="cursor-pointer hover:bg-accent/50 transition-colors"
        onClick={onToggle}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
              {index + 1}
            </div>
            <div>
              <CardTitle className="text-base">{lesson.title}</CardTitle>
              <CardDescription>
                {exercisesLoading ? 'Chargement...' : `${exercises?.length || 0} exercices`}
              </CardDescription>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <GripVertical className="w-5 h-5 text-muted-foreground" />
            {isExpanded ? (
              <ChevronUp className="w-5 h-5" />
            ) : (
              <ChevronDown className="w-5 h-5" />
            )}
          </div>
        </div>
      </CardHeader>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <CardContent className="border-t pt-4">
              {/* Exercises List */}
              <div className="space-y-3 mb-4">
                {exercises?.map((exercise, exIndex) => (
                  editingExercise === exercise.id ? (
                    <div key={exercise.id} className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-xl space-y-4">
                      <h4 className="font-semibold flex items-center gap-2">
                        <Pencil className="w-4 h-4" />
                        Modifier l'exercice
                      </h4>

                      {/* Exercise Type */}
                      <div>
                        <label className="block text-sm font-medium mb-2">Type d'exercice</label>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                          {EXERCISE_TYPES.map((type) => (
                            <button
                              key={type}
                              type="button"
                              onClick={() => setExerciseForm({ ...exerciseForm, type })}
                              className={`p-2 rounded-lg border-2 transition-all text-center ${
                                exerciseForm.type === type
                                  ? 'border-primary bg-primary/10'
                                  : 'border-border hover:border-primary/50'
                              }`}
                            >
                              <span className="text-lg block">{EXERCISE_TYPE_ICONS[type]}</span>
                              <span className="text-xs">{EXERCISE_TYPE_LABELS[type]}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Prompt */}
                      <div>
                        <label className="block text-sm font-medium mb-2">Question / Prompt *</label>
                        <Textarea
                          value={exerciseForm.prompt}
                          onChange={(e) => setExerciseForm({ ...exerciseForm, prompt: e.target.value })}
                          placeholder="Ex: Comment dit-on 'Bonjour' en Hausa ?"
                          className="min-h-[80px]"
                        />
                      </div>

                      {/* Correct Answer - adapté pour Vrai/Faux */}
                      {exerciseForm.type === 'true_false' ? (
                        <div>
                          <label className="block text-sm font-medium mb-2">Cette affirmation est:</label>
                          <div className="grid grid-cols-2 gap-3">
                            <Button
                              type="button"
                              variant={exerciseForm.correct_answer === 'true' ? 'default' : 'outline'}
                              onClick={() => setExerciseForm({ ...exerciseForm, correct_answer: 'true' })}
                              className={`h-14 text-lg ${exerciseForm.correct_answer === 'true' ? 'bg-green-500 hover:bg-green-600' : ''}`}
                            >
                              <Check className="w-5 h-5 mr-2" />
                              VRAI
                            </Button>
                            <Button
                              type="button"
                              variant={exerciseForm.correct_answer === 'false' ? 'default' : 'outline'}
                              onClick={() => setExerciseForm({ ...exerciseForm, correct_answer: 'false' })}
                              className={`h-14 text-lg ${exerciseForm.correct_answer === 'false' ? 'bg-red-500 hover:bg-red-600' : ''}`}
                            >
                              <X className="w-5 h-5 mr-2" />
                              FAUX
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div>
                          <label className="block text-sm font-medium mb-2">Réponse correcte *</label>
                          <Input
                            value={exerciseForm.correct_answer}
                            onChange={(e) => setExerciseForm({ ...exerciseForm, correct_answer: e.target.value })}
                            placeholder="Ex: Sannu"
                          />
                        </div>
                      )}

                      {/* Distractors (for MCQ) */}
                      {needsDistractors(exerciseForm.type) && (
                        <div>
                          <label className="block text-sm font-medium mb-2">
                            Options incorrectes (distracteurs)
                          </label>
                          <div className="space-y-2">
                            {exerciseForm.distractors.map((distractor, i) => (
                              <Input
                                key={i}
                                value={distractor}
                                onChange={(e) => updateDistractor(i, e.target.value)}
                                placeholder={`Option ${i + 1}`}
                              />
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Actions */}
                      <div className="flex justify-end gap-2 pt-2">
                        <Button variant="outline" onClick={onCancelEditExercise}>
                          Annuler
                        </Button>
                        <Button 
                          onClick={() => onUpdateExercise(exercise.id)}
                          disabled={isUpdatingExercise}
                          className="bg-amber-500 hover:bg-amber-600"
                        >
                          {isUpdatingExercise ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <>
                              <Save className="w-4 h-4 mr-2" />
                              Enregistrer
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div 
                      key={exercise.id}
                      className="p-3 bg-muted/50 rounded-xl flex items-start justify-between gap-3"
                    >
                      <div className="flex items-start gap-3">
                        <span className="text-lg">{EXERCISE_TYPE_ICONS[exercise.type as ExerciseType] || '📝'}</span>
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">
                            {EXERCISE_TYPE_LABELS[exercise.type as ExerciseType] || exercise.type}
                          </p>
                          <p className="font-medium text-sm">{exercise.prompt}</p>
                          <p className="text-xs text-primary mt-1">
                            Réponse: {exercise.type === 'true_false' 
                              ? (exercise.correct_answer === 'true' ? '✅ VRAI' : '❌ FAUX')
                              : exercise.correct_answer}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-amber-600 hover:text-amber-700 hover:bg-amber-100"
                          onClick={() => onStartEditExercise(exercise)}
                        >
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:text-destructive hover:bg-destructive/10"
                          onClick={() => onDeleteExercise(exercise.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  )
                ))}

                {exercises?.length === 0 && !isAddingExercise && !editingExercise && (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    Aucun exercice. Cliquez sur "Ajouter un exercice" pour commencer.
                  </p>
                )}
              </div>

              {/* Add Exercise Form */}
              {isAddingExercise ? (
                <div className="p-4 bg-primary/5 border border-primary/20 rounded-xl space-y-4">
                  <h4 className="font-semibold flex items-center gap-2">
                    <Plus className="w-4 h-4" />
                    Nouvel exercice
                  </h4>

                  {/* Exercise Type */}
                  <div>
                    <label className="block text-sm font-medium mb-2">Type d'exercice</label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      {EXERCISE_TYPES.map((type) => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setExerciseForm({ ...exerciseForm, type })}
                          className={`p-2 rounded-lg border-2 transition-all text-center ${
                            exerciseForm.type === type
                              ? 'border-primary bg-primary/10'
                              : 'border-border hover:border-primary/50'
                          }`}
                        >
                          <span className="text-lg block">{EXERCISE_TYPE_ICONS[type]}</span>
                          <span className="text-xs">{EXERCISE_TYPE_LABELS[type]}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Prompt */}
                  <div>
                    <label className="block text-sm font-medium mb-2">Question / Prompt *</label>
                    <Textarea
                      value={exerciseForm.prompt}
                      onChange={(e) => setExerciseForm({ ...exerciseForm, prompt: e.target.value })}
                      placeholder="Ex: Comment dit-on 'Bonjour' en Hausa ?"
                      className="min-h-[80px]"
                    />
                  </div>

                  {/* Correct Answer - adapté pour Vrai/Faux */}
                  {exerciseForm.type === 'true_false' ? (
                    <div>
                      <label className="block text-sm font-medium mb-2">Cette affirmation est:</label>
                      <div className="grid grid-cols-2 gap-3">
                        <Button
                          type="button"
                          variant={exerciseForm.correct_answer === 'true' ? 'default' : 'outline'}
                          onClick={() => setExerciseForm({ ...exerciseForm, correct_answer: 'true' })}
                          className={`h-14 text-lg ${exerciseForm.correct_answer === 'true' ? 'bg-green-500 hover:bg-green-600' : ''}`}
                        >
                          <Check className="w-5 h-5 mr-2" />
                          VRAI
                        </Button>
                        <Button
                          type="button"
                          variant={exerciseForm.correct_answer === 'false' ? 'default' : 'outline'}
                          onClick={() => setExerciseForm({ ...exerciseForm, correct_answer: 'false' })}
                          className={`h-14 text-lg ${exerciseForm.correct_answer === 'false' ? 'bg-red-500 hover:bg-red-600' : ''}`}
                        >
                          <X className="w-5 h-5 mr-2" />
                          FAUX
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <label className="block text-sm font-medium mb-2">Réponse correcte *</label>
                      <Input
                        value={exerciseForm.correct_answer}
                        onChange={(e) => setExerciseForm({ ...exerciseForm, correct_answer: e.target.value })}
                        placeholder="Ex: Sannu"
                      />
                    </div>
                  )}

                  {/* Distractors (for MCQ) */}
                  {needsDistractors(exerciseForm.type) && (
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Options incorrectes (distracteurs)
                      </label>
                      <div className="space-y-2">
                        {exerciseForm.distractors.map((distractor, i) => (
                          <Input
                            key={i}
                            value={distractor}
                            onChange={(e) => updateDistractor(i, e.target.value)}
                            placeholder={`Option ${i + 1}`}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex justify-end gap-2 pt-2">
                    <Button variant="outline" onClick={onCancelAddExercise}>
                      Annuler
                    </Button>
                    <Button 
                      onClick={onAddExercise}
                      disabled={isCreatingExercise}
                    >
                      {isCreatingExercise ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <>
                          <Save className="w-4 h-4 mr-2" />
                          Enregistrer
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              ) : (
                <Button 
                  onClick={onStartAddExercise}
                  variant="outline"
                  className="w-full gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Ajouter un exercice
                </Button>
              )}
            </CardContent>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}
