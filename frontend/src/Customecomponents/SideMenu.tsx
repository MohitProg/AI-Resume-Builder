import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  FileText,
  History,
  LayoutTemplate,
  LogOut,
  Plus,
  Upload,
  Sparkles,
} from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { LogoutData } from "@/api/auth";
import { toast } from "react-hot-toast";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  useSidebar,
} from "@/components/ui/sidebar";
import { ResumeImportModal } from "./importer/ResumeImportModal";
import type { ExtractedResumeData } from "./importer/resumeParser";

const SideMenu = () => {
  const pathname = useLocation().pathname;
  const { isMobile, setOpenMobile } = useSidebar();
  const navigate = useNavigate();
  const [importModalOpen, setImportModalOpen] = useState(false);

  const { mutate, isPending } = useMutation({
    mutationFn: LogoutData,
    onSuccess: (data) => {
      if (data?.success) {
        navigate("/login");
        toast.success(data?.message || "Logout successful");
      }
    },
  });

  const handleNavClick = () => {
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  const handleImportResume = (extracted: ExtractedResumeData) => {
    // Store imported data in sessionStorage for Home component to pick up
    sessionStorage.setItem("imported_resume_data", JSON.stringify(extracted));
    window.dispatchEvent(new CustomEvent("resume-imported", { detail: extracted }));
    navigate("/new-resume");
    if (isMobile) setOpenMobile(false);
    toast.success("Resume data loaded into builder!");
  };

  return (
    <>
      <Sidebar className="bg-[#120f0d] text-stone-200 border-r border-[#261f18]">
        {/* Brand Header */}
        <SidebarHeader className="px-5 py-6 bg-[#120f0d] border-b border-[#201a14]">
          <Link
            to="/"
            onClick={handleNavClick}
            className="flex items-center gap-2.5 group"
          >
            <div className="w-8 h-8 rounded-xl bg-amber-500 text-stone-950 font-bold flex items-center justify-center text-sm shadow-md shadow-amber-500/20 group-hover:bg-amber-400 transition-colors">
              ✦
            </div>
            <div>
              <span className="text-base font-bold text-stone-100 tracking-tight block">
                ResumeAI
              </span>
              <span className="text-[10px] text-amber-400/80 font-medium block">
                Professional ATS Builder
              </span>
            </div>
          </Link>
        </SidebarHeader>

        {/* Workspace Menu */}
        <SidebarContent className="px-3 py-4 bg-[#120f0d] flex-1 space-y-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-500 px-3 mb-2">
              Workspace
            </p>

            <SidebarMenu className="space-y-1">
              {/* Dashboard / History */}
              <Link
                onClick={handleNavClick}
                to="/"
                className={cn(
                  "group relative flex items-center gap-3 px-3 py-2.5 rounded-xl w-full text-left transition-all text-xs font-medium",
                  pathname === "/"
                    ? "bg-[#241e17] text-amber-300 border border-amber-500/30 font-semibold"
                    : "text-stone-300 hover:bg-[#1a1510] hover:text-stone-100 border border-transparent",
                )}
              >
                {pathname === "/" && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 h-4 w-[3px] rounded-full bg-amber-400" />
                )}
                <div
                  className={cn(
                    "w-6 h-6 rounded-lg flex items-center justify-center transition-colors",
                    pathname === "/"
                      ? "bg-amber-500/20 text-amber-400"
                      : "bg-[#1c1813] text-stone-400 group-hover:text-amber-400 group-hover:bg-amber-500/10",
                  )}
                >
                  <History size={13} />
                </div>
                <span>Dashboard & Resumes</span>
              </Link>

              {/* New Resume */}
              <Link
                onClick={handleNavClick}
                to="/new-resume"
                className={cn(
                  "group relative flex items-center gap-3 px-3 py-2.5 rounded-xl w-full text-left transition-all text-xs font-medium",
                  pathname === "/new-resume"
                    ? "bg-[#241e17] text-amber-300 border border-amber-500/30 font-semibold"
                    : "text-stone-300 hover:bg-[#1a1510] hover:text-stone-100 border border-transparent",
                )}
              >
                {pathname === "/new-resume" && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 h-4 w-[3px] rounded-full bg-amber-400" />
                )}
                <div
                  className={cn(
                    "w-6 h-6 rounded-lg flex items-center justify-center transition-colors",
                    pathname === "/new-resume"
                      ? "bg-amber-500/20 text-amber-400"
                      : "bg-[#1c1813] text-stone-400 group-hover:text-amber-400 group-hover:bg-amber-500/10",
                  )}
                >
                  <Plus size={13} />
                </div>
                <span>Create New Resume</span>
              </Link>

              {/* Browse Templates */}
              <Link
                onClick={handleNavClick}
                to="/templates"
                className={cn(
                  "group relative flex items-center gap-3 px-3 py-2.5 rounded-xl w-full text-left transition-all text-xs font-medium",
                  pathname === "/templates"
                    ? "bg-[#241e17] text-amber-300 border border-amber-500/30 font-semibold"
                    : "text-stone-300 hover:bg-[#1a1510] hover:text-stone-100 border border-transparent",
                )}
              >
                {pathname === "/templates" && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 h-4 w-[3px] rounded-full bg-amber-400" />
                )}
                <div
                  className={cn(
                    "w-6 h-6 rounded-lg flex items-center justify-center transition-colors",
                    pathname === "/templates"
                      ? "bg-amber-500/20 text-amber-400"
                      : "bg-[#1c1813] text-stone-400 group-hover:text-amber-400 group-hover:bg-amber-500/10",
                  )}
                >
                  <LayoutTemplate size={13} />
                </div>
                <div className="flex items-center justify-between flex-1">
                  <span>Browse Templates</span>
                  <span className="text-[9px] bg-amber-500/15 text-amber-400 px-1.5 py-0.2 rounded font-semibold">
                    6 ATS
                  </span>
                </div>
              </Link>
            </SidebarMenu>
          </div>

          {/* Quick Actions */}
          <div className="pt-2 border-t border-[#201a14]">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-500 px-3 mb-2">
              Import & Tools
            </p>
            <button
              type="button"
              onClick={() => {
                setImportModalOpen(true);
                if (isMobile) setOpenMobile(false);
              }}
              className="group flex items-center gap-3 px-3 py-2.5 rounded-xl w-full text-left text-xs font-medium text-stone-300 hover:text-amber-300 hover:bg-[#1a1510] border border-[#2e261f] transition-all"
            >
              <div className="w-6 h-6 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0">
                <Upload size={12} />
              </div>
              <div className="flex-1">
                <span className="block text-xs font-medium">Import Existing Resume</span>
                <span className="block text-[10px] text-stone-500">PDF, JSON or Text</span>
              </div>
            </button>
          </div>
        </SidebarContent>

        {/* Footer */}
        <SidebarFooter className="p-4 border-t border-[#201a14] bg-[#120f0d] space-y-3">
          <div className="px-2 py-1.5 rounded-lg bg-[#1a1510] border border-[#2a221a]">
            <div className="flex items-center gap-1.5 text-[11px] text-amber-400/90 font-medium mb-0.5">
              <Sparkles size={11} /> ATS Ready Engine
            </div>
            <p className="text-[10px] text-stone-500 leading-tight">
              Gemini AI models & compliant PDF generation
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={() => mutate()}
            className="w-full justify-center gap-2 text-xs py-2 h-9 bg-transparent border-stone-800 text-stone-400 hover:text-stone-100 hover:bg-[#201a14] rounded-xl"
          >
            <LogOut size={13} />
            {isPending ? "Logging out..." : "Log Out"}
          </Button>
        </SidebarFooter>
      </Sidebar>

      {/* Global Import Modal */}
      <ResumeImportModal
        isOpen={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        onImport={handleImportResume}
      />
    </>
  );
};

export default SideMenu;
