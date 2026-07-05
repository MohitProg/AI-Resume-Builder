import React from "react";
import SideMenu from "./Customecomponents/SideMenu";
import { Outlet } from "react-router-dom";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
const Layout = () => {
  return (
    <SidebarProvider
      className="flex min-h-screen font-sans"
      style={{
        fontFamily: "'DM Sans', sans-serif",

        color: "#e2e8f0",
      }}
    >
      <SideMenu />
      <main className="flex-1 ">
        <SidebarTrigger />
        <Outlet />
      </main>
    </SidebarProvider>
  );
};

export default Layout;
