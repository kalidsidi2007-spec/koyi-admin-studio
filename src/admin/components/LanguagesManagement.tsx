import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { useLanguages, useCreateLanguage, useDeleteLanguage } from '@/hooks/useLanguages';
import { Globe, Plus, Trash2, Users } from 'lucide-react';
import { toast } from 'sonner';

const FLAG_EMOJIS = ['🇳🇪', '🇳🇬', '🇧🇫', '🇲🇱', '🇹🇩', '🇸🇳', '🇨🇮', '🏳️'];

export default function LanguagesManagement() {
  const { data: languages, isLoading } = useLanguages();
  const createLanguage = useCreateLanguage();
  const deleteLanguage = useDeleteLanguage();
  
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newLanguage, setNewLanguage] = useState({
    name: '',
    code: '',
    flag_emoji: '🏳️',
  });

  const handleCreate = async () => {
    if (!newLanguage.name || !newLanguage.code) {
      toast.error('Le nom et le code sont requis');
      return;
    }
    await createLanguage.mutateAsync(newLanguage);
    setDialogOpen(false);
    setNewLanguage({ name: '', code: '', flag_emoji: '🏳️' });
  };

  return (
    <div className="space-y-6 animate-slide-in">
      <Card className="shadow-soft">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Globe className="w-5 h-5 text-primary" />
              Catalogue des Langues
            </CardTitle>
            <CardDescription>Gérez les langues disponibles dans l'application</CardDescription>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="w-4 h-4" />
                Ajouter une langue
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Ajouter une langue</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Nom de la langue</Label>
                  <Input
                    value={newLanguage.name}
                    onChange={(e) => setNewLanguage({ ...newLanguage, name: e.target.value })}
                    placeholder="Ex: Haoussa"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Code (2 lettres)</Label>
                  <Input
                    value={newLanguage.code}
                    onChange={(e) => setNewLanguage({ ...newLanguage, code: e.target.value.toLowerCase().slice(0, 2) })}
                    placeholder="Ex: ha"
                    maxLength={2}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Drapeau (Emoji)</Label>
                  <div className="flex flex-wrap gap-2">
                    {FLAG_EMOJIS.map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        onClick={() => setNewLanguage({ ...newLanguage, flag_emoji: emoji })}
                        className={`w-12 h-12 text-2xl rounded-xl transition-all ${
                          newLanguage.flag_emoji === emoji ? 'bg-primary/20 ring-2 ring-primary' : 'bg-muted hover:bg-muted/80'
                        }`}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>
                
                {/* Preview */}
                <div className="p-4 bg-muted rounded-xl">
                  <p className="text-xs text-muted-foreground mb-2">Aperçu</p>
                  <div className="flex items-center gap-3 bg-card rounded-xl p-3">
                    <span className="text-3xl">{newLanguage.flag_emoji}</span>
                    <div>
                      <p className="font-semibold">{newLanguage.name || 'Nom de la langue'}</p>
                      <p className="text-xs text-muted-foreground uppercase">{newLanguage.code || 'xx'}</p>
                    </div>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setDialogOpen(false)}>
                  Annuler
                </Button>
                <Button onClick={handleCreate} disabled={createLanguage.isPending}>
                  {createLanguage.isPending ? 'Ajout...' : 'Ajouter'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">Chargement...</div>
          ) : languages?.length === 0 ? (
            <div className="text-center py-12">
              <Globe className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">Aucune langue configurée</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {languages?.map((language) => (
                <div
                  key={language.id}
                  className="flex items-center justify-between p-4 rounded-2xl border border-border bg-card hover:shadow-md transition-all group"
                >
                  <div className="flex items-center gap-4">
                    <span className="text-4xl">{language.flag_emoji || '🏳️'}</span>
                    <div>
                      <p className="font-semibold text-lg">{language.name}</p>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <span className="uppercase font-mono bg-muted px-1.5 py-0.5 rounded">{language.code}</span>
                        <span className="flex items-center gap-1">
                          <Users className="w-3 h-3" />
                          {language.learner_count?.toLocaleString() || 0} apprenants
                        </span>
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="opacity-0 group-hover:opacity-100 transition-opacity text-destructive hover:text-destructive"
                    onClick={() => deleteLanguage.mutate(language.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
