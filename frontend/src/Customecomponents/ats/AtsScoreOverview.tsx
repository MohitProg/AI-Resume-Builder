import { Info, ShieldCheck } from "lucide-react";
import type { AtsCategory, AtsReport } from "@/types/ats";

const scoreTextColor = (score: number) => {
  if (score >= 85) return "text-emerald-600 dark:text-emerald-400";
  if (score >= 70) return "text-accent-text dark:text-accent-text";
  if (score >= 50) return "text-warning dark:text-warning";
  return "text-red-600 dark:text-red-400";
};

const scoreStroke = (score: number) => {
  if (score >= 85) return "var(--success)";
  if (score >= 70) return "var(--accent-text)";
  if (score >= 50) return "var(--warning)";
  return "var(--danger)";
};

const scoreBarBg = (score: number) => {
  if (score >= 85) return "bg-emerald-500";
  if (score >= 70) return "bg-primary";
  if (score >= 50) return "bg-warning";
  return "bg-red-500";
};

const verdictBadge = (tone: string) => {
  if (tone === "strong") return "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400";
  if (tone === "good") return "border-primary/30 bg-primary/12 text-accent-text-soft";
  if (tone === "fair") return "border-warning/30 bg-warning/12 text-warning dark:text-warning";
  return "border-red-500/25 bg-red-500/10 text-red-700 dark:text-red-400";
};

function CategoryRow({ category }: { category: AtsCategory }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-[12px] font-semibold text-ink-2">
          {category.label}
        </span>
        <span className={`text-[13px] font-bold tabular-nums ${scoreTextColor(category.score)}`}>
          {category.score}
          <span className="text-[10px] font-medium text-faint">/100</span>
        </span>
      </div>
      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-inset">
        <div
          className={`h-full rounded-full transition-all duration-700 ${scoreBarBg(category.score)}`}
          style={{ width: `${Math.max(2, category.score)}%` }}
        />
      </div>
      <p className="mt-1 text-[11px] leading-relaxed text-muted-text">
        {category.summary}
      </p>
    </div>
  );
}

export default function AtsScoreOverview({ report }: { report: AtsReport }) {
  const { analysis } = report;
  const score = analysis.overallScore;
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - Math.max(0, Math.min(100, score)) / 100);

  return (
    <section className="surface-card overflow-hidden">
      <div className="grid gap-0 lg:grid-cols-[280px_minmax(0,1fr)]">
        {/* Score gauge */}
        <div className="flex flex-col items-center justify-center gap-3 border-b border-line bg-gradient-to-b from-primary/[0.08] to-transparent px-5 py-6 text-center lg:border-b-0 lg:border-r">
          <div className="relative h-[132px] w-[132px]">
            <svg
              viewBox="0 0 128 128"
              className="h-full w-full -rotate-90"
              role="img"
              aria-label={`Overall ATS score ${score} out of 100`}
            >
              <circle
                cx="64"
                cy="64"
                r={radius}
                fill="none"
                stroke="var(--inset)"
                strokeWidth="10"
              />
              <circle
                cx="64"
                cy="64"
                r={radius}
                fill="none"
                stroke={scoreStroke(score)}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="transition-all duration-700"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={`text-[34px] font-bold leading-none tracking-tight ${scoreTextColor(score)}`}>
                {score}
              </span>
              <span className="mt-1 text-[10px] font-medium text-faint">
                out of 100
              </span>
            </div>
          </div>

          <div>
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold ${verdictBadge(
                analysis.verdictTone,
              )}`}
            >
              {analysis.verdict}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-1.5 text-[10.5px] text-muted-text">
            <span className="rounded-md border border-line bg-surface px-2 py-0.5">
              {report.fileType.toUpperCase()}
            </span>
            <span className="rounded-md border border-line bg-surface px-2 py-0.5">
              {analysis.stats.pageCount} page
              {analysis.stats.pageCount === 1 ? "" : "s"}
              {analysis.stats.pageCountEstimated ? " (est.)" : ""}
            </span>
            <span className="rounded-md border border-line bg-surface px-2 py-0.5">
              {analysis.stats.wordCount} words
            </span>
            <span className="rounded-md border border-line bg-surface px-2 py-0.5">
              {analysis.stats.detectedSkillsCount} skills
            </span>
          </div>
        </div>

        {/* Categories */}
        <div className="px-4 py-5 sm:px-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="eyebrow text-faint">Score breakdown</span>
              <h2 className="mt-0.5 text-[15px] font-bold tracking-tight text-ink">
                Analysis dashboard
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-field px-2.5 py-1 text-[10.5px] font-medium text-muted-text">
              <ShieldCheck size={12} className="text-accent-text" />
              {analysis.meta.hasJobDescription
                ? "Job description match enabled"
                : "General ATS check"}
            </span>
          </div>

          <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
            {analysis.categories.map((category) => (
              <CategoryRow key={category.key} category={category} />
            ))}
          </div>

          <div className="mt-5 flex items-start gap-2 rounded-xl border border-primary/25 bg-primary/[0.08] px-3 py-2.5">
            <Info size={14} className="mt-0.5 shrink-0 text-accent-text" />
            <p className="text-[11px] leading-relaxed text-ink-3">
              <strong className="font-semibold text-ink-2">
                Estimate disclaimer:
              </strong>{" "}
              {analysis.disclaimer}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
