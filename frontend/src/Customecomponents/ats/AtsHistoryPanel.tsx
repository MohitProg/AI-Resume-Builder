import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  FileClock,
  FileText,
  Loader2,
  Trash2,
} from "lucide-react";
import type { AtsReportSummary } from "@/types/ats";
import { formatFileSize } from "@/lib/atsValidation";

interface AtsHistoryPanelProps {
  reports: AtsReportSummary[];
  selectedId: string | null;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  deletingId: string | null;
}

const formatDate = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const scoreClass = (score: number) => {
  if (score >= 85) return "border-success/25 bg-success/10 text-success-text";
  if (score >= 70) return "border-primary/30 bg-primary/10 text-accent-text-soft";
  if (score >= 50) return "border-warning/25 bg-warning/10 text-warning-text";
  return "border-danger/25 bg-danger/10 text-danger-text";
};

export default function AtsHistoryPanel({
  reports,
  selectedId,
  isLoading,
  isError,
  onRetry,
  onSelect,
  onDelete,
  deletingId,
}: AtsHistoryPanelProps) {
  const [confirmReport, setConfirmReport] = useState<AtsReportSummary | null>(
    null,
  );
  const cancelButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (confirmReport) {
      cancelButtonRef.current?.focus();
    }
  }, [confirmReport]);

  return (
    <section className="surface-card overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-4 sm:px-5">
        <div>
          <span className="eyebrow text-faint">Saved reports</span>
          <h2 className="mt-0.5 flex items-center gap-2 text-[15px] font-bold tracking-tight text-ink">
            <FileClock size={16} className="text-accent-text" />
            Previous analyses
          </h2>
        </div>
        <span className="rounded-full border border-line bg-field px-2.5 py-1 text-[11px] font-semibold text-ink-2">
          {reports.length}
        </span>
      </div>

      <div className="max-h-[380px] overflow-y-auto p-2.5">
        {isLoading ? (
          <div className="flex items-center justify-center gap-2 py-8 text-[12px] text-muted-text">
            <Loader2 size={15} className="animate-spin" />
            Loading saved reports...
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center gap-2 rounded-xl border border-danger/20 bg-danger/[0.04] px-3 py-6 text-center">
            <AlertTriangle size={17} className="text-danger-text" />
            <p className="text-[12px] text-muted-text">
              Could not load your saved reports.
            </p>
            <button
              type="button"
              onClick={onRetry}
              className="secondary-btn px-3 py-1.5 text-[11.5px]"
            >
              Try again
            </button>
          </div>
        ) : reports.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-3 py-8 text-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-dashed border-line-2 bg-field text-faint">
              <FileText size={17} />
            </div>
            <p className="text-[12px] font-medium text-ink-2">
              No saved reports yet
            </p>
            <p className="max-w-[220px] text-[11px] leading-relaxed text-muted-text">
              Analyze your first resume and it will be saved here for later
              review, re-analysis, and comparison.
            </p>
          </div>
        ) : (
          <div className="space-y-1.5">
            {reports.map((report) => {
              const isSelected = report.id === selectedId;
              return (
                <div
                  key={report.id}
                  className={`group relative flex items-center gap-2 rounded-xl border p-2 transition-all ${
                    isSelected
                      ? "border-primary/40 bg-primary/10"
                      : "border-transparent hover:border-line hover:bg-tint/[0.035]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelect(report.id)}
                    className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                  >
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border text-[9px] font-bold uppercase ${
                        isSelected
                          ? "border-primary/35 bg-primary/10 text-accent-text"
                          : "border-line bg-field text-faint"
                      }`}
                    >
                      {report.fileType}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12px] font-semibold text-ink">
                        {report.fileName}
                      </p>
                      <p className="mt-0.5 truncate text-[10.5px] text-muted-text">
                        {report.jobTitle
                          ? report.jobTitle
                          : report.hasJobDescription
                            ? "Job description match"
                            : "General ATS check"}
                        {" · "}
                        {formatDate(report.createdAt)}
                      </p>
                      <p className="mt-0.5 truncate text-[10px] text-faint">
                        {formatFileSize(report.fileSize)}
                        {report.stats
                          ? ` · ${report.stats.wordCount} words`
                          : ""}
                      </p>
                    </div>
                  </button>

                  <span
                    className={`flex h-8 w-10 shrink-0 items-center justify-center rounded-lg border text-[12px] font-bold tabular-nums ${scoreClass(
                      report.overallScore,
                    )}`}
                    title={`Overall score ${report.overallScore}/100`}
                  >
                    {report.overallScore}
                  </span>

                  <button
                    type="button"
                    aria-label={`Delete report for ${report.fileName}`}
                    title="Delete report"
                    disabled={deletingId === report.id}
                    onClick={(event) => {
                      event.stopPropagation();
                      setConfirmReport(report);
                    }}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-faint transition-colors hover:bg-danger/10 hover:text-danger-text disabled:opacity-50"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Delete confirmation dialog */}
      {confirmReport && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-overlay px-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ats-delete-title"
          onClick={() => {
            if (deletingId !== confirmReport.id) setConfirmReport(null);
          }}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-line bg-elevated p-5 shadow-md"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-danger/25 bg-danger/10 text-danger-text">
                <AlertTriangle size={18} />
              </div>
              <div className="min-w-0">
                <h3
                  id="ats-delete-title"
                  className="text-[15px] font-bold tracking-tight text-ink"
                >
                  Delete this saved report?
                </h3>
                <p className="mt-1.5 break-words text-[12px] leading-relaxed text-muted-text">
                  The analysis for{" "}
                  <strong className="font-semibold text-ink-2">
                    {confirmReport.fileName}
                  </strong>{" "}
                  will be permanently removed from your history. Your original
                  resume file is not stored and will not be affected.
                </p>
              </div>
            </div>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                ref={cancelButtonRef}
                type="button"
                disabled={deletingId === confirmReport.id}
                onClick={() => setConfirmReport(null)}
                className="secondary-btn px-3.5 py-2 text-[12px]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deletingId === confirmReport.id}
                onClick={() => {
                  const targetId = confirmReport.id;
                  setConfirmReport(null);
                  onDelete(targetId);
                }}
                className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-danger-solid px-3.5 py-2 text-[12px] font-semibold text-danger-solid-foreground transition-colors hover:bg-danger-solid-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-2 focus-visible:ring-offset-elevated disabled:pointer-events-none disabled:opacity-50"
              >
                {deletingId === confirmReport.id ? (
                  <Loader2 size={13} className="animate-spin" />
                ) : (
                  <Trash2 size={13} />
                )}
                Delete report
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
