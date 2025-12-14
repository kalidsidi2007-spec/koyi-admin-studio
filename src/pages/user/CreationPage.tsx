import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Mic, MicOff, Globe, Lock, Users, Share2, Star, Heart, Bookmark, ChevronRight, X, Search, Send, Check, BookOpen, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { GameHeader } from '@/components/user/GameHeader';
import { BottomTabBar } from '@/components/user/BottomTabBar';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';

interface Lesson {
  id: string;
  source_text: string;
  target_text: string;
  audio_url?: string;
}

interface Course {
  id: string;
  title: string;
  description: string | null;
  source_language: string;
  target_language: string;
  color: string;
  is_public: boolean;
  likes_count: number;
  favorites_count: number;
  average_rating: number;
  user_id: string;
  created_at: string;
  user_profile?: {
    display_name: string | null;
    avatar_url: string | null;
  };
}

const LANGUAGES = [
  { code: 'fr', name: 'Français', icon: 'FR' },
  { code: 'en', name: 'English', icon: 'EN' },
  { code: 'ar', name: 'العربية', icon: 'AR' },
  { code: 'ha', name: 'Haoussa', icon: 'HA' },
  { code: 'za', name: 'Zarma', icon: 'ZA' },
  { code: 'ta', name: 'Tamashek', icon: 'TA' },
];

const COLORS = [
  '#10b981', '#f97316', '#3b82f6', '#8b5cf6', '#ec4899', '#ef4444', '#14b8a6', '#f59e0b'
];

export default function CreationPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'my' | 'public' | 'create'>('my');
  const [myCourses, setMyCourses] = useState<Course[]>([]);
  const [publicCourses, setPublicCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Creation form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [sourceLanguage, setSourceLanguage] = useState('fr');
  const [targetLanguage, setTargetLanguage] = useState('ta');
  const [selectedColor, setSelectedColor] = useState(COLORS[0]);
  const [isPublic, setIsPublic] = useState(false);
  const [lessons, setLessons] = useState<Lesson[]>([
    { id: '1', source_text: '', target_text: '' }
  ]);
  const [isRecording, setIsRecording] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Share dialog
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [selectedCourseToShare, setSelectedCourseToShare] = useState<Course | null>(null);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [userSearchQuery, setUserSearchQuery] = useState('');

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    fetchCourses();
    fetchUsers();

    const channel = supabase
      .channel('user_courses')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'user_created_courses' }, () => {
        fetchCourses();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const fetchCourses = async () => {
    if (!user) return;
    try {
      // Fetch my courses
      const { data: myData } = await supabase
        .from('user_created_courses')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      setMyCourses(myData || []);

      // Fetch public courses
      const { data: publicData } = await supabase
        .from('user_created_courses')
        .select('*')
        .eq('is_public', true)
        .neq('user_id', user.id)
        .order('created_at', { ascending: false });

      setPublicCourses(publicData || []);
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const { data } = await supabase
        .from('user_profiles')
        .select('*')
        .limit(50);
      setAllUsers(data || []);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const addLesson = () => {
    if (lessons.length >= 5) {
      toast.error('Maximum 5 leçons par cours');
      return;
    }
    setLessons([...lessons, { id: Date.now().toString(), source_text: '', target_text: '' }]);
  };

  const removeLesson = (id: string) => {
    if (lessons.length === 1) {
      toast.error('Un cours doit avoir au moins une leçon');
      return;
    }
    setLessons(lessons.filter(l => l.id !== id));
  };

  const updateLesson = (id: string, field: 'source_text' | 'target_text', value: string) => {
    setLessons(lessons.map(l => l.id === id ? { ...l, [field]: value } : l));
  };

  const startRecording = async (lessonId: string) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        await uploadAudio(lessonId, audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(lessonId);
    } catch (error) {
      console.error('Error starting recording:', error);
      toast.error('Erreur lors de l\'enregistrement');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(null);
    }
  };

  const uploadAudio = async (lessonId: string, audioBlob: Blob) => {
    try {
      const fileName = `user-audio/${user?.id}/${Date.now()}.webm`;
      const { error: uploadError } = await supabase.storage
        .from('audio-files')
        .upload(fileName, audioBlob);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('audio-files')
        .getPublicUrl(fileName);

      setLessons(lessons.map(l => l.id === lessonId ? { ...l, audio_url: publicUrl } : l));
      toast.success('Audio enregistré');
    } catch (error) {
      console.error('Error uploading audio:', error);
      toast.error('Erreur lors de l\'upload');
    }
  };

  const saveCourse = async () => {
    if (!user) return;
    if (!title.trim()) {
      toast.error('Veuillez donner un titre à votre cours');
      return;
    }
    if (lessons.some(l => !l.source_text.trim() || !l.target_text.trim())) {
      toast.error('Veuillez remplir toutes les leçons');
      return;
    }

    setIsSaving(true);
    try {
      // Create course
      const { data: course, error: courseError } = await supabase
        .from('user_created_courses')
        .insert({
          user_id: user.id,
          title,
          description,
          source_language: sourceLanguage,
          target_language: targetLanguage,
          color: selectedColor,
          is_public: isPublic
        })
        .select()
        .single();

      if (courseError) throw courseError;

      // Create lessons
      const lessonsData = lessons.map((l, index) => ({
        course_id: course.id,
        user_id: user.id,
        source_text: l.source_text,
        target_text: l.target_text,
        audio_url: l.audio_url,
        order_index: index
      }));

      const { error: lessonsError } = await supabase
        .from('user_created_lessons')
        .insert(lessonsData);

      if (lessonsError) throw lessonsError;

      toast.success('Cours créé avec succès!');
      
      // Reset form
      setTitle('');
      setDescription('');
      setLessons([{ id: '1', source_text: '', target_text: '' }]);
      setIsPublic(false);
      setActiveTab('my');
      fetchCourses();
    } catch (error) {
      console.error('Error saving course:', error);
      toast.error('Erreur lors de la création');
    } finally {
      setIsSaving(false);
    }
  };

  const handleLike = async (courseId: string) => {
    if (!user) return;
    try {
      const { data: existing } = await supabase
        .from('course_likes')
        .select()
        .eq('course_id', courseId)
        .eq('user_id', user.id)
        .single();

      if (existing) {
        await supabase.from('course_likes').delete().eq('id', existing.id);
        toast.success('Like retiré');
      } else {
        await supabase.from('course_likes').insert({ course_id: courseId, user_id: user.id });
        toast.success('Cours aimé!');
      }
      fetchCourses();
    } catch (error) {
      console.error('Error liking:', error);
    }
  };

  const handleFavorite = async (courseId: string) => {
    if (!user) return;
    try {
      const { data: existing } = await supabase
        .from('course_favorites')
        .select()
        .eq('course_id', courseId)
        .eq('user_id', user.id)
        .single();

      if (existing) {
        await supabase.from('course_favorites').delete().eq('id', existing.id);
        toast.success('Retiré des favoris');
      } else {
        await supabase.from('course_favorites').insert({ course_id: courseId, user_id: user.id });
        toast.success('Ajouté aux favoris!');
      }
    } catch (error) {
      console.error('Error favoriting:', error);
    }
  };

  const shareToWhatsApp = (course: Course) => {
    const text = `Découvrez mon cours "${course.title}" sur Koyi!\n\nApprenez ${LANGUAGES.find(l => l.code === course.target_language)?.name} avec moi!`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  const shareToUser = async (receiverId: string) => {
    if (!user || !selectedCourseToShare) return;
    try {
      await supabase.from('course_shares').insert({
        course_id: selectedCourseToShare.id,
        sender_id: user.id,
        receiver_id: receiverId
      });
      toast.success('Cours partagé!');
      setShareDialogOpen(false);
    } catch (error) {
      console.error('Error sharing:', error);
      toast.error('Erreur lors du partage');
    }
  };

  const filteredPublicCourses = publicCourses.filter(c =>
    c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredUsers = allUsers.filter(u =>
    u.user_id !== user?.id &&
    (u.display_name?.toLowerCase().includes(userSearchQuery.toLowerCase()) || false)
  );

  const getLanguage = (code: string) => LANGUAGES.find(l => l.code === code);

  const renderCourseCard = (course: Course, showActions = true) => (
    <motion.div
      key={course.id}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card border border-border rounded-2xl overflow-hidden"
    >
      <div className="h-3" style={{ backgroundColor: course.color }} />
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div>
            <h3 className="font-bold text-foreground">{course.title}</h3>
            <p className="text-sm text-muted-foreground flex items-center gap-1">
              <span className="bg-muted px-1.5 py-0.5 rounded text-xs font-bold">{getLanguage(course.source_language)?.icon}</span>
              <ChevronRight className="h-3 w-3" />
              <span className="bg-muted px-1.5 py-0.5 rounded text-xs font-bold">{getLanguage(course.target_language)?.icon}</span>
            </p>
          </div>
          <Badge variant={course.is_public ? 'default' : 'secondary'}>
            {course.is_public ? <Users className="h-3 w-3 mr-1" /> : <Lock className="h-3 w-3 mr-1" />}
            {course.is_public ? 'Public' : 'Privé'}
          </Badge>
        </div>

        {course.description && (
          <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{course.description}</p>
        )}

        {showActions && (
          <div className="flex items-center justify-between pt-3 border-t border-border">
            <div className="flex items-center gap-3">
              <button onClick={() => handleLike(course.id)} className="flex items-center gap-1 text-muted-foreground hover:text-red-500 transition-colors">
                <Heart className="h-4 w-4" />
                <span className="text-sm">{course.likes_count}</span>
              </button>
              <button onClick={() => handleFavorite(course.id)} className="flex items-center gap-1 text-muted-foreground hover:text-yellow-500 transition-colors">
                <Bookmark className="h-4 w-4" />
              </button>
              <div className="flex items-center gap-1 text-muted-foreground">
                <Star className="h-4 w-4 text-yellow-500" />
                <span className="text-sm">{course.average_rating || 0}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="ghost"
                onClick={() => shareToWhatsApp(course)}
              >
                <Share2 className="h-4 w-4" />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setSelectedCourseToShare(course);
                  setShareDialogOpen(true);
                }}
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-background pb-24">
      <GameHeader />

      {/* Tabs */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm border-b border-border px-4 py-3">
        <div className="flex gap-2">
          {[
            { id: 'my', label: 'Mes Cours', icon: BookOpen },
            { id: 'public', label: 'Publics', icon: Globe },
            { id: 'create', label: 'Créer', icon: Sparkles },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 py-2 px-3 rounded-xl font-medium text-sm transition-all flex items-center justify-center gap-1.5 ${
                activeTab === tab.id
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground'
              }`}
            >
              <tab.icon className="h-4 w-4" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-4">
        <AnimatePresence mode="wait">
          {/* My Courses Tab */}
          {activeTab === 'my' && (
            <motion.div
              key="my"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-4"
            >
              {myCourses.length === 0 ? (
                <div className="text-center py-12">
                  <Plus className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Aucun cours créé</h3>
                  <p className="text-muted-foreground mb-4">Créez votre premier cours!</p>
                  <Button onClick={() => setActiveTab('create')}>
                    <Plus className="h-4 w-4 mr-2" />
                    Créer un cours
                  </Button>
                </div>
              ) : (
                myCourses.map(course => renderCourseCard(course))
              )}
            </motion.div>
          )}

          {/* Public Courses Tab */}
          {activeTab === 'public' && (
            <motion.div
              key="public"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-4"
            >
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  placeholder="Rechercher des cours..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 rounded-xl"
                />
              </div>

              {filteredPublicCourses.length === 0 ? (
                <div className="text-center py-12">
                  <Globe className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Aucun cours public</h3>
                  <p className="text-muted-foreground">Les cours de la communauté apparaîtront ici</p>
                </div>
              ) : (
                filteredPublicCourses.map(course => renderCourseCard(course))
              )}
            </motion.div>
          )}

          {/* Create Tab */}
          {activeTab === 'create' && (
            <motion.div
              key="create"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-6"
            >
              {/* Course Info */}
              <div className="space-y-4">
                <div>
                  <Label>Titre du cours</Label>
                  <Input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Ex: Les salutations en Tamashek"
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label>Description (optionnel)</Label>
                  <Textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Décrivez votre cours..."
                    className="mt-1"
                  />
                </div>

                {/* Languages */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Langue source</Label>
                    <select
                      value={sourceLanguage}
                      onChange={(e) => setSourceLanguage(e.target.value)}
                      className="w-full mt-1 p-2 rounded-lg border border-border bg-background"
                    >
                      {LANGUAGES.map(l => (
                        <option key={l.code} value={l.code}>{l.icon} - {l.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <Label>Langue cible</Label>
                    <select
                      value={targetLanguage}
                      onChange={(e) => setTargetLanguage(e.target.value)}
                      className="w-full mt-1 p-2 rounded-lg border border-border bg-background"
                    >
                      {LANGUAGES.map(l => (
                        <option key={l.code} value={l.code}>{l.icon} - {l.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Color */}
                <div>
                  <Label>Couleur</Label>
                  <div className="flex gap-2 mt-2">
                    {COLORS.map(color => (
                      <button
                        key={color}
                        onClick={() => setSelectedColor(color)}
                        className={`w-8 h-8 rounded-full transition-all ${
                          selectedColor === color ? 'ring-2 ring-offset-2 ring-primary' : ''
                        }`}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>

                {/* Public Toggle */}
                <div className="flex items-center justify-between p-4 bg-muted rounded-xl">
                  <div>
                    <p className="font-medium">Cours public</p>
                    <p className="text-sm text-muted-foreground">Visible par tout le monde</p>
                  </div>
                  <Switch checked={isPublic} onCheckedChange={setIsPublic} />
                </div>
              </div>

              {/* Lessons */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <Label>Leçons ({lessons.length}/5)</Label>
                  <Button size="sm" variant="outline" onClick={addLesson} disabled={lessons.length >= 5}>
                    <Plus className="h-4 w-4 mr-1" />
                    Ajouter
                  </Button>
                </div>

                <div className="space-y-4">
                  {lessons.map((lesson, index) => (
                    <motion.div
                      key={lesson.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-4 border border-border rounded-xl space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-muted-foreground">Leçon {index + 1}</span>
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant={isRecording === lesson.id ? 'destructive' : 'outline'}
                            onClick={() => isRecording === lesson.id ? stopRecording() : startRecording(lesson.id)}
                          >
                            {isRecording === lesson.id ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => removeLesson(lesson.id)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </div>
                      <Input
                        value={lesson.source_text}
                        onChange={(e) => updateLesson(lesson.id, 'source_text', e.target.value)}
                        placeholder={`Mot/Phrase en ${getLanguage(sourceLanguage)?.name}`}
                      />
                      <Input
                        value={lesson.target_text}
                        onChange={(e) => updateLesson(lesson.id, 'target_text', e.target.value)}
                        placeholder={`Traduction en ${getLanguage(targetLanguage)?.name}`}
                      />
                      {lesson.audio_url && (
                        <audio src={lesson.audio_url} controls className="w-full" />
                      )}
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Save Button */}
              <Button
                onClick={saveCourse}
                disabled={isSaving}
                className="w-full h-12 rounded-xl"
              >
                {isSaving ? 'Création...' : 'Créer le cours'}
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Share Dialog */}
      <Dialog open={shareDialogOpen} onOpenChange={setShareDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Partager à un ami</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Rechercher un utilisateur..."
                value={userSearchQuery}
                onChange={(e) => setUserSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {filteredUsers.map(u => (
                <button
                  key={u.id}
                  onClick={() => shareToUser(u.user_id)}
                  className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-accent transition-colors"
                >
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={u.avatar_url} />
                    <AvatarFallback>{u.display_name?.[0] || '?'}</AvatarFallback>
                  </Avatar>
                  <span className="font-medium">{u.display_name || 'Anonyme'}</span>
                  <ChevronRight className="h-4 w-4 ml-auto text-muted-foreground" />
                </button>
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <BottomTabBar />
    </div>
  );
}
