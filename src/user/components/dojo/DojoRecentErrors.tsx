import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

interface ExerciseError {
  id: string;
  error_count: number | null;
  next_review_at: string;
}

interface DojoRecentErrorsProps {
  errors: ExerciseError[] | undefined;
  isLoading: boolean;
}

export function DojoRecentErrors({ errors, isLoading }: DojoRecentErrorsProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="bg-card rounded-2xl border"
    >
      <div className="p-4 border-b">
        <h2 className="font-bold text-foreground">Erreurs récentes</h2>
      </div>
      <div className="divide-y max-h-64 overflow-y-auto">
        {isLoading ? (
          <div className="p-8 text-center">
            <Loader2 className="w-6 h-6 animate-spin mx-auto text-muted-foreground" />
          </div>
        ) : errors && errors.length > 0 ? (
          errors.slice(0, 5).map((error) => (
            <div key={error.id} className="p-4 flex items-center justify-between">
              <div>
                <p className="font-medium text-foreground">
                  Exercice à réviser
                </p>
                <p className="text-sm text-muted-foreground">
                  {error.error_count} erreur{(error.error_count || 0) > 1 ? 's' : ''}
                </p>
              </div>
              <div className="text-xs text-muted-foreground">
                {new Date(error.next_review_at) <= new Date() ? (
                  <span className="text-primary font-medium">À réviser</span>
                ) : (
                  `Dans ${Math.ceil((new Date(error.next_review_at).getTime() - Date.now()) / (1000 * 60 * 60 * 24))}j`
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="p-8 text-center text-muted-foreground">
            <p>Aucune erreur enregistrée</p>
            <p className="text-sm">Continue tes leçons !</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}
