import { useEffect, useState } from "react";
import { useI18n } from "@/i18n/I18nProvider";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { LayoutDashboard, Clock, ShieldCheck, FileText, Image, MessageSquare, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Link } from "react-router-dom";

type Verification = { id: string; verdict: string; input_text: string; confidence: number; created_at: string };
type ImageVer = { id: string; verdict: string; confidence: number; analysis: string; created_at: string };
type Conversation = { id: string; title: string; updated_at: string };

const Dashboard = () => {
  const { t } = useI18n();
  const { user } = useAuth();
  const [verifications, setVerifications] = useState<Verification[]>([]);
  const [imageVers, setImageVers] = useState<ImageVer[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      const [v, iv, c] = await Promise.all([
        supabase.from("verifications").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(10),
        supabase.from("image_verifications").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(10),
        supabase.from("conversations").select("*").eq("user_id", user.id).order("updated_at", { ascending: false }).limit(10),
      ]);
      setVerifications((v.data as Verification[]) || []);
      setImageVers((iv.data as ImageVer[]) || []);
      setConversations((c.data as Conversation[]) || []);
      setLoading(false);
    };
    load();
  }, [user]);

  const deleteConversation = async (id: string) => {
    await supabase.from("conversations").delete().eq("id", id);
    setConversations((prev) => prev.filter((c) => c.id !== id));
    toast.success("Conversation deleted");
  };

  const stats = [
    { label: "Text Verifications", value: verifications.length, icon: ShieldCheck },
    { label: "Image Verifications", value: imageVers.length, icon: Image },
    { label: "Conversations", value: conversations.length, icon: MessageSquare },
  ];

  const verdictColor = (v: string) => {
    if (["TRUE", "AUTHENTIC"].includes(v)) return "text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30";
    if (["FALSE", "MANIPULATED"].includes(v)) return "text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30";
    if (["MISLEADING", "MISLEADING_CONTEXT", "PARTIALLY_TRUE"].includes(v)) return "text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/30";
    return "text-muted-foreground bg-muted";
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-foreground">{t("page.dashboard.title")}</h1>
        <p className="mt-2 text-muted-foreground">{t("page.dashboard.welcome")}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <div key={stat.label} className="surface-elevated rounded-2xl border border-border p-6">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-accent">
              <stat.icon className="h-5 w-5 text-accent-foreground" />
            </div>
            <p className="font-display text-2xl font-bold text-foreground">{stat.value}</p>
            <p className="text-sm text-muted-foreground">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Recent Text Verifications */}
      {verifications.length > 0 && (
        <div className="mt-8">
          <h2 className="mb-4 font-display text-xl font-semibold text-foreground flex items-center gap-2">
            <FileText className="h-5 w-5" /> Recent Text Verifications
          </h2>
          <div className="space-y-3">
            {verifications.map((v) => (
              <div key={v.id} className="surface-elevated rounded-xl border border-border p-4 flex items-center gap-4">
                <span className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-bold ${verdictColor(v.verdict)}`}>{v.verdict.replace(/_/g, " ")}</span>
                <p className="flex-1 truncate text-sm text-foreground">{v.input_text}</p>
                <span className="shrink-0 text-xs text-muted-foreground">{new Date(v.created_at).toLocaleDateString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Image Verifications */}
      {imageVers.length > 0 && (
        <div className="mt-8">
          <h2 className="mb-4 font-display text-xl font-semibold text-foreground flex items-center gap-2">
            <Image className="h-5 w-5" /> Recent Image Verifications
          </h2>
          <div className="space-y-3">
            {imageVers.map((v) => (
              <div key={v.id} className="surface-elevated rounded-xl border border-border p-4 flex items-center gap-4">
                <span className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-bold ${verdictColor(v.verdict)}`}>{v.verdict.replace(/_/g, " ")}</span>
                <p className="flex-1 truncate text-sm text-foreground">{v.analysis}</p>
                <span className="shrink-0 text-xs text-muted-foreground">{new Date(v.created_at).toLocaleDateString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Conversations */}
      {conversations.length > 0 && (
        <div className="mt-8">
          <h2 className="mb-4 font-display text-xl font-semibold text-foreground flex items-center gap-2">
            <MessageSquare className="h-5 w-5" /> Recent Conversations
          </h2>
          <div className="space-y-3">
            {conversations.map((c) => (
              <div key={c.id} className="surface-elevated rounded-xl border border-border p-4 flex items-center gap-4">
                <Link to={`/chat?id=${c.id}`} className="flex-1 text-sm font-medium text-foreground hover:text-primary truncate">{c.title}</Link>
                <span className="shrink-0 text-xs text-muted-foreground">{new Date(c.updated_at).toLocaleDateString()}</span>
                <button onClick={() => deleteConversation(c.id)} className="shrink-0 rounded-lg p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {verifications.length === 0 && imageVers.length === 0 && conversations.length === 0 && (
        <div className="mt-8 surface-elevated rounded-2xl border border-border p-8 text-center">
          <LayoutDashboard className="mx-auto mb-3 h-10 w-10 text-muted-foreground/40" />
          <p className="text-muted-foreground">No activity yet. Start by analyzing text, verifying images, or chatting with the AI assistant.</p>
          <div className="mt-4 flex justify-center gap-3">
            <Link to="/analyze" className="rounded-xl gradient-hero px-4 py-2 text-sm font-medium text-primary-foreground">Analyze Text</Link>
            <Link to="/image" className="rounded-xl border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary">Verify Image</Link>
            <Link to="/chat" className="rounded-xl border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary">Chat</Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
