import { useState, useMemo } from "react";
import { Plus, Upload, LayoutTemplate, Search, FileText, Sparkles, FolderOpen } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { GetResumeHistory } from "@/api/resume";
import { useQuery } from "@tanstack/react-query";
import type { ResumeHistory } from "@/types/interface";
import { ResumeBar } from "@/Customecomponents/ResumeBar";
import CustomSpinner from "@/Customecomponents/CustomSpinner";
import { ResumeImportModal } from "@/Customecomponents/importer/ResumeImportModal";
import type { ExtractedResumeData } from "@/Customecomponents/importer/resumeParser";

export default function ResumeHistoryPage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "COMPLETED" | "DRAFT">("ALL");
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  const { isPending, data, isError } = useQuery({
    queryKey: ["resumeHistory"],
    queryFn: GetResumeHistory,
  });

  const resumes: ResumeHistory[] = data?.data || [];

  const handleImportResume = (extracted: ExtractedResumeData) => {
    sessionStorage.setItem("imported_resume_data", JSON.stringify(extracted));
    navigate("/new-resume");
  };

  const filteredResumes = useMemo(() => {
    return resumes.filter((r) => {
      const matchesSearch =
        r.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.content?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "COMPLETED" && (r.status === "COMPLETED" || !!r.resumePdf)) ||
        (statusFilter === "DRAFT" && r.status !== "COMPLETED");

      return matchesSearch && matchesStatus;
    });
  }, [resumes, searchQuery, statusFilter]);

  const stats = useMemo(() => {
    const total = resumes.length;
    const completed = resumes.filter(
      (r) => r.status === "COMPLETED" || !!r.resumePdf,
    ).length;
    const drafts = total - completed;
    return { total, completed, drafts };
  }, [resumes]);

  const statCards = [
    {
      label: "Total Resumes",
      value: stats.total,
      caption: "In your workspace",
      icon: FileText,
      tone: "text-accent-text bg-primary/10 border-primary/25",
      valueTone: "text-ink",
    },
    {
      label: "Ready / PDF",
      value: stats.completed,
      caption: "PDF generated",
      icon: Sparkles,
      tone: "text-success-text bg-success/10 border-success/20",
      valueTone: "text-success-text",
    },
    {
      label: "Drafts in Progress",
      value: stats.drafts,
      caption: "Waiting to finish",
      icon: FolderOpen,
      tone: "text-warning-text bg-warning/10 border-warning/25",
      valueTone: "text-warning-text",
    },
  ];

  return (
    <div className="w-full min-h-full overflow-x-hidden bg-canvas px-3 py-5 text-ink sm:px-6 sm:py-7 lg:px-8">
      <div className="mx-auto w-full max-w-6xl space-y-5">
        {/* Page Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-line pb-5 lg:flex-row lg:items-end">
          <div className="min-w-0">
            <span className="eyebrow text-accent-text">Workspace</span>
            <h1 className="mt-1.5 text-xl font-bold tracking-tight text-ink sm:text-2xl">
              Resume Dashboard
            </h1>
            <p className="mt-1 text-[13px] leading-relaxed text-muted-text">
              Manage your resumes, download PDFs, or create a tailored version
              with AI.
            </p>
          </div>

          <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
            <button
              type="button"
              onClick={() => setIsImportModalOpen(true)}
              className="secondary-btn h-10 w-full justify-center px-3.5 py-0 text-[12px] sm:w-auto"
            >
              <Upload size={13} /> Import Resume
            </button>

            <Link
              to="/templates"
              className="secondary-btn h-10 w-full justify-center px-3.5 py-0 text-[12px] sm:w-auto"
            >
              <LayoutTemplate size={13} /> Templates
            </Link>

            <Link
              to="/new-resume"
              className="common-btn col-span-2 h-10 w-full justify-center px-4 py-0 text-[12px] sm:col-span-1 sm:w-auto"
            >
              <Plus size={14} /> New Resume
            </Link>
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 sm:gap-3">
          {statCards.map((stat) => (
            <div
              key={stat.label}
              className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-4"
            >
              <div className="min-w-0">
                <p className="truncate text-[11px] font-medium text-faint">
                  {stat.label}
                </p>
                <p
                  className={`mt-1 text-2xl font-bold leading-none tracking-tight ${stat.valueTone}`}
                >
                  {stat.value}
                </p>
                <p className="mt-1.5 text-[10.5px] text-fainter">
                  {stat.caption}
                </p>
              </div>
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${stat.tone}`}
              >
                <stat.icon size={17} />
              </div>
            </div>
          ))}
        </div>

        {/* Filter and Search Bar */}
        <div className="flex flex-col gap-2.5 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-sm md:flex-1">
            <Search
              size={14}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-faint"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search resumes by title or keyword…"
              className="field-base h-10 pl-9 pr-3 text-base sm:text-[13px]"
            />
          </div>

          <div className="grid w-full grid-cols-3 items-center gap-1 rounded-xl border border-line bg-surface p-1 md:flex md:w-auto">
            {(["ALL", "COMPLETED", "DRAFT"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`rounded-lg px-3 py-1.5 text-center text-[12px] font-medium transition-all ${
                  statusFilter === tab
                    ? "bg-primary font-semibold text-on-accent shadow-sm"
                    : "text-muted-text hover:bg-tint/[0.045] hover:text-ink-2"
                }`}
              >
                {tab === "ALL" ? "All" : tab === "COMPLETED" ? "Ready" : "Drafts"}
              </button>
            ))}
          </div>
        </div>

        {/* Resumes List Header */}
        <div className="hidden grid-cols-[minmax(0,1fr)_110px_auto] gap-4 px-4 pb-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-fainter sm:grid">
          <span>Resume Document</span>
          <span className="text-center">Status</span>
          <span className="w-[104px] text-right">Actions</span>
        </div>

        {/* Resumes List Content */}
        <div className="space-y-2">
          {isPending && (
            <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-line bg-surface py-14">
              <CustomSpinner size="24" />
              <p className="text-xs text-muted-text">Loading your resumes…</p>
            </div>
          )}

          {!isPending &&
            filteredResumes.length > 0 &&
            filteredResumes.map((resume) => (
              <ResumeBar key={resume.id} resume={resume} />
            ))}

          {!isPending && filteredResumes.length === 0 && (
            <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-line-2 bg-field px-4 py-12 text-center sm:py-16">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-primary/25 bg-primary/10 text-accent-text">
                <FileText size={21} />
              </div>
              <div className="max-w-md">
                <h3 className="text-sm font-semibold text-ink">
                  {searchQuery
                    ? "No matching resumes found"
                    : "No resumes created yet"}
                </h3>
                <p className="mt-1 text-[12.5px] leading-relaxed text-muted-text">
                  {searchQuery
                    ? "Try adjusting your search query or switching the status filter."
                    : "Start building your professional resume from scratch, choose a template, or import an existing document."}
                </p>
              </div>

              {!searchQuery && (
                <div className="flex w-full max-w-xs flex-col items-stretch gap-2 pt-1 sm:max-w-none sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={() => setIsImportModalOpen(true)}
                    className="secondary-btn h-10 justify-center px-4 py-0 text-[12px]"
                  >
                    <Upload size={13} /> Import File
                  </button>
                  <Link
                    to="/new-resume"
                    className="common-btn h-10 justify-center px-4 py-0 text-[12px]"
                  >
                    <Plus size={13} /> Create from Scratch
                  </Link>
                </div>
              )}
            </div>
          )}

          {isError && (
            <div className="flex flex-col items-center gap-1.5 rounded-2xl border border-danger/20 bg-danger/[0.04] px-4 py-8 text-center">
              <p className="text-xs text-danger-text">
                Failed to load resume history.
              </p>
              <p className="text-[11px] text-faint">
                Please check your network connection or try again.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Global Import Modal */}
      <ResumeImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onImport={handleImportResume}
      />
    </div>
  );
}
