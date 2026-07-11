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
  Eye,
  Trash2,
  Download,
  Plus,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { handleDownloadpdf } from "@/types/helper";
import CustomSpinner from "./CustomSpinner";

type ResumeStatus = "COMPLETED" | "DRAFT" | "INCOMPLETE";

const statusConfig: Record<ResumeStatus, { label: string; className: string }> =
  {
    COMPLETED: {
      label: "Complete",
      className: "bg-emerald-400/10 text-emerald-400 border-emerald-400/20",
    },
    DRAFT: {
      label: "Draft",
      className: "bg-amber-400/10 text-amber-400 border-amber-400/20",
    },
    INCOMPLETE: {
      label: "Incomplete",
      className: "bg-white/[0.06] text-white/35 border-white/10",
    },
  };

export function ResumeBar({ resume }: { resume: ResumeHistory }) {
  const queryClient = useQueryClient();
  const { mutate, isPending } = useMutation({
    mutationFn: DeleteResume,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["resumeHistory"],
      });
    },
  });

  console.log("ResumeBar resume:", resume.resumePdf);

  const status = statusConfig[resume.status];

  const email = JSON.parse(resume.content).personal?.email || "N/A";
  const Name = JSON.parse(resume.content).personal?.fullName || "N/A";

  return (
    <div className="group grid grid-cols-[1fr_auto] sm:grid-cols-[1fr_auto_auto] gap-x-3 sm:gap-x-4 gap-y-2 items-center bg-[#1a1a1e] border border-white/[0.07] rounded-xl px-3 sm:px-4 py-3 sm:py-3.5 hover:border-white/[0.13] hover:bg-[#1e1e23] transition-all duration-150">
      {/* Left — icon + text */}
      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 col-span-1">
        <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-amber-400/10 flex items-center justify-center flex-shrink-0">
          <FileText size={14} className="text-amber-400/70 sm:hidden" />
          <FileText size={15} className="text-amber-400/70 hidden sm:block" />
        </div>
        <div className="min-w-0">
          <p className="text-white text-sm font-medium truncate leading-snug">
            {resume.title}
          </p>
          <p className="text-white/30 text-[11px] sm:text-xs mt-0.5 truncate">
            <span className="hidden sm:inline">{email} · </span>
            {moment(resume.updatedAt).format("LLL")}
          </p>
        </div>
      </div>

      {/* Status badge */}
      <Badge
        variant="outline"
        className={`text-[9px] sm:text-[10px] font-semibold px-2 sm:px-2.5 py-0.5 rounded-lg border w-auto sm:w-24 justify-center order-3 sm:order-none col-span-2 sm:col-span-1 justify-self-start sm:justify-self-auto ${status.className}`}
      >
        {status.label}
      </Badge>

      {/* Actions */}
      <div className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-150 col-start-2 sm:col-start-auto row-start-1 sm:row-start-auto justify-self-end">
        <Link
          to={`/resumes/${resume.id}`}
          className="w-7 h-7 rounded-lg flex items-center justify-center text-white/30 hover:text-white/70 hover:bg-white/[0.06] transition-all"
        >
          <Eye size={13} />
        </Link>
        <DropdownMenu>
          <DropdownMenuTrigger>
            <button className="w-7 h-7 rounded-lg flex items-center justify-center text-white/30 hover:text-white/70 hover:bg-white/[0.06] transition-all">
              <MoreVertical size={13} />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="bg-[#222227] border-white/[0.09] text-white rounded-xl shadow-2xl shadow-black/60 min-w-[150px] p-1"
          >
            <DropdownMenuItem
              onClick={() => handleDownloadpdf(resume.resumePdf, Name)}
              className="rounded-lg text-sm text-white/65 hover:text-white hover:bg-white/[0.06] cursor-pointer gap-2.5 px-3 py-2"
            >
              <Download size={13} /> Download PDF
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-white/[0.07] my-1" />

            {isPending ? (
              <CustomSpinner size="18" />
            ) : (
              <DropdownMenuItem
                onClick={() => mutate(resume.id)}
                className="rounded-lg text-sm text-red-400 hover:text-red-300 hover:bg-red-400/[0.08] cursor-pointer gap-2.5 px-3 py-2"
              >
                <Trash2 size={13} /> Delete
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
