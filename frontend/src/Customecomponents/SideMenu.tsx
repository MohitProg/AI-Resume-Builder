import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  FileText,
  LayoutTemplate,
  LogOut,
  Plus,
  Upload,
  Sparkles,
  ArrowUpRight,
  ScanSearch,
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
  useSidebar,
} from "@/components/ui/sidebar";
import { ResumeImportModal } from "./importer/ResumeImportModal";
import { ThemeToggle } from "./ThemeToggle";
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

  const navItems = [
    {
      to: "/dashboard",
      label: "Dashboard",
      hint: "Resumes & history",
      icon: FileText,
      active: pathname === "/dashboard",
    },
    {
      to: "/new-resume",
      label: "New Resume",
      hint: "Build with AI",
      icon: Plus,
      active: pathname === "/new-resume",
    },
    {
      to: "/ats-analyzer",
      label: "ATS Analyzer",
      hint: "Check your resume score",
      icon: ScanSearch,
      active: pathname === "/ats-analyzer",
      badge: "New",
    },
    {
      to: "/templates",
      label: "Templates",
      hint: "ATS-ready layouts",
      icon: LayoutTemplate,
      active: pathname === "/templates",
      badge: "6 ATS",
    },
  ];

  return (
    <>
      <Sidebar className="bg-sidebar text-ink-2 border-r border-line">
        {/* Brand Header */}
        <SidebarHeader className="px-4 pt-5 pb-4 bg-sidebar border-b border-line">
          <Link
            to="/"
            onClick={handleNavClick}
            className="flex items-center gap-2.5 group"
          >
            <div className="w-8 h-8 rounded-xl bg-blue-600 text-on-accent font-bold flex items-center justify-center text-sm shadow-lg shadow-blue-600/20 group-hover:bg-blue-700 transition-colors">
              ✦
            </div>
            <div className="min-w-0">
              <span className="text-[15px] font-bold text-ink tracking-tight block leading-tight">
                ResumeAI
              </span>
              <span className="text-[10px] text-faint font-medium block">
                ATS Resume Studio
              </span>
            </div>
          </Link>
        </SidebarHeader>

        {/* Workspace Menu */}
        <SidebarContent className="px-3 py-4 bg-sidebar flex-1 flex flex-col gap-5">
          <div>
            <p className="eyebrow px-3 mb-2 text-fainter">Workspace</p>

            <nav className="space-y-0.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.to}
                    onClick={handleNavClick}
                    to={item.to}
                    className={cn(
                      "group relative flex items-center gap-2.5 px-3 py-2 rounded-xl w-full text-left transition-all text-[13px] font-medium border",
                      item.active
                        ? "bg-blue-500/[0.14] text-accent-text-soft border-blue-400/30"
                        : "text-muted-text hover:bg-tint/[0.06] hover:text-ink border-transparent",
                    )}
                  >
                    {item.active && (
                      <span className="absolute left-0 top-1/2 -translate-y-1/2 h-4 w-[2.5px] rounded-full bg-blue-400" />
                    )}
                    <Icon
                      size={15}
                      className={cn(
                        "shrink-0 transition-colors",
                        item.active
                          ? "text-accent-text"
                          : "text-faint group-hover:text-accent-text",
                      )}
                    />
                    <span className="flex-1 truncate">{item.label}</span>
                    {item.badge && (
                      <span className="text-[9px] font-semibold bg-blue-500/12 text-accent-text/90 border border-blue-400/25 px-1.5 py-0.5 rounded-md">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Import Action */}
          <div className="pt-4 border-t border-line">
            <p className="eyebrow px-3 mb-2 text-fainter">Import & Tools</p>
            <button
              type="button"
              onClick={() => {
                setImportModalOpen(true);
                if (isMobile) setOpenMobile(false);
              }}
              className="group flex items-center gap-2.5 px-3 py-2.5 rounded-xl w-full text-left text-ink-3 hover:text-accent-text-soft hover:bg-tint/[0.06] border border-dashed border-line-2 hover:border-blue-400/45 transition-all"
            >
              <div className="w-7 h-7 rounded-lg bg-blue-500/12 text-accent-text flex items-center justify-center shrink-0">
                <Upload size={13} />
              </div>
              <div className="flex-1 min-w-0">
                <span className="block text-[12px] font-medium truncate">
                  Import Resume
                </span>
                <span className="block text-[10px] text-faint truncate">
                  PDF, JSON or plain text
                </span>
              </div>
              <ArrowUpRight
                size={13}
                className="text-fainter group-hover:text-accent-text shrink-0"
              />
            </button>
          </div>

          {/* Tip Card */}
          <div className="mt-auto p-3 rounded-xl bg-gradient-to-b from-blue-500/[0.09] to-transparent border border-blue-400/20">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-accent-text mb-1">
              <Sparkles size={12} /> ATS Ready Engine
            </div>
            <p className="text-[10.5px] text-faint leading-relaxed">
              AI-tailored content, ATS-safe templates and instant PDF export.
            </p>
          </div>
        </SidebarContent>

        {/* Footer */}
        <SidebarFooter className="p-3 border-t border-line bg-sidebar space-y-1">
          <ThemeToggle
            showLabel
            className="w-full justify-start gap-2.5 rounded-xl h-9 border-transparent bg-transparent px-3 text-muted-text hover:bg-tint/[0.045] hover:border-transparent"
          />
          <Button
            type="button"
            variant="ghost"
            disabled={isPending}
            onClick={() => mutate()}
            className="w-full justify-start gap-2.5 text-[12px] h-9 bg-transparent text-muted-text hover:text-danger-soft hover:bg-red-500/10 rounded-xl px-3 border border-transparent hover:border-red-500/20"
          >
            <LogOut size={14} />
            {isPending ? "Logging out..." : "Log out"}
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
