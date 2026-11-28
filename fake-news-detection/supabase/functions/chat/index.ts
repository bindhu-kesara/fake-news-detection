import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

async function searchWeb(query: string): Promise<string> {
  const apiKey = Deno.env.get("FIRECRAWL_API_KEY");
  if (!apiKey) return "";

  try {
    const response = await fetch("https://api.firecrawl.dev/v1/search", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        query,
        limit: 5,
        lang: "en",
        tbs: "qdr:m",
      }),
    });

    if (!response.ok) return "";

    const data = await response.json();
    const results = data.data || [];
    if (results.length === 0) return "";

    return results
      .map((r: any, i: number) => `[${i + 1}] ${r.title || ""}\nURL: ${r.url}\n${r.description || ""}`)
      .join("\n\n");
  } catch {
    return "";
  }
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { messages, language } = await req.json();
    const OPENAI_API_KEY = Deno.env.get("OPENAI_API_KEY");
    if (!OPENAI_API_KEY) throw new Error("OPENAI_API_KEY is not configured");

    const langMap: Record<string, string> = {
      en: "English",
      hi: "Hindi",
      te: "Telugu",
    };
    const langName = langMap[language] || "English";

    const lastUserMsg = [...messages].reverse().find((m: any) => m.role === "user");
    let webContext = "";
    if (lastUserMsg?.content) {
      console.log("Searching web for chat query:", lastUserMsg.content.slice(0, 100));
      const searchResults = await searchWeb(lastUserMsg.content);
      if (searchResults) {
        webContext = `\n\nREAL-TIME WEB SEARCH RESULTS for the user's latest question:\n${searchResults}\n\nUse these results to provide accurate, up-to-date information. Include source URLs when referencing facts.`;
      }
    }

    const systemPrompt = `You are VerifyAI, an intelligent fact-checking assistant with access to real-time web search. You specialize in:
- Analyzing claims and news articles for credibility
- Identifying misinformation patterns and red flags
- Providing evidence-based assessments with specific sources
- Explaining the difference between reliable and unreliable information

CRITICAL RULES:
- When web search results are provided, use them as your PRIMARY source of truth.
- Always cite sources with URLs when available.
- Be accurate about current events using the search results.
- If web search results contradict your training data, trust the web search results.
- Each question should be answered fresh and accurately.

Always respond in ${langName}. Be helpful, accurate, and clear. Format your responses with markdown for readability.${webContext}`;

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o",
        temperature: 0.3,
        messages: [{ role: "system", content: systemPrompt }, ...messages],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402 || response.status === 401) {
        return new Response(JSON.stringify({ error: "OpenAI API key invalid or quota exceeded." }), {
          status: response.status,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("OpenAI error:", response.status, t);
      return new Response(JSON.stringify({ error: "AI service error" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("chat error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
