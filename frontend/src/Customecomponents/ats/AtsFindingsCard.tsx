import {
  AlertTriangle,
  CheckCircle2,
  Lightbulb,
  ListChecks,
  Sparkles,
} from "lucide-react";
import type { AtsFinding, AtsReport } from "@/types/ats";

interface ColumnProps {
  title: string;
  subtitle: string;
  items: AtsFinding[];
  emptyText: string;
  tone: "critical" | "improvement" | "good";
}

const toneStyles = {
  critical: {
    wrap: "border-red-500/20 bg-red-500/[0.035]",
    head: "text-red-700 dark:text-red-400",
    badge: "border-red-500/25 bg-red-500/10 text-red-700 dark:text-red-400",
    icon: AlertTriangle,
  },
  improvement: {
    wrap: "border-blue-400/25 bg-blue-500/[0.06]",
    head: "text-accent-text-soft",
    badge: "border-blue-400/30 bg-blue-500/12 text-accent-text-soft",
    icon: Lightbulb,
  },
  good: {
    wrap: "border-emerald-500/20 bg-emerald-500/[0.035]",
    head: "text-emerald-700 dark:text-emerald-400",
    badge:
      "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
    icon: CheckCircle2,
  },
} as const;

function FindingsColumn({
  title,
  subtitle,
  items,
  emptyText,
  tone,
}: ColumnProps) {
  const styles = toneStyles[tone];
  const Icon = styles.icon;

  return (
    <div className={`flex min-w-0 flex-col rounded-2xl border ${styles.wrap}`}>
      <div className="flex items-start justify-between gap-2 border-b border-line/70 px-3.5 py-3">
        <div className="min-w-0">
          <h3
            className={`flex items-center gap-1.5 text-[12.5px] font-bold ${styles.head}`}
          >
            <Icon size={14} />
            {title}
          </h3>
          <p className="mt-0.5 text-[10.5px] leading-relaxed text-muted-text">
            {subtitle}
          </p>
        </div>
        <span
          className={`shrink-0 rounded-full border px-2 py-0.5 text-[10.5px] font-bold tabular-nums ${styles.badge}`}
        >
          {items.length}
        </span>
      </div>

      <div className="flex-1 space-y-2 p-2.5">
        {items.length === 0 ? (
          <p className="rounded-xl border border-dashed border-line bg-surface/60 px-3 py-4 text-center text-[11.5px] leading-relaxed text-muted-text">
            {emptyText}
          </p>
        ) : (
          items.map((item, index) => (
            <article
              key={`${item.title}-${index}`}
              className="rounded-xl border border-line bg-surface/85 p-3"
            >
              <div className="flex items-start justify-between gap-2">
                <h4 className="text-[12px] font-semibold leading-snug text-ink">
                  {item.title}
                </h4>
                <span className="shrink-0 rounded-full border border-line bg-field px-2 py-0.5 text-[9.5px] font-medium text-faint">
                  {item.category}
                </span>
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-muted-text">
                {item.detail}
              </p>
              {item.recommendation && (
                <p className="mt-1.5 rounded-lg bg-tint/[0.035] px-2.5 py-1.5 text-[11px] leading-relaxed text-ink-3">
                  <strong className="font-semibold text-ink-2">
                    What to do:
                  </strong>{" "}
                  {item.recommendation}
                </p>
              )}
            </article>
          ))
        )}
      </div>
    </div>
  );
}

export default function AtsFindingsCard({ report }: { report: AtsReport }) {
  const { issues } = report.analysis;

  return (
    <section className="surface-card overflow-hidden">
      <div className="flex items-start gap-2.5 border-b border-line px-4 py-4 sm:px-5">
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-blue-400/30 bg-blue-500/12 text-accent-text">
          <ListChecks size={16} />
        </div>
        <div className="min-w-0">
          <span className="eyebrow text-faint">Action plan</span>
          <h2 className="mt-0.5 flex items-center gap-2 text-[15px] font-bold tracking-tight text-ink">
            <Sparkles size={15} className="text-accent-text" />
            Issues &amp; recommendations
          </h2>
          <p className="mt-0.5 text-[11.5px] leading-relaxed text-muted-text">
            Suggestions are based only on what was extracted from your resume.
            Never add skills or experience you do not actually have.
          </p>
        </div>
      </div>

      <div className="grid gap-3 p-3 sm:p-4 xl:grid-cols-3">
        <FindingsColumn
          title="Critical issues"
          subtitle="Fix these first — they can block ATS parsing or screening."
          items={issues.critical}
          emptyText="No critical issues detected. Your resume passed the essential ATS checks."
          tone="critical"
        />
        <FindingsColumn
          title="Recommended improvements"
          subtitle="Opportunities to strengthen clarity and role alignment."
          items={issues.improvements}
          emptyText="No additional improvements were flagged."
          tone="improvement"
        />
        <FindingsColumn
          title="Good practices"
          subtitle="Things your resume is already doing well."
          items={issues.goodPractices}
          emptyText="No standout positives were detected yet."
          tone="good"
        />
      </div>
    </section>
  );
}
