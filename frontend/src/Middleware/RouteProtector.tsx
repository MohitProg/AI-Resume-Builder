import { useAuthStore } from "@/store/auth.store";
import React from "react";
import { Navigate, Outlet } from "react-router-dom";

const RouteProtector = () => {
  const User = useAuthStore((state) => state.user);

  console.log("RouteProtector User:", User?.token);

  if (!User?.token) {
    return <Navigate to="/login" replace />;
  }
  return <Outlet />;
};

export default RouteProtector;
