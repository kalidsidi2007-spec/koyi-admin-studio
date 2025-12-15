import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';

export interface UserCourse {
  id: string;
  title: string;
  description: string | null;
  language_code: string;
  source_language: string | null;
  level: string;
}

export interface UserLesson {
  id: string;
  title: string;
  course_id: string;
  order_index: number;
}

export interface UserExercise {
  id: string;
  lesson_id: string;
  type: string;
  prompt: string;
  correct_answer: string;
  distractors: string[] | null;
  audio_url: string | null;
}

// Fetch courses filtered by user's language preferences
export function useUserCourses() {
  const queryClient = useQueryClient();
  
  // Get user's language preferences from localStorage
  const sourceLang = localStorage.getItem('koyi_source_lang');
  const targetLang = localStorage.getItem('koyi_target_lang');

  // Subscribe to realtime updates
  useEffect(() => {
    const channel = supabase
      .channel('public-courses-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'courses',
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ['user-courses', sourceLang, targetLang] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient, sourceLang, targetLang]);

  return useQuery({
    queryKey: ['user-courses', sourceLang, targetLang],
    queryFn: async (): Promise<UserCourse[]> => {
      if (!sourceLang || !targetLang) {
        return [];
      }
      
      const { data, error } = await supabase
        .from('courses')
        .select('id, title, description, language_code, level, source_language')
        .eq('source_language', sourceLang)
        .eq('language_code', targetLang)
        .order('created_at', { ascending: true });

      if (error) throw error;
      return data || [];
    },
    enabled: !!sourceLang && !!targetLang,
  });
}

// Fetch all lessons for the user app with realtime
export function useUserLessons() {
  const queryClient = useQueryClient();

  // Subscribe to realtime updates
  useEffect(() => {
    const channel = supabase
      .channel('public-lessons-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'lessons',
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ['user-lessons'] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient]);

  return useQuery({
    queryKey: ['user-lessons'],
    queryFn: async (): Promise<UserLesson[]> => {
      const { data, error } = await supabase
        .from('lessons')
        .select('id, title, course_id, order_index')
        .order('order_index', { ascending: true });

      if (error) throw error;
      return data || [];
    },
  });
}

// Fetch exercises for a specific lesson
export function useUserExercises(lessonId: string) {
  const queryClient = useQueryClient();

  // Subscribe to realtime updates for exercises
  useEffect(() => {
    const channel = supabase
      .channel(`lesson-exercises-${lessonId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'exercises',
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ['user-exercises', lessonId] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient, lessonId]);

  return useQuery({
    queryKey: ['user-exercises', lessonId],
    queryFn: async (): Promise<UserExercise[]> => {
      const { data, error } = await supabase
        .from('exercises')
        .select('*')
        .eq('lesson_id', lessonId);

      if (error) throw error;
      return data || [];
    },
    enabled: !!lessonId,
  });
}

// Fetch active languages with realtime
export function useUserLanguages() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const channel = supabase
      .channel('public-languages-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'languages',
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ['user-languages'] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient]);

  return useQuery({
    queryKey: ['user-languages'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('languages')
        .select('*')
        .eq('is_active', true)
        .order('learner_count', { ascending: false });

      if (error) throw error;
      return data || [];
    },
  });
}
