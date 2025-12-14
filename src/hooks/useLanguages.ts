import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface Language {
  id: string;
  code: string;
  name: string;
  flag_emoji: string | null;
  flag_url: string | null;
  learner_count: number;
  is_active: boolean;
  created_at: string;
}

export function useLanguages() {
  return useQuery({
    queryKey: ['languages'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('languages')
        .select('*')
        .order('learner_count', { ascending: false });
      
      if (error) throw error;
      return data as Language[];
    },
  });
}

export function useCreateLanguage() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (language: { name: string; code: string; flag_emoji?: string }) => {
      const { error } = await supabase
        .from('languages')
        .insert([language]);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['languages'] });
      toast.success('Langue ajoutée avec succès');
    },
    onError: () => {
      toast.error('Erreur lors de l\'ajout');
    },
  });
}

export function useDeleteLanguage() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('languages')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['languages'] });
      toast.success('Langue supprimée');
    },
    onError: () => {
      toast.error('Erreur lors de la suppression');
    },
  });
}
