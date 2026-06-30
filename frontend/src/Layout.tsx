import React from "react";
import SideMenu from "./Customecomponents/SideMenu";
import { Outlet } from "react-router-dom";

const Layout = () => {
  return (
    <div
      className="flex min-h-screen font-sans"
      style={{
        fontFamily: "'DM Sans', sans-serif",

        color: "#e2e8f0",
      }}
    >
      {/* ── Sidebar ──────────────────────────────────────────────────────── */}
      <SideMenu />
      <Outlet />
    </div>
  );
};

export default Layout;
