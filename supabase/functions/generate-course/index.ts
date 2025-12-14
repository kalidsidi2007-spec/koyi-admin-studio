import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { courseTitle, languageCode, level, contentText, userId } = await req.json();
    
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }
    
    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      throw new Error('Supabase configuration is missing');
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    const languageNames: Record<string, string> = {
      'ha': 'Hausa',
      'za': 'Zarma',
      'ta': 'Tamashek'
    };

    const langName = languageNames[languageCode] || languageCode;

    const systemPrompt = `Tu es un expert en création de cours de langues du Niger.
Tu dois analyser le texte fourni et créer un cours structuré avec des leçons et exercices.
Tu dois TOUJOURS répondre avec un JSON valide, sans texte supplémentaire.`;

    const userPrompt = `Analyse ce texte et crée un cours de langue ${langName} pour le niveau "${level}":

"""
${contentText}
"""

Génère une structure de cours avec 3-5 leçons, chaque leçon ayant 3-5 exercices.

Réponds UNIQUEMENT avec ce format JSON:
{
  "description": "Description courte du cours",
  "lessons": [
    {
      "title": "Titre de la leçon",
      "exercises": [
        {
          "type": "multiple_choice",
          "prompt": "Question en français",
          "correct_answer": "Réponse en ${langName}",
          "distractors": ["option1", "option2", "option3"]
        }
      ]
    }
  ]
}

Types d'exercices possibles: multiple_choice, flashcard, audio_recognition, matching`;

    console.log('Calling Lovable AI Gateway to generate course structure');

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('AI Gateway error:', response.status, errorText);
      
      if (response.status === 429) {
        return new Response(JSON.stringify({ 
          error: 'Limite de requêtes atteinte. Veuillez réessayer dans quelques instants.' 
        }), {
          status: 429,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      
      throw new Error(`AI Gateway error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    
    console.log('AI Response:', content);

    // Parse the JSON response
    let parsedContent;
    try {
      let cleanContent = content.trim();
      if (cleanContent.startsWith('```json')) {
        cleanContent = cleanContent.slice(7);
      }
      if (cleanContent.startsWith('```')) {
        cleanContent = cleanContent.slice(3);
      }
      if (cleanContent.endsWith('```')) {
        cleanContent = cleanContent.slice(0, -3);
      }
      parsedContent = JSON.parse(cleanContent.trim());
    } catch (parseError) {
      console.error('Failed to parse AI response:', parseError);
      throw new Error('Erreur de parsing de la réponse IA');
    }

    // Create the course in the database
    const { data: course, error: courseError } = await supabase
      .from('courses')
      .insert({
        title: courseTitle,
        language_code: languageCode,
        level,
        description: parsedContent.description,
        user_id: userId,
      })
      .select()
      .single();

    if (courseError) {
      console.error('Error creating course:', courseError);
      throw new Error('Erreur lors de la création du cours');
    }

    console.log('Course created:', course.id);

    // Create lessons and exercises
    for (let i = 0; i < parsedContent.lessons.length; i++) {
      const lessonData = parsedContent.lessons[i];
      
      const { data: lesson, error: lessonError } = await supabase
        .from('lessons')
        .insert({
          course_id: course.id,
          title: lessonData.title,
          order_index: i,
        })
        .select()
        .single();

      if (lessonError) {
        console.error('Error creating lesson:', lessonError);
        continue;
      }

      console.log('Lesson created:', lesson.id);

      // Create exercises for this lesson
      if (lessonData.exercises && lessonData.exercises.length > 0) {
        const exercisesToInsert = lessonData.exercises.map((ex: any) => ({
          lesson_id: lesson.id,
          type: ex.type || 'multiple_choice',
          prompt: ex.prompt,
          correct_answer: ex.correct_answer,
          distractors: ex.distractors || [],
        }));

        const { error: exerciseError } = await supabase
          .from('exercises')
          .insert(exercisesToInsert);

        if (exerciseError) {
          console.error('Error creating exercises:', exerciseError);
        } else {
          console.log(`Created ${exercisesToInsert.length} exercises for lesson ${lesson.id}`);
        }
      }
    }

    return new Response(JSON.stringify({ 
      success: true, 
      courseId: course.id,
      lessonsCount: parsedContent.lessons.length,
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in generate-course function:', error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : 'Erreur inconnue' 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
