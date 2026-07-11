import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { History, Plug2, Plus } from "lucide-react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { LogoutData } from "@/api/auth";
import { toast } from "react-hot-toast";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

const SideMenu = () => {
  const pathname = useLocation().pathname;
  const { isMobile, setOpenMobile } = useSidebar();
  const nevigate = useNavigate();
  const { mutate, isPending, error } = useMutation({
    mutationFn: LogoutData,
    onSuccess: (data) => {
      console.log(data);

      if (data?.success) {
        nevigate("/login");
        toast.success(data?.message || "Logout successful");
      }
    },
  });

  const handleNavClick = () => {
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  return (
    <Sidebar className="bg-mainbg text-slate-100  border-none border-gray-50/5">
      {/* Logo */}
      <SidebarHeader className="lg:px-7 pb-4 lg:pb-8 pt-6 bg-mainbg">
        <div className="flex items-center gap-3 mb-1.5">
          <div
            className="w-8 h-8 rounded-[10px] flex items-center justify-center text-base shrink-0 shadow-[0_2px_12px_-2px_rgba(201,169,110,0.5)]"
            style={{ background: "linear-gradient(135deg,#ecc906,#e8c98a)" }}
          >
            ✦
          </div>
          <span
            className="text-[15px] font-semibold text-slate-200 tracking-tight"
            style={{ fontFamily: "'DM Serif Display', serif" }}
          >
            ResumeAI
          </span>
        </div>
        <p className="text-[11px] text-white/25 leading-relaxed pl-11">
          Build a professional resume in minutes
        </p>
      </SidebarHeader>

      <SidebarContent className="px-3 bg-mainbg flex-1">
        <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-white/20 px-3.5 mb-2.5">
          Workspace
        </p>

        <SidebarMenu className="space-y-1.5">
          <Link
            onClick={handleNavClick}
            to="/new-resume"
            className={cn(
              "group relative flex items-center gap-3 px-3.5 py-2.5 rounded-xl w-full text-left transition-all duration-150",
              pathname === "/new-resume"
                ? "bg-amber-500/10 border border-amber-500/20"
                : "border border-transparent hover:bg-amber-500/5 hover:border-amber-500/10",
            )}
          >
            {pathname === "/new-resume" && (
              <span className="absolute left-0 top-1/2 -translate-y-1/2 h-4 w-[3px] rounded-full bg-amber-400" />
            )}
            <div
              className={cn(
                "w-5 h-5 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors",
                pathname === "/new-resume"
                  ? "bg-amber-400/15"
                  : "bg-amber-400/10 group-hover:bg-amber-400/15",
              )}
            >
              <Plus size={13} className="text-amber-400/80" />
            </div>
            <span
              className={cn(
                "text-[13px] font-medium transition-colors",
                pathname === "/new-resume"
                  ? "text-amber-300"
                  : "text-amber-400/70 group-hover:text-amber-300",
              )}
            >
              New Resume
            </span>
          </Link>

          <Link
            onClick={handleNavClick}
            to="/"
            className={cn(
              "group relative flex items-center gap-3 px-3.5 py-2.5 rounded-xl w-full text-left transition-all duration-150",
              pathname === "/"
                ? "bg-amber-500/10 border border-amber-500/20"
                : "border border-transparent hover:bg-amber-500/5 hover:border-amber-500/10",
            )}
          >
            {pathname === "/" && (
              <span className="absolute left-0 top-1/2 -translate-y-1/2 h-4 w-[3px] rounded-full bg-amber-400" />
            )}
            <div
              className={cn(
                "w-5 h-5 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors",
                pathname === "/"
                  ? "bg-amber-400/15"
                  : "bg-amber-400/10 group-hover:bg-amber-400/15",
              )}
            >
              <History size={13} className="text-amber-400/80" />
            </div>
            <span
              className={cn(
                "text-[13px] font-medium transition-colors",
                pathname === "/"
                  ? "text-amber-300"
                  : "text-amber-400/70 group-hover:text-amber-300",
              )}
            >
              Resume History
            </span>
          </Link>
        </SidebarMenu>
      </SidebarContent>

      {/* Footer */}
      <SidebarFooter className="px-5 pt-5 pb-5 border-t border-white/[0.05] bg-mainbg space-y-4">
        <p className="text-[10px] text-white/20 leading-relaxed px-2">
          Your data stays in your browser until you generate.
        </p>

        <Button onClick={() => mutate()} className={"common-btn"}>
          Logout <Plug2 size={14} />
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
};

export default SideMenu;
