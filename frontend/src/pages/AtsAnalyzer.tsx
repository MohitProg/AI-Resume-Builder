import { useEffect, useRef, useState } from "react";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  CalendarClock,
  Download,
  FileSearch,
  FileText,
  RefreshCw,
  ScanSearch,
  ShieldCheck,
  Sparkles,
  Target,
} from "lucide-react";
import { toast } from "react-hot-toast";
import {
  AnalyzeAtsResume,
  DeleteAtsReport,
  GetAtsReport,
  GetAtsReports,
  ReanalyzeAtsReport,
  getAtsApiError,
  getAtsFieldErrors,
} from "@/api/ats";
import type { AtsJobFields } from "@/lib/atsValidation";
import { downloadAtsReport } from "@/lib/atsReport";
import AtsUploadPanel from "@/Customecomponents/ats/AtsUploadPanel";
import AtsHistoryPanel from "@/Customecomponents/ats/AtsHistoryPanel";
import AtsComparePanel from "@/Customecomponents/ats/AtsComparePanel";
import AtsReanalyzeForm from "@/Customecomponents/ats/AtsReanalyzeForm";
import AtsScoreOverview from "@/Customecomponents/ats/AtsScoreOverview";
import AtsKeywordsCard from "@/Customecomponents/ats/AtsKeywordsCard";
import AtsSectionsCard from "@/Customecomponents/ats/AtsSectionsCard";
import AtsFormattingCard from "@/Customecomponents/ats/AtsFormattingCard";
import AtsFindingsCard from "@/Customecomponents/ats/AtsFindingsCard";
import CustomSpinner from "@/Customecomponents/CustomSpinner";
import type { AtsReport } from "@/types/ats";

const formatDateTime = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default function AtsAnalyzer() {
  const queryClient = useQueryClient();
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);
  const [analyzeFieldErrors, setAnalyzeFieldErrors] = useState<
    Record<string, string>
  >({});
  const [isReanalyzeOpen, setIsReanalyzeOpen] = useState(false);
  const [reanalyzeError, setReanalyzeError] = useState<string | null>(null);
  const reportRef = useRef<HTMLDivElement | null>(null);

  const reportsQuery = useQuery({
    queryKey: ["atsReports"],
    queryFn: ({ signal }) => GetAtsReports(signal),
  });

  const reports = reportsQuery.data?.data || [];

  // Automatically open the most recent saved report on first load.
  useEffect(() => {
    if (!selectedReportId && reports.length > 0) {
      setSelectedReportId(reports[0].id);
    }
  }, [reports, selectedReportId]);

  const reportQuery = useQuery({
    queryKey: ["atsReport", selectedReportId],
    queryFn: () => GetAtsReport(selectedReportId as string),
    enabled: Boolean(selectedReportId),
    staleTime: 30_000,
    retry: 1,
  });

  const activeReport: AtsReport | undefined =
    selectedReportId && reportQuery.data?.data?.id === selectedReportId
      ? reportQuery.data.data
      : undefined;

  const analyzeMutation = useMutation({
    mutationFn: AnalyzeAtsResume,
    onMutate: () => {
      setAnalyzeError(null);
      setAnalyzeFieldErrors({});
      setIsReanalyzeOpen(false);
    },
    onSuccess: (payload) => {
      const report = payload.data;
      queryClient.setQueryData(["atsReport", report.id], payload);
      setSelectedReportId(report.id);
      setIsReanalyzeOpen(false);
      queryClient.invalidateQueries({ queryKey: ["atsReports"] });
      toast.success("Resume analyzed and saved to your reports");
      window.setTimeout(() => {
        if (window.innerWidth < 1024) {
          reportRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 80);
    },
    onError: (error) => {
      setAnalyzeError(
        getAtsApiError(
          error,
          "Unable to analyze the resume right now. Please try again.",
        ),
      );
      setAnalyzeFieldErrors(getAtsFieldErrors(error));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: DeleteAtsReport,
    onSuccess: (_data, deletedId) => {
      queryClient.removeQueries({ queryKey: ["atsReport", deletedId] });
      if (selectedReportId === deletedId) {
        setSelectedReportId(null);
        setIsReanalyzeOpen(false);
      }
      queryClient.invalidateQueries({ queryKey: ["atsReports"] });
      toast.success("Report deleted");
    },
    onError: (error) => {
      toast.error(
        getAtsApiError(error, "Unable to delete the report right now."),
      );
    },
  });

  const reanalyzeMutation = useMutation({
    mutationFn: ({
      reportId,
      values,
    }: {
      reportId: string;
      values: AtsJobFields;
    }) =>
      ReanalyzeAtsReport(reportId, {
        jobDescription: values.jobDescription,
        jobTitle: values.jobTitle,
      }),
    onMutate: () => {
      setReanalyzeError(null);
    },
    onSuccess: (payload) => {
      const report = payload.data;
      queryClient.setQueryData(["atsReport", report.id], payload);
      setSelectedReportId(report.id);
      setIsReanalyzeOpen(false);
      queryClient.invalidateQueries({ queryKey: ["atsReports"] });
      toast.success("New analysis saved — previous report kept for comparison");
    },
    onError: (error) => {
      const message = getAtsApiError(
        error,
        "Unable to re-analyze this report right now. Please try again.",
      );
      setReanalyzeError(message);
      toast.error(message);
    },
  });

  const handleSelectReport = (id: string) => {
    setSelectedReportId(id);
    setIsReanalyzeOpen(false);
    setReanalyzeError(null);
    window.setTimeout(() => {
      if (window.innerWidth < 1024) {
        reportRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 60);
  };

  const handleDownload = (report: AtsReport) => {
    try {
      downloadAtsReport(report);
      toast.success("Report downloaded");
    } catch {
      toast.error("Unable to download the report right now.");
    }
  };

  const isReportLoading =
    Boolean(selectedReportId) && reportQuery.isPending && !activeReport;
  const reportLoadError =
    Boolean(selectedReportId) && reportQuery.isError && !activeReport;

  return (
    <div className="min-h-full w-full max-w-full overflow-x-hidden bg-canvas px-3 py-5 text-ink sm:px-6 sm:py-7 lg:px-8">
      <div className="mx-auto w-full max-w-6xl min-w-0 space-y-5">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-line pb-5 lg:flex-row lg:items-end">
          <div className="min-w-0">
            <Link
              to="/dashboard"
              className="mb-2 inline-flex items-center gap-1.5 text-[12px] text-muted-text transition-colors hover:text-accent-text"
            >
              <ArrowLeft size={13} /> Back to Dashboard
            </Link>
            <span className="eyebrow block text-accent-text">
              ATS Tools
            </span>
            <h1 className="mt-1 flex items-center gap-2 text-xl font-bold tracking-tight text-ink sm:text-2xl">
              <ScanSearch size={23} className="shrink-0 text-accent-text" />
              ATS Resume Analyzer
            </h1>
            <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-muted-text">
              Upload a PDF or DOCX resume to check ATS formatting, sections,
              keywords, and role alignment. All scores come directly from your
              resume content — never random or hardcoded.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-muted-text">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1.5">
              <FileText size={12} className="text-accent-text" />
              PDF &amp; DOCX
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1.5">
              <Target size={12} className="text-accent-text" />
              Optional JD match
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1.5">
              <ShieldCheck size={12} className="text-accent-text" />
              Private to your account
            </span>
          </div>
        </div>

        <div className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)] lg:items-start">
          {/* Left column */}
          <div className="min-w-0 space-y-4">
            <AtsUploadPanel
              onAnalyze={(input) => analyzeMutation.mutate(input)}
              isPending={analyzeMutation.isPending}
              serverError={analyzeError}
              serverFieldErrors={analyzeFieldErrors}
            />

            <AtsHistoryPanel
              reports={reports}
              selectedId={selectedReportId}
              isLoading={reportsQuery.isPending}
              isError={reportsQuery.isError}
              onRetry={() => reportsQuery.refetch()}
              onSelect={handleSelectReport}
              onDelete={(id) => deleteMutation.mutate(id)}
              deletingId={deleteMutation.isPending ? deleteMutation.variables || null : null}
            />

            <AtsComparePanel reports={reports} selectedId={selectedReportId} />
          </div>

          {/* Right column — report */}
          <div ref={reportRef} className="min-w-0 space-y-4 scroll-mt-16">
            {isReportLoading && (
              <div className="surface-card flex flex-col items-center justify-center gap-3 py-20">
                <CustomSpinner size="26" />
                <p className="text-[12.5px] text-muted-text">
                  Loading your saved analysis...
                </p>
              </div>
            )}

            {reportLoadError && (
              <div className="surface-card flex flex-col items-center justify-center gap-3 px-4 py-14 text-center">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-red-500/25 bg-red-500/10 text-danger-soft">
                  <AlertTriangle size={19} />
                </div>
                <div>
                  <p className="text-[13px] font-semibold text-ink">
                    Could not load this report
                  </p>
                  <p className="mt-1 max-w-sm text-[11.5px] leading-relaxed text-muted-text">
                    {getAtsApiError(
                      reportQuery.error,
                      "The report may have been deleted or the server is unavailable.",
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => reportQuery.refetch()}
                    className="secondary-btn px-3.5 py-2 text-[12px]"
                  >
                    Try again
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedReportId(null);
                      reportsQuery.refetch();
                    }}
                    className="secondary-btn px-3.5 py-2 text-[12px]"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}

            {!selectedReportId && !isReportLoading && !reportLoadError && (
              <section className="surface-card relative overflow-hidden px-5 py-8 sm:px-8 sm:py-10">
                <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-blue-500/12 blur-3xl" />
                <div className="relative mx-auto max-w-lg text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-blue-400/30 bg-blue-500/12 text-accent-text shadow-sm">
                    <FileSearch size={25} />
                  </div>
                  <h2 className="mt-4 text-lg font-bold tracking-tight text-ink">
                    See how an ATS reads your resume
                  </h2>
                  <p className="mx-auto mt-2 max-w-md text-[12.5px] leading-relaxed text-muted-text">
                    Upload your resume on the left to get an evidence-based
                    breakdown. Add a job description to compare your resume
                    against a specific role.
                  </p>

                  <div className="mt-6 grid gap-2 text-left sm:grid-cols-2">
                    {[
                      {
                        icon: Sparkles,
                        title: "Overall score & 6 categories",
                        text: "Formatting, keywords, skills, experience, sections, and contact info.",
                      },
                      {
                        icon: Target,
                        title: "Keyword & skills match",
                        text: "Matched and missing terms against the job description, without inventing skills.",
                      },
                      {
                        icon: ShieldCheck,
                        title: "ATS formatting checks",
                        text: "Fonts, tables/columns, headers, graphics, dates, headings, and readability.",
                      },
                      {
                        icon: CalendarClock,
                        title: "Saved history & comparison",
                        text: "Re-open past reports, re-analyze with new JDs, and compare the same resume.",
                      },
                    ].map((item) => (
                      <div
                        key={item.title}
                        className="rounded-xl border border-line bg-field/60 p-3"
                      >
                        <div className="flex items-center gap-1.5 text-[12px] font-semibold text-ink-2">
                          <item.icon size={13} className="shrink-0 text-accent-text" />
                          {item.title}
                        </div>
                        <p className="mt-1 text-[11px] leading-relaxed text-muted-text">
                          {item.text}
                        </p>
                      </div>
                    ))}
                  </div>

                  <p className="mt-5 rounded-xl border border-blue-400/25 bg-blue-500/[0.07] px-3 py-2.5 text-[11px] leading-relaxed text-ink-3">
                    <strong className="font-semibold text-ink-2">Note:</strong>{" "}
                    ATS scores are estimates based on extracted text and
                    structure. They do not guarantee acceptance by any ATS or
                    employer.
                  </p>
                </div>
              </section>
            )}

            {activeReport && (
              <>
                {/* Report header / actions */}
                <section className="surface-card overflow-hidden">
                  <div className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                    <div className="flex min-w-0 items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-400/30 bg-blue-500/12 text-[10px] font-bold uppercase text-accent-text">
                        {activeReport.fileType}
                      </div>
                      <div className="min-w-0">
                        <h2 className="truncate text-[14.5px] font-bold tracking-tight text-ink">
                          {activeReport.fileName}
                        </h2>
                        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-muted-text">
                          <span className="inline-flex items-center gap-1">
                            <CalendarClock size={11} />
                            {formatDateTime(activeReport.createdAt)}
                          </span>
                          {activeReport.analysis.meta.jobTitle && (
                            <span className="rounded-full border border-line bg-field px-2 py-0.5 font-medium text-ink-2">
                              Target: {activeReport.analysis.meta.jobTitle}
                            </span>
                          )}
                          <span className="rounded-full border border-line bg-field px-2 py-0.5 font-medium text-ink-2">
                            {activeReport.analysis.meta.hasJobDescription
                              ? "Job description matched"
                              : "General ATS check"}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setIsReanalyzeOpen((open) => !open);
                          setReanalyzeError(null);
                        }}
                        className="secondary-btn h-9 px-3 py-0 text-[12px]"
                      >
                        <RefreshCw size={13} />
                        {isReanalyzeOpen ? "Close re-analyze" : "Re-analyze"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDownload(activeReport)}
                        className="common-btn h-9 px-3.5 py-0 text-[12px]"
                      >
                        <Download size={13} />
                        Download report
                      </button>
                    </div>
                  </div>

                  {isReanalyzeOpen && (
                    <div className="border-t border-line p-3 sm:p-4">
                      <AtsReanalyzeForm
                        key={activeReport.id}
                        initialValues={{
                          jobTitle: activeReport.jobTitle || "",
                          jobDescription: activeReport.jobDescription || "",
                        }}
                        isPending={reanalyzeMutation.isPending}
                        serverError={reanalyzeError}
                        onCancel={() => {
                          setIsReanalyzeOpen(false);
                          setReanalyzeError(null);
                        }}
                        onSubmit={(values) =>
                          reanalyzeMutation.mutate({
                            reportId: activeReport.id,
                            values,
                          })
                        }
                      />
                    </div>
                  )}
                </section>

                <AtsScoreOverview report={activeReport} />
                <AtsKeywordsCard report={activeReport} />
                <AtsSectionsCard report={activeReport} />
                <AtsFormattingCard report={activeReport} />
                <AtsFindingsCard report={activeReport} />

                <p className="px-1 pb-2 text-center text-[10.5px] leading-relaxed text-faint">
                  Report generated with analysis engine v
                  {activeReport.analysis.meta.engineVersion}. Scores are
                  estimates from the text and structure extracted from your
                  uploaded file and are not a guarantee of ATS or employer
                  acceptance.
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
