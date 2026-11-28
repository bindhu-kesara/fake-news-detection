import { Link } from "react-router-dom";
import { useI18n } from "@/i18n/I18nProvider";
import { ShieldCheck, MessageSquare, FileText, Image, ArrowRight, Sparkles } from "lucide-react";

const Index = () => {
  const { t } = useI18n();

  const features = [
    { icon: MessageSquare, titleKey: "features.chat.title", descKey: "features.chat.desc", link: "/chat" },
    { icon: FileText, titleKey: "features.text.title", descKey: "features.text.desc", link: "/analyze" },
    { icon: Image, titleKey: "features.image.title", descKey: "features.image.desc", link: "/image" },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden px-4 pt-20 pb-28 sm:px-6">
        <div className="absolute inset-0 -z-10">
          <div className="absolute left-1/2 top-0 -translate-x-1/2 h-[500px] w-[800px] rounded-full bg-primary/5 blur-3xl" />
        </div>
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 text-sm text-muted-foreground animate-fade-up">
            <Sparkles className="h-4 w-4 text-primary" />
            AI-Powered Fact Checking
          </div>
          <h1 className="mb-6 font-display text-5xl font-bold leading-tight tracking-tight text-foreground sm:text-6xl lg:text-7xl animate-fade-up" style={{ animationDelay: "0.1s" }}>
            {t("hero.title").split(" ").map((word, i, arr) =>
              i >= arr.length - 2 ? (
                <span key={i} className="gradient-hero-text">{word}{i < arr.length - 1 ? " " : ""}</span>
              ) : (
                <span key={i}>{word} </span>
              )
            )}
          </h1>
          <p className="mx-auto mb-10 max-w-2xl text-lg text-muted-foreground sm:text-xl animate-fade-up" style={{ animationDelay: "0.2s" }}>
            {t("hero.subtitle")}
          </p>
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center animate-fade-up" style={{ animationDelay: "0.3s" }}>
            <Link
              to="/register"
              className="gradient-hero inline-flex items-center gap-2 rounded-xl px-8 py-3.5 text-base font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:opacity-90 hover:shadow-xl hover:shadow-primary/30"
            >
              {t("hero.cta")}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/analyze"
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-8 py-3.5 text-base font-semibold text-foreground transition-all hover:bg-secondary"
            >
              {t("hero.secondary")}
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="px-4 pb-24 sm:px-6">
        <div className="mx-auto grid max-w-5xl gap-6 sm:grid-cols-3">
          {features.map((feature, i) => (
            <Link
              to={feature.link}
              key={feature.titleKey}
              className="group surface-elevated rounded-2xl border border-border p-8 transition-all hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 animate-fade-up"
              style={{ animationDelay: `${0.4 + i * 0.1}s` }}
            >
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-accent text-accent-foreground transition-colors group-hover:gradient-hero group-hover:text-primary-foreground">
                <feature.icon className="h-6 w-6" />
              </div>
              <h3 className="mb-2 font-display text-lg font-semibold text-foreground">
                {t(feature.titleKey)}
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {t(feature.descKey)}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Index;
