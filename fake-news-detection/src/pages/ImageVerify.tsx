import { useState, useRef } from "react";
import { useI18n } from "@/i18n/I18nProvider";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Image as ImageIcon, Upload, Loader2, ShieldCheck, ShieldAlert, AlertTriangle, CheckCircle2, XCircle, X } from "lucide-react";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";

type ImageResult = {
  verdict: string;
  confidence: number;
  summary: string;
  analysis: string;
  red_flags: string[];
  details: {
    manipulation_signs?: string;
    ai_generation_signs?: string;
    metadata_notes?: string;
  };
};

const ANALYZE_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/analyze-image`;

const verdictConfig: Record<string, { color: string; bg: string }> = {
  AUTHENTIC: { color: "text-emerald-600 dark:text-emerald-400", bg: "bg-emerald-50 dark:bg-emerald-950/30" },
  MANIPULATED: { color: "text-red-600 dark:text-red-400", bg: "bg-red-50 dark:bg-red-950/30" },
  AI_GENERATED: { color: "text-purple-600 dark:text-purple-400", bg: "bg-purple-50 dark:bg-purple-950/30" },
  MISLEADING_CONTEXT: { color: "text-amber-600 dark:text-amber-400", bg: "bg-amber-50 dark:bg-amber-950/30" },
  UNVERIFIABLE: { color: "text-muted-foreground", bg: "bg-muted" },
};

const ImageVerify = () => {
  const { t, language } = useI18n();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ImageResult | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error("Image must be under 10MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = async (e) => {
      const dataUrl = e.target?.result as string;
      setPreview(dataUrl);
      setResult(null);
      setLoading(true);

      const base64 = dataUrl.split(",")[1];
      try {
        const resp = await fetch(ANALYZE_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
          body: JSON.stringify({ imageBase64: base64, mimeType: file.type, language }),
        });

        if (!resp.ok) {
          const err = await resp.json().catch(() => null);
          throw new Error(err?.error || `Error ${resp.status}`);
        }

        const data: ImageResult = await resp.json();
        setResult(data);

        if (user) {
          await supabase.from("image_verifications").insert({
            user_id: user.id,
            verdict: data.verdict,
            confidence: data.confidence,
            analysis: data.summary,
          });
        }
      } catch (e: any) {
        toast.error(e.message || "Image analysis failed");
      } finally {
        setLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const vc = verdictConfig[result?.verdict || ""] || verdictConfig.UNVERIFIABLE;

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent">
          <ImageIcon className="h-7 w-7 text-accent-foreground" />
        </div>
        <h1 className="mb-2 font-display text-3xl font-bold text-foreground">{t("page.image.title")}</h1>
        <p className="mb-8 text-muted-foreground">Upload an image to check for manipulation, deepfakes, or AI generation.</p>
      </div>

      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} />

      {!preview ? (
        <div
          onClick={() => fileRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          className="cursor-pointer surface-elevated rounded-2xl border-2 border-dashed border-border p-12 text-center transition-colors hover:border-primary/30"
        >
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-accent">
            <Upload className="h-8 w-8 text-accent-foreground" />
          </div>
          <p className="font-medium text-foreground">{t("page.image.upload")}</p>
          <p className="mt-2 text-sm text-muted-foreground">Drag & drop or click to browse (max 10MB)</p>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="relative surface-elevated rounded-2xl border border-border p-4">
            <button
              onClick={() => { setPreview(null); setResult(null); }}
              className="absolute right-3 top-3 rounded-lg bg-background/80 p-1.5 hover:bg-secondary"
            >
              <X className="h-4 w-4" />
            </button>
            <img src={preview} alt="Uploaded" className="mx-auto max-h-80 rounded-xl object-contain" />
          </div>

          {loading && (
            <div className="flex items-center justify-center gap-3 py-8">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
              <p className="text-muted-foreground">Analyzing image...</p>
            </div>
          )}

          {result && (
            <div className="animate-fade-up space-y-6">
              <div className={`rounded-2xl border border-border p-6 ${vc.bg}`}>
                <div className="flex items-center gap-3">
                  <div>
                    <p className={`font-display text-2xl font-bold ${vc.color}`}>{result.verdict.replace(/_/g, " ")}</p>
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

              <div className="surface-elevated rounded-2xl border border-border p-6">
                <h3 className="mb-3 font-display text-lg font-semibold text-foreground">Detailed Analysis</h3>
                <div className="prose prose-sm max-w-none dark:prose-invert">
                  <ReactMarkdown>{result.analysis}</ReactMarkdown>
                </div>
              </div>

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

              {result.details && (
                <div className="surface-elevated rounded-2xl border border-border p-6">
                  <h3 className="mb-3 font-display text-lg font-semibold text-foreground">Technical Details</h3>
                  <div className="space-y-3 text-sm">
                    {result.details.manipulation_signs && (
                      <div><span className="font-medium text-foreground">Manipulation Signs:</span> <span className="text-muted-foreground">{result.details.manipulation_signs}</span></div>
                    )}
                    {result.details.ai_generation_signs && (
                      <div><span className="font-medium text-foreground">AI Generation Signs:</span> <span className="text-muted-foreground">{result.details.ai_generation_signs}</span></div>
                    )}
                    {result.details.metadata_notes && (
                      <div><span className="font-medium text-foreground">Metadata:</span> <span className="text-muted-foreground">{result.details.metadata_notes}</span></div>
                    )}
                  </div>
                </div>
              )}

              <button
                onClick={() => { setPreview(null); setResult(null); }}
                className="w-full rounded-xl border border-border py-2.5 text-sm font-medium text-foreground hover:bg-secondary transition-colors"
              >
                Verify Another Image
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ImageVerify;
