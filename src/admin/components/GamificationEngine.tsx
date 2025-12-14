import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useBadges, useCreateBadge, useDeleteBadge } from '@/hooks/useBadges';
import { Zap, Flame, Target, Trophy, Plus, Trash2, Star, Medal, Award } from 'lucide-react';
import { toast } from 'sonner';

const EMOJI_OPTIONS = ['🏆', '⭐', '🔥', '💎', '🎯', '🚀', '👑', '💪', '🌟', '🎖️', '🥇', '🥈', '🥉'];
const COLOR_OPTIONS = ['#10b981', '#f97316', '#8b5cf6', '#ef4444', '#3b82f6', '#ec4899', '#14b8a6', '#f59e0b'];
const CONDITION_TYPES = [
  { value: 'lessons_completed', label: 'Leçons terminées' },
  { value: 'xp_earned', label: 'XP gagnés' },
  { value: 'streak_days', label: 'Jours de série' },
  { value: 'perfect_lessons', label: 'Leçons parfaites' },
];

export default function GamificationEngine() {
  const { data: badges, isLoading } = useBadges();
  const createBadge = useCreateBadge();
  const deleteBadge = useDeleteBadge();
  
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newBadge, setNewBadge] = useState({
    name: '',
    description: '',
    emoji: '🏆',
    color: '#10b981',
    condition_type: 'lessons_completed',
    condition_value: 10,
    is_active: true,
  });

  // XP Settings (local state - would be saved to settings table)
  const [xpSettings, setXpSettings] = useState({
    lessonComplete: 50,
    streakBonus: 10,
    dailyGoal: 100,
  });

  const handleCreateBadge = async () => {
    if (!newBadge.name) {
      toast.error('Le nom est requis');
      return;
    }
    await createBadge.mutateAsync(newBadge);
    setDialogOpen(false);
    setNewBadge({
      name: '',
      description: '',
      emoji: '🏆',
      color: '#10b981',
      condition_type: 'lessons_completed',
      condition_value: 10,
      is_active: true,
    });
  };

  return (
    <div className="space-y-6 animate-slide-in">
      {/* XP Configuration */}
      <Card className="shadow-soft">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-accent" />
            Configuration XP
          </CardTitle>
          <CardDescription>Définissez les récompenses en points d'expérience</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Star className="w-4 h-4 text-primary" />
                XP par leçon
              </Label>
              <Input
                type="number"
                value={xpSettings.lessonComplete}
                onChange={(e) => setXpSettings({ ...xpSettings, lessonComplete: parseInt(e.target.value) || 0 })}
                className="text-lg font-semibold"
              />
            </div>
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Flame className="w-4 h-4 text-accent" />
                Bonus Streak (par jour)
              </Label>
              <Input
                type="number"
                value={xpSettings.streakBonus}
                onChange={(e) => setXpSettings({ ...xpSettings, streakBonus: parseInt(e.target.value) || 0 })}
                className="text-lg font-semibold"
              />
            </div>
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Target className="w-4 h-4 text-blue-500" />
                Objectif quotidien
              </Label>
              <Input
                type="number"
                value={xpSettings.dailyGoal}
                onChange={(e) => setXpSettings({ ...xpSettings, dailyGoal: parseInt(e.target.value) || 0 })}
                className="text-lg font-semibold"
              />
            </div>
          </div>
          
          {/* Preview Card */}
          <div className="mt-6 p-4 bg-gradient-to-br from-primary/10 to-accent/10 rounded-2xl">
            <p className="text-sm text-muted-foreground mb-2">Aperçu écran de fin de leçon</p>
            <div className="bg-card rounded-xl p-6 shadow-md text-center max-w-xs mx-auto">
              <div className="text-5xl mb-3">🎉</div>
              <h3 className="font-bold text-lg mb-2">Leçon terminée !</h3>
              <div className="flex justify-center gap-4 text-sm">
                <div className="flex items-center gap-1">
                  <Zap className="w-4 h-4 text-accent" />
                  <span className="font-bold text-accent">+{xpSettings.lessonComplete} XP</span>
                </div>
                <div className="flex items-center gap-1">
                  <Flame className="w-4 h-4 text-orange-500" />
                  <span className="font-bold text-orange-500">+{xpSettings.streakBonus}</span>
                </div>
              </div>
            </div>
          </div>
          
          <Button className="mt-4" onClick={() => toast.success('Configuration sauvegardée')}>
            Sauvegarder
          </Button>
        </CardContent>
      </Card>

      {/* Badges Management */}
      <Card className="shadow-soft">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-accent" />
              Gestion des Badges
            </CardTitle>
            <CardDescription>Créez et gérez les médailles de réussite</CardDescription>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="w-4 h-4" />
                Nouveau Badge
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Créer un Badge</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Nom</Label>
                  <Input
                    value={newBadge.name}
                    onChange={(e) => setNewBadge({ ...newBadge, name: e.target.value })}
                    placeholder="Ex: Premier pas"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Input
                    value={newBadge.description}
                    onChange={(e) => setNewBadge({ ...newBadge, description: e.target.value })}
                    placeholder="Ex: Terminer sa première leçon"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Emoji</Label>
                  <div className="flex flex-wrap gap-2">
                    {EMOJI_OPTIONS.map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        onClick={() => setNewBadge({ ...newBadge, emoji })}
                        className={`w-10 h-10 text-xl rounded-lg transition-all ${
                          newBadge.emoji === emoji ? 'bg-primary/20 ring-2 ring-primary' : 'bg-muted hover:bg-muted/80'
                        }`}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Couleur</Label>
                  <div className="flex flex-wrap gap-2">
                    {COLOR_OPTIONS.map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setNewBadge({ ...newBadge, color })}
                        className={`w-8 h-8 rounded-full transition-all ${
                          newBadge.color === color ? 'ring-2 ring-offset-2 ring-primary' : ''
                        }`}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Condition</Label>
                    <Select
                      value={newBadge.condition_type}
                      onValueChange={(value) => setNewBadge({ ...newBadge, condition_type: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {CONDITION_TYPES.map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Valeur requise</Label>
                    <Input
                      type="number"
                      value={newBadge.condition_value}
                      onChange={(e) => setNewBadge({ ...newBadge, condition_value: parseInt(e.target.value) || 0 })}
                    />
                  </div>
                </div>
                
                {/* Preview */}
                <div className="p-4 bg-muted rounded-xl">
                  <p className="text-xs text-muted-foreground mb-2">Aperçu</p>
                  <div className="flex items-center gap-3">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                      style={{ backgroundColor: newBadge.color + '20' }}
                    >
                      {newBadge.emoji}
                    </div>
                    <div>
                      <p className="font-semibold">{newBadge.name || 'Nom du badge'}</p>
                      <p className="text-xs text-muted-foreground">{newBadge.description || 'Description'}</p>
                    </div>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setDialogOpen(false)}>
                  Annuler
                </Button>
                <Button onClick={handleCreateBadge} disabled={createBadge.isPending}>
                  {createBadge.isPending ? 'Création...' : 'Créer'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">Chargement...</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {badges?.map((badge) => (
                <div
                  key={badge.id}
                  className="p-4 rounded-2xl border border-border bg-card hover:shadow-md transition-all group"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                        style={{ backgroundColor: badge.color + '20' }}
                      >
                        {badge.emoji}
                      </div>
                      <div>
                        <p className="font-semibold">{badge.name}</p>
                        <p className="text-xs text-muted-foreground">{badge.description}</p>
                        <Badge variant="outline" className="mt-1 text-xs">
                          {CONDITION_TYPES.find(t => t.value === badge.condition_type)?.label}: {badge.condition_value}
                        </Badge>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="opacity-0 group-hover:opacity-100 transition-opacity text-destructive hover:text-destructive"
                      onClick={() => deleteBadge.mutate(badge.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
