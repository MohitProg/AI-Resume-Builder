import { useEffect, useMemo, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  GitCompareArrows,
  Loader2,
  Minus,
} from "lucide-react";
import {
  CompareAtsReports,
  getAtsApiError,
} from "@/api/ats";
import type { AtsComparison, AtsReportSummary } from "@/types/ats";

interface AtsComparePanelProps {
  reports: AtsReportSummary[];
  selectedId: string | null;
}

const deltaText = (value: number, suffix = "") => {
  const sign = value > 0 ? "+" : "";
  return `${sign}${value}${suffix}`;
};

const DeltaBadge = ({ value, suffix = "" }: { value: number; suffix?: string }) => {
  if (value > 0) {
    return (
      <span className="inline-flex items-center gap-0.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[10.5px] font-bold text-emerald-700 dark:text-emerald-400">
        <ArrowUpRight size={11} />
        {deltaText(value, suffix)}
      </span>
    );
  }
  if (value < 0) {
    return (
      <span className="inline-flex items-center gap-0.5 rounded-full border border-red-500/25 bg-red-500/10 px-2 py-0.5 text-[10.5px] font-bold text-red-700 dark:text-red-400">
        <ArrowDownRight size={11} />
        {deltaText(value, suffix)}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-0.5 rounded-full border border-line bg-field px-2 py-0.5 text-[10.5px] font-bold text-muted-text">
      <Minus size={11} />
      0{suffix}
    </span>
  );
};

const reportLabel = (report: AtsReportSummary) => {
  const role = report.jobTitle || (report.hasJobDescription ? "JD" : "No JD");
  const date = new Date(report.createdAt).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
  return `${report.fileName} — ${role} (${report.overallScore}) · ${date}`;
};

export default function AtsComparePanel({
  reports,
  selectedId,
}: AtsComparePanelProps) {
  const [baseId, setBaseId] = useState("");
  const [targetId, setTargetId] = useState("");
  const [comparison, setComparison] = useState<AtsComparison | null>(null);
  const [error, setError] = useState<string | null>(null);

  const defaultBaseId = useMemo(() => {
    if (selectedId && reports.some((report) => report.id === selectedId)) {
      return selectedId;
    }
    return reports[0]?.id || "";
  }, [reports, selectedId]);

  const baseReport = useMemo(
    () => reports.find((report) => report.id === baseId) || null,
    [reports, baseId],
  );

  const targetOptions = useMemo(() => {
    if (!baseReport) return [];
    return reports.filter(
      (report) =>
        report.id !== baseReport.id &&
        report.resumeHash === baseReport.resumeHash,
    );
  }, [reports, baseReport]);

  useEffect(() => {
    // Keep base selection pointing at a valid report.
    if (reports.length === 0) {
      setBaseId("");
      setTargetId("");
      setComparison(null);
      return;
    }
    if (!baseId || !reports.some((report) => report.id === baseId)) {
      setBaseId(defaultBaseId);
    }
  }, [reports, baseId, defaultBaseId]);

  useEffect(() => {
    if (targetOptions.length === 0) {
      if (targetId) setTargetId("");
      return;
    }
    if (!targetOptions.some((report) => report.id === targetId)) {
      setTargetId(targetOptions[0].id);
    }
  }, [targetOptions, targetId]);

  useEffect(() => {
    // Selection changed — hide stale comparison results.
    setComparison(null);
    setError(null);
  }, [baseId, targetId]);

  const compareMutation = useMutation({
    mutationFn: () => CompareAtsReports(baseId, targetId),
    onSuccess: (response) => {
      setError(null);
      setComparison(response.data);
    },
    onError: (err) => {
      setComparison(null);
      setError(
        getAtsApiError(
          err,
          "Unable to compare these reports right now. Please try again.",
        ),
      );
    },
  });

  return (
    <section className="surface-card overflow-hidden">
      <div className="flex items-start justify-between gap-3 border-b border-line px-4 py-4 sm:px-5">
        <div>
          <span className="eyebrow text-faint">Same resume, different roles</span>
          <h2 className="mt-0.5 flex items-center gap-2 text-[15px] font-bold tracking-tight text-ink">
            <GitCompareArrows size={16} className="text-accent-text" />
            Compare job descriptions
          </h2>
        </div>
      </div>

      <div className="space-y-3 p-4 sm:p-5">
        {reports.length < 2 ? (
          <p className="rounded-xl border border-dashed border-line-2 bg-field/60 px-3 py-3 text-[11.5px] leading-relaxed text-muted-text">
            Analyze the same resume with a different job description (or
            re-analyze a saved report) to unlock side-by-side comparison.
          </p>
        ) : (
          <>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <div className="min-w-0">
                <label
                  htmlFor="ats-compare-base"
                  className="mb-1 block text-[11px] font-semibold text-ink-2"
                >
                  Base report
                </label>
                <select
                  id="ats-compare-base"
                  value={baseId}
                  onChange={(event) => setBaseId(event.target.value)}
                  className="field-base h-9 px-2.5 text-[11.5px]"
                >
                  {reports.map((report) => (
                    <option key={report.id} value={report.id}>
                      {reportLabel(report)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="min-w-0">
                <label
                  htmlFor="ats-compare-target"
                  className="mb-1 block text-[11px] font-semibold text-ink-2"
                >
                  Compare against
                </label>
                <select
                  id="ats-compare-target"
                  value={targetId}
                  disabled={targetOptions.length === 0}
                  onChange={(event) => setTargetId(event.target.value)}
                  className="field-base h-9 px-2.5 text-[11.5px] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {targetOptions.length === 0 ? (
                    <option value="">No other report for this resume yet</option>
                  ) : (
                    targetOptions.map((report) => (
                      <option key={report.id} value={report.id}>
                        {reportLabel(report)}
                      </option>
                    ))
                  )}
                </select>
              </div>
            </div>

            {targetOptions.length === 0 && (
              <p className="rounded-lg border border-blue-400/25 bg-blue-500/[0.08] px-2.5 py-2 text-[11px] leading-relaxed text-ink-3">
                Comparison works across analyses of the{" "}
                <strong className="font-semibold text-ink-2">
                  same resume file
                </strong>{" "}
                with different job descriptions. Run another analysis with the
                same file and a different job description.
              </p>
            )}

            {error && (
              <p
                role="alert"
                className="rounded-lg border border-red-500/25 bg-red-500/[0.06] px-2.5 py-2 text-[11.5px] font-medium text-danger-soft"
              >
                {error}
              </p>
            )}

            <button
              type="button"
              disabled={
                !baseId ||
                !targetId ||
                baseId === targetId ||
                compareMutation.isPending
              }
              onClick={() => compareMutation.mutate()}
              className="common-btn h-9 w-full justify-center px-3.5 py-0 text-[12px]"
            >
              {compareMutation.isPending ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  Comparing...
                </>
              ) : (
                <>
                  <GitCompareArrows size={14} />
                  Compare reports
                </>
              )}
            </button>
          </>
        )}

        {comparison && (
          <div className="space-y-3 rounded-xl border border-line bg-field/50 p-3">
            {/* Overall summary */}
            <div className="flex flex-wrap items-center justify-center gap-2 rounded-xl border border-line bg-surface px-3 py-2.5 text-center">
              <div className="min-w-0">
                <p className="truncate text-[10px] font-medium text-faint">
                  Base
                </p>
                <p className="truncate text-[11px] font-semibold text-ink-2">
                  {comparison.base.jobTitle || "No target role"}
                </p>
                <p className="text-[19px] font-bold leading-tight text-ink">
                  {comparison.base.overallScore}
                </p>
              </div>
              <ArrowRight size={15} className="mt-3 shrink-0 text-faint" />
              <div className="min-w-0">
                <p className="truncate text-[10px] font-medium text-faint">
                  Compared
                </p>
                <p className="truncate text-[11px] font-semibold text-ink-2">
                  {comparison.target.jobTitle || "No target role"}
                </p>
                <p className="text-[19px] font-bold leading-tight text-ink">
                  {comparison.target.overallScore}
                </p>
              </div>
              <div className="ml-1 mt-2">
                <DeltaBadge value={comparison.delta.overallScore} />
              </div>
            </div>

            {/* Category deltas */}
            <div className="space-y-1.5">
              {comparison.delta.categories.map((category) => (
                <div
                  key={category.key}
                  className="flex items-center justify-between gap-2 rounded-lg border border-line bg-surface px-2.5 py-1.5"
                >
                  <span className="truncate text-[11.5px] font-medium text-ink-2">
                    {category.label}
                  </span>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <span className="text-[11px] tabular-nums text-muted-text">
                      {category.baseScore} → {category.targetScore}
                    </span>
                    <DeltaBadge value={category.delta} />
                  </div>
                </div>
              ))}
            </div>

            {/* Keyword and skill differences */}
            <div className="grid gap-2 sm:grid-cols-2">
              <div className="rounded-lg border border-line bg-surface p-2.5">
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.07em] text-faint">
                  Newly matched keywords
                </p>
                {comparison.keywordDiff.newlyMatched.length > 0 ? (
                  <p className="mt-1 text-[11px] leading-relaxed text-emerald-700 dark:text-emerald-400">
                    {comparison.keywordDiff.newlyMatched.join(", ")}
                  </p>
                ) : (
                  <p className="mt-1 text-[11px] text-muted-text">None</p>
                )}
                <p className="mt-2.5 text-[10.5px] font-semibold uppercase tracking-[0.07em] text-faint">
                  No longer matched
                </p>
                {comparison.keywordDiff.noLongerMatched.length > 0 ? (
                  <p className="mt-1 text-[11px] leading-relaxed text-red-700 dark:text-red-400">
                    {comparison.keywordDiff.noLongerMatched.join(", ")}
                  </p>
                ) : (
                  <p className="mt-1 text-[11px] text-muted-text">None</p>
                )}
              </div>
              <div className="rounded-lg border border-line bg-surface p-2.5">
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.07em] text-faint">
                  Still missing from compared JD
                </p>
                {comparison.keywordDiff.stillMissing.length > 0 ? (
                  <p className="mt-1 text-[11px] leading-relaxed text-muted-text">
                    {comparison.keywordDiff.stillMissing.join(", ")}
                  </p>
                ) : (
                  <p className="mt-1 text-[11px] text-muted-text">None</p>
                )}
                <p className="mt-2.5 text-[10.5px] font-semibold uppercase tracking-[0.07em] text-faint">
                  Newly matched skills
                </p>
                {comparison.skillDiff.newlyMatched.length > 0 ? (
                  <p className="mt-1 text-[11px] leading-relaxed text-emerald-700 dark:text-emerald-400">
                    {comparison.skillDiff.newlyMatched.join(", ")}
                  </p>
                ) : (
                  <p className="mt-1 text-[11px] text-muted-text">None</p>
                )}
              </div>
            </div>
            <p className="text-[10.5px] leading-relaxed text-faint">
              Deltas show how well the same resume matches each job description.
              Missing keywords are factual gaps only — never add skills you do
              not genuinely have.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
