import SideMenu from "./Customecomponents/SideMenu";
import { ThemeToggle } from "./Customecomponents/ThemeToggle";
import { Outlet } from "react-router-dom";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";

const Layout = () => {
  return (
    <SidebarProvider className="flex min-h-[100dvh] w-full font-sans bg-canvas text-ink">
      <SideMenu />
      <main className="flex-1 flex flex-col min-w-0 bg-canvas min-h-[100dvh] overflow-x-hidden">
        <div className="sticky top-0 z-30 flex items-center justify-between gap-2 px-3 h-12 lg:hidden border-b border-line bg-sidebar/95 backdrop-blur-md">
          <div className="flex items-center gap-2 min-w-0">
            <SidebarTrigger className="h-8 w-8 text-ink-3 hover:text-accent-text hover:bg-tint/[0.055] rounded-lg" />
            <span className="flex items-center gap-2 min-w-0">
              <span className="w-6 h-6 rounded-lg bg-blue-600 text-on-accent font-bold flex items-center justify-center text-xs shrink-0">
                ✦
              </span>
              <span className="text-sm font-semibold tracking-tight text-ink truncate">
                ResumeAI
              </span>
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden min-[380px]:inline text-[10px] font-medium text-accent-text/90 bg-blue-500/12 border border-blue-400/25 rounded-full px-2 py-0.5">
              ATS Builder
            </span>
            <ThemeToggle className="h-8 w-8 px-0" />
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <Outlet />
        </div>
      </main>
    </SidebarProvider>
  );
};

export default Layout;
