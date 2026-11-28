import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

async function searchWeb(query: string): Promise<string> {
  const apiKey = Deno.env.get("FIRECRAWL_API_KEY");
  if (!apiKey) {
    console.warn("FIRECRAWL_API_KEY not set, skipping web search");
    return "";
  }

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

    if (!response.ok) {
      console.error("Firecrawl search error:", response.status);
      return "";
    }

    const data = await response.json();
    const results = data.data || [];
    if (results.length === 0) return "";

    return results
      .map((r: any, i: number) => `[${i + 1}] ${r.title || ""}\nURL: ${r.url}\n${r.description || ""}`)
      .join("\n\n");
  } catch (e) {
    console.error("Web search failed:", e);
    return "";
  }
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { text, language } = await req.json();
    const OPENAI_API_KEY = Deno.env.get("OPENAI_API_KEY");
    if (!OPENAI_API_KEY) throw new Error("OPENAI_API_KEY is not configured");

    const langMap: Record<string, string> = { en: "English", hi: "Hindi", te: "Telugu" };
    const langName = langMap[language] || "English";

    console.log("Searching web for:", text.slice(0, 100));
    const searchResults = await searchWeb(text);
    console.log("Search results found:", searchResults ? "yes" : "no");

    const webContext = searchResults
      ? `\n\n## REAL-TIME WEB SEARCH RESULTS (use these as primary evidence):\n${searchResults}\n\nIMPORTANT: Base your analysis primarily on the web search results above. These are current and up-to-date.`
      : "\n\nNote: No web search results were available. Analyze based on your knowledge but clearly state if you're unsure about recent events.";

    const systemPrompt = `You are VerifyAI, an expert fact-checker with access to real-time web search results. Analyze the given text and respond ONLY with valid JSON (no markdown, no code fences). Use this exact structure:
{
  "verdict": "TRUE" | "FALSE" | "MISLEADING" | "UNVERIFIABLE" | "PARTIALLY_TRUE",
  "confidence": <number 0-100>,
  "summary": "<one-line summary of your finding>",
  "analysis": "<detailed analysis in 3-5 paragraphs with specific evidence from web search>",
  "red_flags": ["<specific red flag found>", ...],
  "sources": ["<actual source URLs from search results>", ...]
}

CRITICAL RULES:
- Use the web search results as your PRIMARY source of truth for current events.
- Include actual URLs from the search results in your sources array.
- If the web search shows the event HAS happened, acknowledge it.
- Be accurate about dates, scores, and outcomes based on search results.
- Each request is independent - analyze fresh.

Respond in ${langName}. Be thorough, specific, and evidence-based.`;

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Analyze this text for accuracy and misinformation:\n\n"${text}"${webContext}` },
        ],
        temperature: 0.1,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again later." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402 || response.status === 401) {
        return new Response(JSON.stringify({ error: "OpenAI API key invalid or quota exceeded." }), {
          status: response.status, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("OpenAI error:", response.status, t);
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || "";

    let result;
    try {
      const cleaned = content.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
      result = JSON.parse(cleaned);
    } catch {
      result = {
        verdict: "UNVERIFIABLE",
        confidence: 0,
        summary: "Could not parse AI response",
        analysis: content,
        red_flags: [],
        sources: [],
      };
    }

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("analyze-text error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
