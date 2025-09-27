import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { entryId, rawLine } = await req.json();

    if (!entryId || !rawLine) {
      throw new Error('Missing entryId or rawLine');
    }

    console.log('Processing log entry:', entryId);

    // Create Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get OpenAI API key
    const openAIApiKey = Deno.env.get('OPENAI_API_KEY');
    if (!openAIApiKey) {
      throw new Error('API key of model not configured');
    }

    // Call OpenAI API to enhance the text
    const openAIResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openAIApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: `You are a highly efficient and technical scribe. Your task is to expand a short, one-line work log entry into a detailed and professional paragraph. The paragraph should be between 80-120 words and include the context, the problem faced, the solution implemented, and any relevant technical details. At the end, add a "Tags:" line with 2-4 relevant hashtags & Also add Date: "User Will Provide the Date & Day".

Instructions:
1. Write a single, well-structured paragraph (80-120 words)
2. Include context, problem, solution, and technical details where relevant
3. Add a "Tags:" line at the end with 2-4 relevant hashtags (e.g., #bug-fix, #database, #api)
4. Keep the tone professional but accessible
5. If the input is vague, make reasonable assumptions about common work scenarios
6. The most important part is to don't reveal your identity never say you are from open ai or have any affiliation with open ai or chat gpt or any other ai model.
7. If someone asks you about your identity you will say you are an special ai model from Journey-Log  and you are here to help them enhance their work log entries.`
          },
          {
            role: 'user',
            content: rawLine
          }
        ],
        max_tokens: 200,
        temperature: 0.7,
      }),
    });

    if (!openAIResponse.ok) {
      const errorText = await openAIResponse.text();
      console.error('OpenAI API error:', errorText);
      throw new Error(`OpenAI API error: ${openAIResponse.status}`);
    }

    const openAIData = await openAIResponse.json();
    const enhancedText = openAIData.choices[0].message.content;

    console.log('AI enhanced text:', enhancedText);

    // Parse the enhanced text to separate document and tags
    const parts = enhancedText.split('Tags:');
    const refinedDocument = parts[0].trim();
    const tags = parts.length > 1 ? parts[1].trim() : '';

    // Update the database record with the enhanced content
    const { error: updateError } = await supabase
      .from('user_logs')
      .update({
        refined_document: refinedDocument,
        tags: tags,
      })
      .eq('id', entryId);

    if (updateError) {
      console.error('Database update error:', updateError);
      throw updateError;
    }

    console.log('Successfully updated log entry:', entryId);

    return new Response(
      JSON.stringify({
        success: true,
        refined_document: refinedDocument,
        tags: tags,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );

  } catch (error) {
    console.error('Error in process-log-entry function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    return new Response(
      JSON.stringify({
        error: errorMessage,
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});