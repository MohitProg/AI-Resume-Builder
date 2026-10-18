import React from "react";
import SideMenu from "./Customecomponents/SideMenu";
import { Outlet } from "react-router-dom";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";

const Layout = () => {
  return (
    <SidebarProvider className="flex min-h-screen font-sans bg-[#14110e] text-[#f9f6f0]">
      <SideMenu />
      <main className="flex-1 flex flex-col min-w-0 bg-[#14110e] min-h-screen overflow-x-hidden">
        <div className="flex items-center px-3 py-2.5 lg:hidden border-b border-[#2e261f] bg-[#1a1612]">
          <SidebarTrigger className="text-amber-400 hover:text-amber-300 hover:bg-[#261f18]" />
          <div className="flex items-center gap-2 ml-2">
            <span className="w-5 h-5 rounded-md bg-amber-500 text-stone-950 font-bold flex items-center justify-center text-xs">
              ✦
            </span>
            <span className="text-sm font-semibold text-stone-200">ResumeAI</span>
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

