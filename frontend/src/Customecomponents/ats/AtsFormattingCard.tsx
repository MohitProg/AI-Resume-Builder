import {
  CheckCircle2,
  CircleAlert,
  Info,
  LayoutTemplate,
  XCircle,
} from "lucide-react";
import type { AtsCheckStatus, AtsReport } from "@/types/ats";

const statusConfig: Record<
  AtsCheckStatus,
  {
    label: string;
    icon: typeof CheckCircle2;
    iconClass: string;
    badgeClass: string;
  }
> = {
  pass: {
    label: "Pass",
    icon: CheckCircle2,
    iconClass: "text-emerald-600 dark:text-emerald-400",
    badgeClass:
      "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  },
  warning: {
    label: "Warning",
    icon: CircleAlert,
    iconClass: "text-warning dark:text-warning",
    badgeClass:
      "border-warning/30 bg-warning/12 text-warning dark:text-warning",
  },
  fail: {
    label: "Fail",
    icon: XCircle,
    iconClass: "text-red-600 dark:text-red-400",
    badgeClass:
      "border-red-500/25 bg-red-500/10 text-red-700 dark:text-red-400",
  },
  info: {
    label: "Info",
    icon: Info,
    iconClass: "text-accent-text dark:text-accent-text",
    badgeClass:
      "border-primary/30 bg-primary/12 text-accent-text-soft",
  },
};

export default function AtsFormattingCard({ report }: { report: AtsReport }) {
  const { formatting } = report.analysis;
  const passed = formatting.checks.filter((c) => c.status === "pass").length;

  return (
    <section className="surface-card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-4 sm:px-5">
        <div>
          <span className="eyebrow text-faint">Parser compatibility</span>
          <h2 className="mt-0.5 flex items-center gap-2 text-[15px] font-bold tracking-tight text-ink">
            <LayoutTemplate size={16} className="text-accent-text" />
            Formatting &amp; ATS checks
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full border border-line bg-field px-2.5 py-1 text-[11px] font-semibold text-ink-2">
            {passed}/{formatting.checks.length} checks passed
          </span>
          <span className="rounded-full border border-primary/30 bg-primary/12 px-2.5 py-1 text-[11px] font-semibold text-accent-text-soft">
            {formatting.score}/100
          </span>
        </div>
      </div>

      <div className="divide-y divide-line">
        {formatting.checks.map((check) => {
          const config = statusConfig[check.status] || statusConfig.info;
          const Icon = config.icon;
          return (
            <div key={check.id} className="px-4 py-3 sm:px-5">
              <div className="flex items-start gap-3">
                <Icon
                  size={17}
                  className={`mt-0.5 shrink-0 ${config.iconClass}`}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <h3 className="text-[12.5px] font-semibold text-ink-2">
                      {check.label}
                    </h3>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.06em] ${config.badgeClass}`}
                    >
                      {config.label}
                    </span>
                  </div>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-muted-text">
                    {check.detail}
                  </p>
                  {check.recommendation && (
                    <p className="mt-1.5 rounded-lg border border-line bg-field/70 px-2.5 py-1.5 text-[11px] leading-relaxed text-ink-3">
                      <strong className="font-semibold text-ink-2">
                        What to do:
                      </strong>{" "}
                      {check.recommendation}
                    </p>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="border-t border-line bg-field/50 px-4 py-3 text-[11px] leading-relaxed text-muted-text sm:px-5">
        Formatting checks are inferred from the extracted file structure and
        text. Font, table, column, header/footer, and graphic detection are
        best-effort estimates and may not exactly match every ATS platform.
      </div>
    </section>
  );
}
