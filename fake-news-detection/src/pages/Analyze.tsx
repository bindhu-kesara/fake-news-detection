import { useState } from "react";
import { useI18n } from "@/i18n/I18nProvider";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { FileText, Search, Loader2, ShieldCheck, ShieldAlert, ShieldQuestion, AlertTriangle, CheckCircle2, XCircle } from "lucide-react";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";

type AnalysisResult = {
  verdict: string;
  confidence: number;
  summary: string;
  analysis: string;
  red_flags: string[];
  sources: string[];
};

const ANALYZE_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/analyze-text`;

const verdictConfig: Record<string, { icon: typeof ShieldCheck; color: string; bg: string }> = {
  TRUE: { icon: CheckCircle2, color: "text-emerald-600 dark:text-emerald-400", bg: "bg-emerald-50 dark:bg-emerald-950/30" },
  FALSE: { icon: XCircle, color: "text-red-600 dark:text-red-400", bg: "bg-red-50 dark:bg-red-950/30" },
  MISLEADING: { icon: AlertTriangle, color: "text-amber-600 dark:text-amber-400", bg: "bg-amber-50 dark:bg-amber-950/30" },
  PARTIALLY_TRUE: { icon: ShieldAlert, color: "text-orange-600 dark:text-orange-400", bg: "bg-orange-50 dark:bg-orange-950/30" },
  UNVERIFIABLE: { icon: ShieldQuestion, color: "text-muted-foreground", bg: "bg-muted" },
};

const Analyze = () => {
  const { t, language } = useI18n();
  const { user } = useAuth();
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const analyze = async () => {
    if (!text.trim() || loading) return;
    setLoading(true);
    setResult(null);

    try {
      const resp = await fetch(ANALYZE_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({ text: text.trim(), language }),
      });

      if (!resp.ok) {
        const err = await resp.json().catch(() => null);
        throw new Error(err?.error || `Error ${resp.status}`);
      }

      const data: AnalysisResult = await resp.json();
      setResult(data);

      // Save to database
      if (user) {
        await supabase.from("verifications").insert({
          user_id: user.id,
          input_text: text.trim().slice(0, 5000),
          verdict: data.verdict,
          confidence: data.confidence,
          analysis: data.summary,
        });
      }
    } catch (e: any) {
      toast.error(e.message || "Analysis failed");
    } finally {
      setLoading(false);
    }
  };

  const vc = verdictConfig[result?.verdict || ""] || verdictConfig.UNVERIFIABLE;
  const VerdictIcon = vc.icon;

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent">
          <FileText className="h-7 w-7 text-accent-foreground" />
        </div>
        <h1 className="mb-2 font-display text-3xl font-bold text-foreground">{t("page.analyze.title")}</h1>
        <p className="mb-8 text-muted-foreground">{t("page.analyze.coming").replace("will be available after AI integration.", "Paste text below to check its credibility.")}</p>
      </div>

      <div className="surface-elevated rounded-2xl border border-border p-6">
        <textarea
          rows={6}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t("page.analyze.placeholder")}
          disabled={loading}
          className="w-full resize-none rounded-xl border border-border bg-background p-4 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary disabled:opacity-50"
        />
        <div className="mt-4 flex justify-end">
          <button
            onClick={analyze}
            disabled={loading || !text.trim()}
            className="inline-flex items-center gap-2 rounded-xl gradient-hero px-6 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity disabled:opacity-50"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            {t("page.analyze.btn")}
          </button>
        </div>
      </div>

      {result && (
        <div className="mt-8 animate-fade-up space-y-6">
          {/* Verdict card */}
          <div className={`rounded-2xl border border-border p-6 ${vc.bg}`}>
            <div className="flex items-center gap-3">
              <VerdictIcon className={`h-8 w-8 ${vc.color}`} />
              <div>
                <p className={`font-display text-2xl font-bold ${vc.color}`}>{result.verdict.replace("_", " ")}</p>
                <p className="text-sm text-muted-foreground">Confidence: {result.confidence}%</p>
              </div>
              <div className="ml-auto">
                <div className="h-16 w-16 relative">
                  <svg className="h-16 w-16 -rotate-90" viewBox="0 0 36 36">
                    <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="hsl(var(--border))" strokeWidth="3" />
                    <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray={`${result.confidence}, 100`} className={vc.color} />
                  </svg>
                  <span className={`absolute inset-0 flex items-center justify-center text-xs font-bold ${vc.color}`}>{result.confidence}%</span>
                </div>
              </div>
            </div>
            <p className="mt-3 text-sm font-medium text-foreground">{result.summary}</p>
          </div>

          {/* Analysis */}
          <div className="surface-elevated rounded-2xl border border-border p-6">
            <h3 className="mb-3 font-display text-lg font-semibold text-foreground">Detailed Analysis</h3>
            <div className="prose prose-sm max-w-none dark:prose-invert">
              <ReactMarkdown>{result.analysis}</ReactMarkdown>
            </div>
          </div>

          {/* Red flags */}
          {result.red_flags?.length > 0 && (
            <div className="surface-elevated rounded-2xl border border-border p-6">
              <h3 className="mb-3 font-display text-lg font-semibold text-foreground flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-amber-500" /> Red Flags
              </h3>
              <ul className="space-y-2">
                {result.red_flags.map((flag, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-foreground">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                    {flag}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Sources */}
          {result.sources?.length > 0 && (
            <div className="surface-elevated rounded-2xl border border-border p-6">
              <h3 className="mb-3 font-display text-lg font-semibold text-foreground">Sources</h3>
              <ul className="space-y-1">
                {result.sources.map((src, i) => (
                  <li key={i} className="text-sm text-primary break-all">{src}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Analyze;
