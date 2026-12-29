import { useEffect, useRef, useState } from "react";
import { DeleteResume } from "@/api/resume";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { ResumeHistory } from "@/types/interface";
import { Link, useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import moment from "moment";
import axios from "axios";
import {
  AlertTriangle,
  FileText,
  MoreVertical,
  Pencil,
  Download,
  Trash2,
} from "lucide-react";
import { handleDownloadpdf } from "@/types/helper";
import CustomSpinner from "./CustomSpinner";
import toast from "react-hot-toast";

type ResumeStatus = "COMPLETED" | "DRAFT" | "INCOMPLETE";

const statusConfig: Record<
  ResumeStatus,
  { label: string; className: string; dot: string }
> = {
  COMPLETED: {
    label: "Ready / PDF",
    className: "bg-success/10 text-success-text border-success/25",
    dot: "bg-success",
  },
  DRAFT: {
    label: "Draft",
    className: "bg-primary/10 text-accent-text-soft border-primary/30",
    dot: "bg-primary",
  },
  INCOMPLETE: {
    label: "In Progress",
    className: "bg-tint/[0.05] text-muted-text border-line-2",
    dot: "bg-faint",
  },
};

export function ResumeBar({ resume }: { resume: ResumeHistory }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const cancelButtonRef = useRef<HTMLButtonElement | null>(null);

  const { mutate, isPending } = useMutation({
    mutationFn: DeleteResume,
    onSuccess: () => {
      setConfirmOpen(false);
      toast.success("Resume deleted");
      queryClient.invalidateQueries({
        queryKey: ["resumeHistory"],
      });
    },
    onError: (error) => {
      let message = "Failed to delete resume. Please try again.";
      if (axios.isAxiosError(error)) {
        message =
          (error.response?.data as { message?: string } | undefined)?.message ||
          message;
      }
      toast.error(message);
    },
  });

  useEffect(() => {
    if (confirmOpen) {
      cancelButtonRef.current?.focus();
    }
  }, [confirmOpen]);

  const status =
    (statusConfig as Record<string, (typeof statusConfig)[ResumeStatus]>)[
      resume.status
    ] || statusConfig.DRAFT;

  let email = "N/A";
  let name = "Resume";
  let aiModelName = "";
  try {
    const parsed =
      typeof resume.content === "string"
        ? JSON.parse(resume.content)
        : resume.content;
    email = parsed?.personal?.email || "N/A";
    name = parsed?.personal?.fullName || resume.title || "Resume";
    aiModelName =
      parsed?.aiModelDetails?.modelName ||
      (parsed?.model
        ? parsed.model.includes("2.5")
          ? "Gemini 2.5 Flash"
          : parsed.model.includes("2.0")
            ? "Gemini 2.0 Flash"
            : parsed.model.includes("pro")
              ? "Gemini 1.5 Pro"
              : "Gemini 1.5 Flash"
        : "");
  } catch {
    // fallback values
  }

  const handleDownload = () => {
    if (!resume.resumePdf) {
      toast.error("No PDF is available for this resume.");
      return;
    }
    void handleDownloadpdf(resume.resumePdf, name);
  };

  return (
    <>
      <div className="group grid w-full max-w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-2.5 rounded-2xl border border-line bg-surface px-3 py-3 transition-all duration-150 hover:border-primary/35 hover:bg-elevated sm:grid-cols-[minmax(0,1fr)_110px_auto] sm:gap-x-4 sm:px-4">
        {/* Left — File Icon & Meta */}
        <div className="col-span-1 flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-primary/25 bg-primary/10 text-accent-text">
            <FileText size={16} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
              <Link
                to={`/resumes/${resume.id}`}
                className="max-w-full truncate text-[13px] font-semibold leading-snug text-ink transition-colors hover:text-accent-text"
              >
                {resume.title || "Untitled Resume"}
              </Link>
              {aiModelName && (
                <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-md border border-primary/25 bg-primary/10 px-1.5 py-0.5 font-mono text-[9px] text-accent-text-soft">
                  ✦ {aiModelName}
                </span>
              )}
            </div>
            <div className="mt-0.5 flex min-w-0 flex-col text-[11px] text-faint sm:flex-row sm:items-center sm:gap-1">
              <span className="min-w-0 truncate">{email}</span>
              <span className="hidden shrink-0 sm:inline">·</span>
              <span className="shrink-0 truncate sm:whitespace-nowrap">
                Updated {moment(resume.updatedAt).fromNow()}
              </span>
            </div>
          </div>
        </div>

        {/* Status badge */}
        <span
          className={`order-3 col-span-2 inline-flex w-fit items-center justify-center gap-1.5 justify-self-start whitespace-nowrap rounded-lg border px-2.5 py-1 text-[10px] font-semibold sm:order-none sm:col-span-1 sm:w-[104px] sm:justify-self-auto ${status.className}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${status.dot}`} />
          {status.label}
        </span>

        {/* Actions */}
        <div className="col-start-2 row-start-1 flex shrink-0 items-center justify-self-end gap-1 sm:col-start-auto sm:row-start-auto">
          <Link
            to={`/resumes/${resume.id}`}
            aria-label="Edit resume"
            className="flex h-8 items-center justify-center gap-1.5 rounded-lg border border-line-2 bg-tint/[0.04] px-2.5 text-[11.5px] text-ink-3 transition-all hover:border-primary/45 hover:text-accent-text"
          >
            <Pencil size={12} />
            <span className="hidden sm:inline">Edit</span>
          </Link>

          {resume.resumePdf && (
            <button
              type="button"
              onClick={handleDownload}
              title="Download PDF"
              aria-label="Download PDF"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-line-2 bg-tint/[0.04] text-ink-3 transition-all hover:border-primary/45 hover:text-accent-text"
            >
              <Download size={13} />
            </button>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label="More actions"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-muted-text transition-all hover:bg-tint/[0.055] hover:text-ink"
            >
              <MoreVertical size={14} />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="z-50 min-w-[170px] max-w-[calc(100vw-24px)] rounded-xl border border-line-2 bg-elevated p-1.5 text-ink-2 shadow-md"
            >
              <DropdownMenuItem
                onClick={() => navigate(`/resumes/${resume.id}`)}
                className="flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-[12px] text-ink-3 hover:bg-tint/[0.055] hover:text-ink"
              >
                <Pencil size={13} /> Edit Details
              </DropdownMenuItem>

              {resume.resumePdf && (
                <DropdownMenuItem
                  onClick={handleDownload}
                  className="flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-[12px] text-ink-3 hover:bg-tint/[0.055] hover:text-ink"
                >
                  <Download size={13} /> Download PDF
                </DropdownMenuItem>
              )}

              <DropdownMenuSeparator className="my-1 bg-tint/[0.065]" />

              {isPending ? (
                <div className="flex justify-center py-2">
                  <CustomSpinner size="16" />
                </div>
              ) : (
                <DropdownMenuItem
                  onClick={() => setConfirmOpen(true)}
                  className="flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-[12px] text-danger-text hover:bg-danger/10 hover:text-danger-text"
                >
                  <Trash2 size={13} /> Delete Resume
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {confirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-overlay px-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby={`delete-resume-title-${resume.id}`}
          onClick={() => {
            if (!isPending) setConfirmOpen(false);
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
                  id={`delete-resume-title-${resume.id}`}
                  className="text-[15px] font-bold tracking-tight text-ink"
                >
                  Delete this resume?
                </h3>
                <p className="mt-1.5 break-words text-[12px] leading-relaxed text-muted-text">
                  <strong className="font-semibold text-ink-2">
                    {resume.title || "Untitled Resume"}
                  </strong>{" "}
                  and its hosted PDF will be permanently removed. This action
                  cannot be undone.
                </p>
              </div>
            </div>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                ref={cancelButtonRef}
                type="button"
                disabled={isPending}
                onClick={() => setConfirmOpen(false)}
                className="secondary-btn px-3.5 py-2 text-[12px]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={() => mutate(resume.id)}
                className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-danger-solid px-3.5 py-2 text-[12px] font-semibold text-danger-solid-foreground transition-colors hover:bg-danger-solid-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-2 focus-visible:ring-offset-elevated disabled:pointer-events-none disabled:opacity-50"
              >
                {isPending ? (
                  <Loader2Spinner />
                ) : (
                  <Trash2 size={13} />
                )}
                Delete resume
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function Loader2Spinner() {
  return <span className="inline-block h-3 w-3 animate-spin rounded-full border-2 border-on-accent/40 border-t-on-accent" />;
}
