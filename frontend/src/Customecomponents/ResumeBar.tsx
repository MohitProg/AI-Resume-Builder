import { DeleteResume } from "@/api/resume";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { ResumeHistory } from "@/types/interface";
import { Link } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import moment from "moment";
import {
  FileText,
  MoreVertical,
  Pencil,
  Download,
  Trash2,
  ExternalLink,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { handleDownloadpdf } from "@/types/helper";
import CustomSpinner from "./CustomSpinner";
import toast from "react-hot-toast";

type ResumeStatus = "COMPLETED" | "DRAFT" | "INCOMPLETE";

const statusConfig: Record<ResumeStatus, { label: string; className: string }> = {
  COMPLETED: {
    label: "Ready / PDF",
    className: "bg-emerald-500/10 text-emerald-400 border-emerald-500/25",
  },
  DRAFT: {
    label: "Draft",
    className: "bg-amber-500/10 text-amber-400 border-amber-500/25",
  },
  INCOMPLETE: {
    label: "In Progress",
    className: "bg-stone-500/10 text-stone-400 border-stone-500/20",
  },
};

export function ResumeBar({ resume }: { resume: ResumeHistory }) {
  const queryClient = useQueryClient();
  const { mutate, isPending } = useMutation({
    mutationFn: DeleteResume,
    onSuccess: () => {
      toast.success("Resume deleted");
      queryClient.invalidateQueries({
        queryKey: ["resumeHistory"],
      });
    },
    onError: () => {
      toast.error("Failed to delete resume");
    },
  });

  const status = statusConfig[resume.status] || statusConfig.DRAFT;

  let email = "N/A";
  let name = "Resume";
  let aiModelName = "";
  try {
    const parsed = typeof resume.content === "string" ? JSON.parse(resume.content) : resume.content;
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
  } catch (err) {
    // fallback
  }

  return (
    <div className="group grid w-full max-w-full grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[minmax(0,1fr)_auto_auto] gap-x-2 sm:gap-x-4 gap-y-2 items-center bg-[#1c1813] border border-[#2e261f] rounded-xl sm:rounded-2xl px-3 py-3 sm:px-4 sm:py-3.5 hover:border-amber-500/30 hover:bg-[#221c16] transition-all duration-150">
      {/* Left — File Icon & Meta */}
      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 col-span-1">
        <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center flex-shrink-0 text-amber-400">
          <FileText size={16} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-x-2 gap-y-1 flex-wrap min-w-0">
            <Link
              to={`/resumes/${resume.id}`}
              className="min-w-0 max-w-full text-stone-100 text-[13px] sm:text-sm font-semibold truncate leading-snug hover:text-amber-300 transition-colors"
            >
              {resume.title || "Untitled Resume"}
            </Link>
            {aiModelName && (
              <span className="inline-flex items-center gap-1 whitespace-nowrap text-[9px] font-mono text-amber-400/90 bg-amber-500/10 border border-amber-500/20 px-1.5 py-0.2 rounded-md">
                ✦ {aiModelName}
              </span>
            )}
          </div>
          <div className="text-stone-400 text-[11px] sm:text-xs mt-0.5 flex flex-col sm:flex-row sm:items-center sm:gap-1 min-w-0">
            <span className="truncate min-w-0">{email}</span>
            <span className="hidden sm:inline flex-shrink-0">·</span>
            <span className="truncate flex-shrink-0 sm:whitespace-nowrap">
              Updated {moment(resume.updatedAt).fromNow()}
            </span>
          </div>
        </div>
      </div>

      {/* Status badge */}
      <Badge
        variant="outline"
        className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-lg border w-auto sm:w-24 justify-center whitespace-nowrap order-3 sm:order-none col-span-2 sm:col-span-1 justify-self-start sm:justify-self-auto ${status.className}`}
      >
        {status.label}
      </Badge>

      {/* Actions */}
      <div className="flex items-center gap-1 sm:gap-1.5 flex-shrink-0 col-start-2 sm:col-start-auto row-start-1 sm:row-start-auto justify-self-end">
        <Link
          to={`/resumes/${resume.id}`}
          aria-label="Edit resume"
          className="h-9 w-9 sm:h-8 sm:w-auto sm:px-2.5 rounded-lg sm:rounded-xl flex items-center justify-center gap-1.5 text-xs text-stone-300 bg-[#251e18] border border-[#382b20] hover:text-amber-300 hover:border-amber-500/40 hover:bg-[#2c221a] transition-all"
        >
          <Pencil size={12} />
          <span className="hidden sm:inline">Edit</span>
        </Link>

        {resume.resumePdf && (
          <button
            type="button"
            onClick={() => handleDownloadpdf(resume.resumePdf, name)}
            title="Download PDF"
            aria-label="Download PDF"
            className="w-9 h-9 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl flex items-center justify-center text-stone-300 bg-[#251e18] border border-[#382b20] hover:text-amber-300 hover:border-amber-500/40 hover:bg-[#2c221a] transition-all"
          >
            <Download size={13} />
          </button>
        )}

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label="More actions"
              className="w-9 h-9 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl flex items-center justify-center text-stone-400 hover:text-stone-200 hover:bg-[#28211a] border border-transparent transition-all"
            >
              <MoreVertical size={14} />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            collisionPadding={12}
            className="bg-[#201a14] border border-[#3e3227] text-stone-200 rounded-xl shadow-2xl min-w-[160px] max-w-[calc(100vw-24px)] p-1.5 z-50"
          >
            <DropdownMenuItem asChild>
              <Link
                to={`/resumes/${resume.id}`}
                className="rounded-lg text-xs text-stone-300 hover:text-stone-100 hover:bg-[#2a221b] cursor-pointer gap-2 px-3 py-2.5 sm:py-2 flex items-center"
              >
                <Pencil size={13} /> Edit Details
              </Link>
            </DropdownMenuItem>

            {resume.resumePdf && (
              <DropdownMenuItem
                onClick={() => handleDownloadpdf(resume.resumePdf, name)}
                className="rounded-lg text-xs text-stone-300 hover:text-stone-100 hover:bg-[#2a221b] cursor-pointer gap-2 px-3 py-2.5 sm:py-2 flex items-center"
              >
                <Download size={13} /> Download PDF
              </DropdownMenuItem>
            )}

            <DropdownMenuSeparator className="bg-[#2e261f] my-1" />

            {isPending ? (
              <div className="flex justify-center py-2">
                <CustomSpinner size="16" />
              </div>
            ) : (
              <DropdownMenuItem
                onClick={() => mutate(resume.id)}
                className="rounded-lg text-xs text-red-400 hover:text-red-300 hover:bg-red-500/10 cursor-pointer gap-2 px-3 py-2.5 sm:py-2 flex items-center"
              >
                <Trash2 size={13} /> Delete Resume
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}