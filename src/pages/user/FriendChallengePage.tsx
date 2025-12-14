import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Swords, Users, Search, Send, Trophy, Clock, Plus, Play, Crown, Medal, Award, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';

export default function FriendChallengePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateChallenge, setShowCreateChallenge] = useState(false);
  const [exercisesCount, setExercisesCount] = useState(5);
  const [selectedFriends, setSelectedFriends] = useState<string[]>([]);

  // Fetch friends
  const { data: friends } = useQuery({
    queryKey: ['friends-challenge', user?.id],
    queryFn: async () => {
      if (!user) return [];
      
      const { data: friendsData } = await supabase
        .from('friends')
        .select('*')
        .or(`user_id.eq.${user.id},friend_id.eq.${user.id}`);

      if (!friendsData || friendsData.length === 0) return [];

      const friendIds = friendsData.map(f => f.user_id === user.id ? f.friend_id : f.user_id);

      const { data: profiles } = await supabase
        .from('user_profiles')
        .select('*')
        .in('user_id', friendIds);

      return profiles || [];
    },
    enabled: !!user,
  });

  // Fetch active 1v1 challenges
  const { data: activeChallenges } = useQuery({
    queryKey: ['active-challenges', user?.id],
    queryFn: async () => {
      if (!user) return [];
      
      const { data } = await supabase
        .from('friend_challenges')
        .select('*')
        .or(`challenger_id.eq.${user.id},challenged_id.eq.${user.id}`)
        .in('status', ['pending', 'active']);

      return data || [];
    },
    enabled: !!user,
  });

  // Fetch pending challenges received
  const { data: pendingChallenges } = useQuery({
    queryKey: ['pending-challenges', user?.id],
    queryFn: async () => {
      if (!user) return [];
      
      const { data } = await supabase
        .from('friend_challenges')
        .select('*')
        .eq('challenged_id', user.id)
        .eq('status', 'pending');

      if (!data || data.length === 0) return [];

      const challengerIds = data.map(c => c.challenger_id);
      const { data: profiles } = await supabase
        .from('user_profiles')
        .select('*')
        .in('user_id', challengerIds);

      return data.map(c => ({
        ...c,
        challenger: profiles?.find(p => p.user_id === c.challenger_id)
      }));
    },
    enabled: !!user,
  });

  // Fetch group challenges (challenges created by friends that user can participate in)
  const { data: groupChallenges } = useQuery({
    queryKey: ['group-challenges', user?.id],
    queryFn: async () => {
      if (!user || !friends) return [];
      
      const friendIds = friends.map(f => f.user_id);
      if (friendIds.length === 0) return [];

      // Fetch challenges created by friends that are still active
      const { data } = await supabase
        .from('friend_challenges')
        .select('*')
        .in('challenger_id', friendIds)
        .eq('status', 'active')
        .order('created_at', { ascending: false });

      if (!data || data.length === 0) return [];

      // Get creator profiles
      const creatorIds = [...new Set(data.map(c => c.challenger_id))];
      const { data: profiles } = await supabase
        .from('user_profiles')
        .select('*')
        .in('user_id', creatorIds);

      return data.map(c => ({
        ...c,
        creator: profiles?.find(p => p.user_id === c.challenger_id)
      }));
    },
    enabled: !!user && !!friends,
  });

  // Fetch completed challenges with results
  const { data: completedChallenges } = useQuery({
    queryKey: ['completed-challenges', user?.id],
    queryFn: async () => {
      if (!user) return [];
      
      const { data } = await supabase
        .from('friend_challenges')
        .select('*')
        .or(`challenger_id.eq.${user.id},challenged_id.eq.${user.id}`)
        .eq('status', 'completed')
        .order('completed_at', { ascending: false })
        .limit(10);

      if (!data || data.length === 0) return [];

      // Get all user profiles involved
      const userIds = [...new Set(data.flatMap(c => [c.challenger_id, c.challenged_id]))];
      const { data: profiles } = await supabase
        .from('user_profiles')
        .select('*')
        .in('user_id', userIds);

      return data.map(c => ({
        ...c,
        challenger_profile: profiles?.find(p => p.user_id === c.challenger_id),
        challenged_profile: profiles?.find(p => p.user_id === c.challenged_id)
      }));
    },
    enabled: !!user,
  });

  // Send 1v1 challenge
  const sendChallenge = useMutation({
    mutationFn: async (friendId: string) => {
      if (!user) throw new Error('Not authenticated');
      
      const { error } = await supabase
        .from('friend_challenges')
        .insert({
          challenger_id: user.id,
          challenged_id: friendId,
          exercises_count: 5,
          status: 'pending'
        });

      if (error) throw error;
    },
    onSuccess: () => {
      toast.success('Défi envoyé!');
      queryClient.invalidateQueries({ queryKey: ['active-challenges'] });
    },
    onError: () => {
      toast.error('Erreur lors de l\'envoi du défi');
    }
  });

  // Create group challenge
  const createGroupChallenge = useMutation({
    mutationFn: async () => {
      if (!user || selectedFriends.length < 2) throw new Error('Sélectionnez au moins 2 amis');
      
      // Create a challenge for each selected friend
      const challenges = selectedFriends.map(friendId => ({
        challenger_id: user.id,
        challenged_id: friendId,
        exercises_count: exercisesCount,
        status: 'active' as const
      }));

      const { error } = await supabase
        .from('friend_challenges')
        .insert(challenges);

      if (error) throw error;
    },
    onSuccess: () => {
      toast.success(`Défi de groupe créé pour ${selectedFriends.length} amis!`);
      queryClient.invalidateQueries({ queryKey: ['active-challenges'] });
      queryClient.invalidateQueries({ queryKey: ['group-challenges'] });
      setShowCreateChallenge(false);
      setSelectedFriends([]);
    },
    onError: (error: any) => {
      toast.error(error.message || 'Erreur lors de la création du défi');
    }
  });

  // Accept challenge
  const acceptChallenge = useMutation({
    mutationFn: async (challengeId: string) => {
      await supabase
        .from('friend_challenges')
        .update({ status: 'active' })
        .eq('id', challengeId);
    },
    onSuccess: () => {
      toast.success('Défi accepté! Que le meilleur gagne!');
      queryClient.invalidateQueries({ queryKey: ['pending-challenges'] });
      queryClient.invalidateQueries({ queryKey: ['active-challenges'] });
    }
  });

  // Start playing a challenge
  const playChallenge = (challengeId: string) => {
    navigate(`/app/challenge-play/${challengeId}`);
  };

  const filteredFriends = friends?.filter(f =>
    f.display_name?.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const hasPendingChallenge = (friendId: string) => {
    return activeChallenges?.some(c => 
      (c.challenger_id === user?.id && c.challenged_id === friendId) ||
      (c.challenged_id === user?.id && c.challenger_id === friendId)
    );
  };

  const toggleFriendSelection = (friendId: string) => {
    setSelectedFriends(prev => 
      prev.includes(friendId) 
        ? prev.filter(id => id !== friendId)
        : [...prev, friendId]
    );
  };

  const getRankIcon = (index: number) => {
    switch (index) {
      case 0: return <Crown className="w-5 h-5 text-yellow-500" />;
      case 1: return <Medal className="w-5 h-5 text-gray-400" />;
      case 2: return <Award className="w-5 h-5 text-amber-600" />;
      default: return <span className="text-sm font-bold text-muted-foreground">{index + 1}</span>;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 to-background pb-24">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-background/95 backdrop-blur-sm border-b px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('/app/dojo')}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-xl font-bold flex items-center gap-2">
                <Swords className="w-5 h-5 text-pink-500" />
                Défis entre amis
              </h1>
              <p className="text-sm text-muted-foreground">Créez ou rejoignez un défi</p>
            </div>
          </div>
          <Button 
            size="sm" 
            className="bg-gradient-to-r from-pink-500 to-rose-500"
            onClick={() => setShowCreateChallenge(true)}
          >
            <Plus className="w-4 h-4 mr-1" />
            Créer
          </Button>
        </div>
      </div>

      <div className="p-4">
        <Tabs defaultValue="challenges" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-4">
            <TabsTrigger value="challenges">Défis</TabsTrigger>
            <TabsTrigger value="friends">1 vs 1</TabsTrigger>
            <TabsTrigger value="results">Résultats</TabsTrigger>
          </TabsList>

          {/* Group Challenges Tab */}
          <TabsContent value="challenges" className="space-y-4">
            {/* Pending challenges received */}
            {pendingChallenges && pendingChallenges.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-3"
              >
                <h3 className="font-semibold text-sm text-muted-foreground">DÉFIS REÇUS</h3>
                
                {pendingChallenges.map((challenge: any) => (
                  <motion.div
                    key={challenge.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="bg-gradient-to-r from-pink-500 to-rose-500 rounded-2xl p-4 text-white"
                  >
                    <div className="flex items-center gap-4">
                      <Avatar className="h-12 w-12 border-2 border-white">
                        <AvatarImage src={challenge.challenger?.avatar_url} />
                        <AvatarFallback>{challenge.challenger?.display_name?.[0] || '?'}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <p className="font-bold">{challenge.challenger?.display_name || 'Anonyme'}</p>
                        <p className="text-sm text-white/80">{challenge.exercises_count} questions</p>
                      </div>
                      <Button 
                        variant="secondary" 
                        size="sm"
                        onClick={() => acceptChallenge.mutate(challenge.id)}
                      >
                        <Swords className="w-4 h-4 mr-1" />
                        Accepter
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}

            {/* Group challenges from friends */}
            <div className="space-y-3">
              <h3 className="font-semibold text-sm text-muted-foreground">DÉFIS DE GROUPE</h3>
              
              {(!groupChallenges || groupChallenges.length === 0) ? (
                <div className="text-center py-12 bg-card rounded-2xl border">
                  <Users className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Aucun défi de groupe</h3>
                  <p className="text-muted-foreground mb-4">Créez un défi pour vos amis!</p>
                  <Button onClick={() => setShowCreateChallenge(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Créer un défi
                  </Button>
                </div>
              ) : (
                <AnimatePresence>
                  {groupChallenges.map((challenge: any, index: number) => (
                    <motion.div
                      key={challenge.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="bg-card border rounded-2xl p-4"
                    >
                      <div className="flex items-center gap-4 mb-3">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={challenge.creator?.avatar_url} />
                          <AvatarFallback>{challenge.creator?.display_name?.[0] || '?'}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <p className="font-bold">Défi de {challenge.creator?.display_name || 'un ami'}</p>
                          <p className="text-sm text-muted-foreground">{challenge.exercises_count} questions</p>
                        </div>
                        <Button 
                          size="sm"
                          className="bg-gradient-to-r from-emerald-500 to-green-500"
                          onClick={() => playChallenge(challenge.id)}
                        >
                          <Play className="w-4 h-4 mr-1" />
                          Jouer
                        </Button>
                      </div>
                      
                      {/* Show scores if available */}
                      {(challenge.challenger_score > 0 || challenge.challenged_score > 0) && (
                        <div className="mt-3 pt-3 border-t flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Scores:</span>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-primary">{challenge.challenger_score || 0}</span>
                            <span className="text-muted-foreground">vs</span>
                            <span className="font-bold text-pink-500">{challenge.challenged_score || 0}</span>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>

            {/* Active challenges user is participating in */}
            {activeChallenges && activeChallenges.filter(c => c.status === 'active').length > 0 && (
              <div className="space-y-3">
                <h3 className="font-semibold text-sm text-muted-foreground">MES DÉFIS EN COURS</h3>
                
                {activeChallenges.filter(c => c.status === 'active').map((challenge: any) => (
                  <motion.div
                    key={challenge.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-2xl p-4 text-white"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-bold">Défi actif</p>
                        <p className="text-sm text-white/80">{challenge.exercises_count} questions</p>
                      </div>
                      <Button 
                        variant="secondary" 
                        size="sm"
                        onClick={() => playChallenge(challenge.id)}
                      >
                        <Play className="w-4 h-4 mr-1" />
                        Continuer
                      </Button>
                    </div>
                    
                    {/* Show current scores */}
                    <div className="mt-3 pt-3 border-t border-white/20 flex justify-around text-center">
                      <div>
                        <p className="text-2xl font-bold">{challenge.challenger_score || 0}</p>
                        <p className="text-xs text-white/80">Ton score</p>
                      </div>
                      <div className="text-white/60">vs</div>
                      <div>
                        <p className="text-2xl font-bold">{challenge.challenged_score || 0}</p>
                        <p className="text-xs text-white/80">Adversaire</p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </TabsContent>

          {/* 1v1 Friends Tab */}
          <TabsContent value="friends" className="space-y-4">
            {/* My Pending Challenges Sent */}
            {activeChallenges && activeChallenges.filter(c => c.status === 'pending' && c.challenger_id === user?.id).length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-3"
              >
                <h3 className="font-semibold text-sm text-muted-foreground">DÉFIS EN ATTENTE D'ACCEPTATION</h3>
                {activeChallenges
                  .filter(c => c.status === 'pending' && c.challenger_id === user?.id)
                  .map((challenge: any) => {
                    const friendProfile = friends?.find(f => f.user_id === challenge.challenged_id);
                    return (
                      <motion.div
                        key={challenge.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950/20 dark:to-orange-950/20 border border-amber-200 dark:border-amber-800 rounded-2xl p-4"
                      >
                        <div className="flex items-center gap-4">
                          <Avatar className="h-12 w-12 border-2 border-amber-300">
                            <AvatarImage src={friendProfile?.avatar_url || undefined} />
                            <AvatarFallback className="bg-amber-100 text-amber-600">
                              {friendProfile?.display_name?.[0] || '?'}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <p className="font-bold">{friendProfile?.display_name || 'Anonyme'}</p>
                            <div className="flex items-center gap-2 text-sm text-amber-600">
                              <motion.div
                                animate={{ rotate: 360 }}
                                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                              >
                                <Clock className="w-4 h-4" />
                              </motion.div>
                              <span>En attente de réponse...</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 px-3 py-1.5 bg-amber-100 dark:bg-amber-900/30 rounded-full">
                            <Swords className="w-4 h-4 text-amber-600" />
                            <span className="text-xs font-medium text-amber-700 dark:text-amber-400">
                              {challenge.exercises_count} Q
                            </span>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
              </motion.div>
            )}

            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Rechercher un ami..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 rounded-xl"
              />
            </div>

            {/* Friends List */}
            <div className="space-y-3">
              <h3 className="font-semibold text-sm text-muted-foreground">DÉFIER EN 1 VS 1</h3>
              
              {filteredFriends.length === 0 ? (
                <div className="text-center py-12 bg-card rounded-2xl border">
                  <Users className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Aucun ami</h3>
                  <p className="text-muted-foreground mb-4">Ajoute des amis depuis ton profil</p>
                  <Button variant="outline" onClick={() => navigate('/app/profile')}>
                    Ajouter des amis
                  </Button>
                </div>
              ) : (
                <AnimatePresence>
                  {filteredFriends.map((friend, index) => {
                    const pendingStatus = hasPendingChallenge(friend.user_id);
                    const myChallengeToFriend = activeChallenges?.find(c => 
                      c.challenger_id === user?.id && c.challenged_id === friend.user_id && c.status === 'pending'
                    );
                    const friendChallengeToMe = activeChallenges?.find(c => 
                      c.challenged_id === user?.id && c.challenger_id === friend.user_id && c.status === 'pending'
                    );
                    
                    return (
                      <motion.div
                        key={friend.user_id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        whileTap={{ scale: 0.98 }}
                        className="bg-card border rounded-2xl p-4"
                      >
                        <div className="flex items-center gap-4">
                          <Avatar className="h-12 w-12">
                            <AvatarImage src={friend.avatar_url || undefined} />
                            <AvatarFallback>{friend.display_name?.[0] || '?'}</AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <p className="font-bold">{friend.display_name || 'Anonyme'}</p>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Trophy className="w-4 h-4 text-yellow-500" />
                              <span>{friend.xp_total || 0} XP</span>
                            </div>
                          </div>
                          
                          {myChallengeToFriend ? (
                            <div className="flex items-center gap-2 text-sm text-amber-600 bg-amber-50 dark:bg-amber-950/30 px-3 py-1.5 rounded-full">
                              <motion.div
                                animate={{ rotate: 360 }}
                                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                              >
                                <Clock className="w-4 h-4" />
                              </motion.div>
                              <span className="text-xs font-medium">En attente</span>
                            </div>
                          ) : friendChallengeToMe ? (
                            <Button 
                              size="sm"
                              className="bg-gradient-to-r from-green-500 to-emerald-500"
                              onClick={() => acceptChallenge.mutate(friendChallengeToMe.id)}
                            >
                              <Check className="w-4 h-4 mr-1" />
                              Accepter
                            </Button>
                          ) : (
                            <Button 
                              size="sm"
                              className="bg-gradient-to-r from-pink-500 to-rose-500"
                              onClick={() => sendChallenge.mutate(friend.user_id)}
                              disabled={sendChallenge.isPending}
                            >
                              <Send className="w-4 h-4 mr-1" />
                              Défier
                            </Button>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              )}
            </div>
          </TabsContent>

          {/* Results Tab */}
          <TabsContent value="results" className="space-y-4">
            <h3 className="font-semibold text-sm text-muted-foreground">RÉSULTATS RÉCENTS</h3>
            
            {(!completedChallenges || completedChallenges.length === 0) ? (
              <div className="text-center py-12 bg-card rounded-2xl border">
                <Trophy className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">Aucun résultat</h3>
                <p className="text-muted-foreground">Complétez des défis pour voir vos résultats</p>
              </div>
            ) : (
              <div className="space-y-3">
                {completedChallenges.map((challenge: any, index: number) => {
                  const isWinner = challenge.winner_id === user?.id;
                  const isTie = challenge.challenger_score === challenge.challenged_score;
                  
                  return (
                    <motion.div
                      key={challenge.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className={`rounded-2xl p-4 border ${
                        isWinner 
                          ? 'bg-gradient-to-r from-yellow-50 to-amber-50 border-yellow-200' 
                          : isTie 
                            ? 'bg-card'
                            : 'bg-card'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          {isWinner ? (
                            <Crown className="w-5 h-5 text-yellow-500" />
                          ) : isTie ? (
                            <span className="text-sm font-medium text-muted-foreground">Égalité</span>
                          ) : (
                            <span className="text-sm font-medium text-muted-foreground">Défaite</span>
                          )}
                          <span className="text-sm text-muted-foreground">
                            {new Date(challenge.completed_at).toLocaleDateString('fr-FR')}
                          </span>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-around">
                        <div className="text-center">
                          <Avatar className="h-10 w-10 mx-auto mb-1">
                            <AvatarImage src={challenge.challenger_profile?.avatar_url} />
                            <AvatarFallback>{challenge.challenger_profile?.display_name?.[0] || '?'}</AvatarFallback>
                          </Avatar>
                          <p className="text-xs font-medium truncate max-w-[80px]">
                            {challenge.challenger_profile?.display_name || 'Anonyme'}
                          </p>
                          <p className="text-lg font-bold text-primary">{challenge.challenger_score || 0}</p>
                        </div>
                        
                        <span className="text-muted-foreground font-bold">VS</span>
                        
                        <div className="text-center">
                          <Avatar className="h-10 w-10 mx-auto mb-1">
                            <AvatarImage src={challenge.challenged_profile?.avatar_url} />
                            <AvatarFallback>{challenge.challenged_profile?.display_name?.[0] || '?'}</AvatarFallback>
                          </Avatar>
                          <p className="text-xs font-medium truncate max-w-[80px]">
                            {challenge.challenged_profile?.display_name || 'Anonyme'}
                          </p>
                          <p className="text-lg font-bold text-pink-500">{challenge.challenged_score || 0}</p>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Create Group Challenge Dialog */}
      <Dialog open={showCreateChallenge} onOpenChange={setShowCreateChallenge}>
        <DialogContent className="max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Button variant="ghost" size="icon" onClick={() => setShowCreateChallenge(false)} className="mr-2">
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <Swords className="w-5 h-5 text-pink-500" />
              Créer un défi de groupe
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-6 pt-4">
            {/* Number of questions */}
            <div className="space-y-3">
              <Label>Nombre de questions: {exercisesCount}</Label>
              <Slider
                value={[exercisesCount]}
                onValueChange={(v) => setExercisesCount(v[0])}
                min={3}
                max={15}
                step={1}
                className="w-full"
              />
              <p className="text-xs text-muted-foreground">
                Choisissez entre 3 et 15 questions
              </p>
            </div>

            {/* Select friends */}
            <div className="space-y-3">
              <Label>Sélectionner les participants ({selectedFriends.length} sélectionnés)</Label>
              <p className="text-xs text-muted-foreground mb-2">
                Sélectionnez au moins 2 amis pour créer un défi de groupe
              </p>
              
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {friends?.map((friend) => {
                  const isSelected = selectedFriends.includes(friend.user_id);
                  
                  return (
                    <motion.button
                      key={friend.user_id}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => toggleFriendSelection(friend.user_id)}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-colors ${
                        isSelected 
                          ? 'bg-primary/10 border-primary' 
                          : 'bg-card hover:bg-muted'
                      }`}
                    >
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={friend.avatar_url || undefined} />
                        <AvatarFallback>{friend.display_name?.[0] || '?'}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 text-left">
                        <p className="font-medium">{friend.display_name || 'Anonyme'}</p>
                        <p className="text-xs text-muted-foreground">{friend.xp_total || 0} XP</p>
                      </div>
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                        isSelected ? 'bg-primary border-primary' : 'border-muted-foreground'
                      }`}>
                        {isSelected && <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="w-2 h-2 bg-white rounded-full" />}
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* Create button */}
            <Button 
              className="w-full bg-gradient-to-r from-pink-500 to-rose-500"
              disabled={selectedFriends.length < 2 || createGroupChallenge.isPending}
              onClick={() => createGroupChallenge.mutate()}
            >
              <Swords className="w-4 h-4 mr-2" />
              Créer le défi pour {selectedFriends.length} amis
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
