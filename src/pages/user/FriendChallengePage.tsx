import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Swords, Users, Search, Send, Trophy, Clock, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

export default function FriendChallengePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');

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

  // Fetch active challenges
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

      // Get challenger profiles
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

  // Send challenge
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

  const filteredFriends = friends?.filter(f =>
    f.display_name?.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const hasPendingChallenge = (friendId: string) => {
    return activeChallenges?.some(c => 
      (c.challenger_id === user?.id && c.challenged_id === friendId) ||
      (c.challenged_id === user?.id && c.challenger_id === friendId)
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 to-background pb-24">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-background/95 backdrop-blur-sm border-b px-4 py-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate('/app/dojo')}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-xl font-bold flex items-center gap-2">
              <Swords className="w-5 h-5 text-pink-500" />
              Défier un ami
            </h1>
            <p className="text-sm text-muted-foreground">5 questions, que le meilleur gagne!</p>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-6">
        {/* Pending Challenges */}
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
                    <p className="text-sm text-white/80">t'a défié!</p>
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
          <h3 className="font-semibold text-sm text-muted-foreground">CHOISIR UN ADVERSAIRE</h3>
          
          {filteredFriends.length === 0 ? (
            <div className="text-center py-12">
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
                const isPending = hasPendingChallenge(friend.user_id);
                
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
                      
                      {isPending ? (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Clock className="w-4 h-4" />
                          <span>En attente</span>
                        </div>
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
      </div>
    </div>
  );
}
