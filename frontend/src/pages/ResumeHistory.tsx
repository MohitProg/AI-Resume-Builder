import React, { useState, useMemo } from "react";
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
    const completed = resumes.filter((r) => r.status === "COMPLETED" || !!r.resumePdf).length;
    const drafts = total - completed;
    return { total, completed, drafts };
  }, [resumes]);

  return (
    <div className="min-h-screen bg-[#14110e] text-[#f9f6f0] p-4 sm:p-6 lg:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#2e261f]">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-6 h-6 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center text-xs font-bold">
                ✦
              </span>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-stone-100">
                Resume Dashboard
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-stone-400">
              Manage your resumes, download PDFs, or create a tailored version with AI.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              type="button"
              onClick={() => setIsImportModalOpen(true)}
              className="secondary-btn text-xs"
            >
              <Upload size={13} /> Import Resume
            </button>

            <Link
              to="/templates"
              className="secondary-btn text-xs"
            >
              <LayoutTemplate size={13} /> Templates
            </Link>

            <Link
              to="/new-resume"
              className="common-btn text-xs"
            >
              <Plus size={14} /> New Resume
            </Link>
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div className="bg-[#1c1813] border border-[#2e261f] rounded-2xl p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-stone-400 font-medium">Total Resumes</p>
              <p className="text-2xl font-bold text-stone-100 mt-1">{stats.total}</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
              <FileText size={18} />
            </div>
          </div>

          <div className="bg-[#1c1813] border border-[#2e261f] rounded-2xl p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-stone-400 font-medium">Ready / Completed</p>
              <p className="text-2xl font-bold text-emerald-400 mt-1">{stats.completed}</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <Sparkles size={18} />
            </div>
          </div>

          <div className="bg-[#1c1813] border border-[#2e261f] rounded-2xl p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-stone-400 font-medium">Drafts in Progress</p>
              <p className="text-2xl font-bold text-amber-400 mt-1">{stats.drafts}</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
              <FolderOpen size={18} />
            </div>
          </div>
        </div>

        {/* Filter and Search Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
          {/* Search Input */}
          <div className="relative flex-1 max-w-sm">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search resumes by title or keyword…"
              className="w-full bg-[#1c1813] border border-[#2e261f] focus:border-amber-500 rounded-xl pl-9 pr-3 py-2 text-xs text-stone-100 placeholder-stone-500 outline-none transition-colors"
            />
          </div>

          {/* Status Tabs */}
          <div className="flex items-center gap-1.5 self-start sm:self-auto">
            {(["ALL", "COMPLETED", "DRAFT"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  statusFilter === tab
                    ? "bg-amber-500 text-stone-950 font-semibold"
                    : "bg-[#1c1813] text-stone-400 hover:text-stone-200 border border-[#2e261f]"
                }`}
              >
                {tab === "ALL" ? "All" : tab === "COMPLETED" ? "Ready" : "Drafts"}
              </button>
            ))}
          </div>
        </div>

        {/* Resumes List Header */}
        <div className="grid grid-cols-[1fr_auto_auto] gap-4 px-4 text-[10px] uppercase tracking-wider text-stone-500 font-semibold">
          <span>Resume Document</span>
          <span className="w-24 text-center">Status</span>
          <span className="w-16 text-right">Actions</span>
        </div>

        {/* Resumes List Content */}
        <div className="space-y-2.5">
          {isPending && (
            <div className="flex flex-col items-center justify-center gap-3 py-16 bg-[#1a1612] rounded-2xl border border-[#2e261f]">
              <CustomSpinner size="24" />
              <p className="text-xs text-stone-400">Loading your resumes…</p>
            </div>
          )}

          {!isPending && filteredResumes.length > 0 && (
            filteredResumes.map((resume) => (
              <ResumeBar key={resume.id} resume={resume} />
            ))
          )}

          {!isPending && filteredResumes.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 px-4 bg-[#1a1612] rounded-2xl border border-[#2e261f] text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
                <FileText size={22} />
              </div>
              <div className="max-w-md">
                <h3 className="text-sm font-semibold text-stone-100">
                  {searchQuery ? "No matching resumes found" : "No resumes created yet"}
                </h3>
                <p className="text-xs text-stone-400 mt-1 leading-relaxed">
                  {searchQuery
                    ? "Try adjusting your search query or switching the status filter."
                    : "Start building your professional resume from scratch, choose a template, or import an existing document."}
                </p>
              </div>

              {!searchQuery && (
                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsImportModalOpen(true)}
                    className="secondary-btn text-xs"
                  >
                    <Upload size={13} /> Import File
                  </button>
                  <Link to="/new-resume" className="common-btn text-xs">
                    <Plus size={13} /> Create from Scratch
                  </Link>
                </div>
              )}
            </div>
          )}

          {isError && (
            <div className="flex flex-col items-center gap-2 py-10 text-center bg-[#1a1612] rounded-2xl border border-red-500/20">
              <p className="text-xs text-red-400">Failed to load resume history.</p>
              <p className="text-[11px] text-stone-500">Please check your network connection or try again.</p>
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
