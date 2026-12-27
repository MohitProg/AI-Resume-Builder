import { Outlet, Navigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ValidateAccount } from "@/api/auth";
import CustomSpinner from "@/Customecomponents/CustomSpinner";

const RouteProtector = () => {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["validate-account"],
    queryFn: ValidateAccount,
    retry: false,
  });

  if (isLoading) {
    return (
      <div className="flex h-[100dvh] w-full flex-col items-center justify-center gap-3 bg-canvas font-sans">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-blue-400/30 bg-blue-500/12">
          <CustomSpinner size="20" />
        </div>
        <span className="text-[12px] text-muted-text">Loading your workspace…</span>
      </div>
    );
  }

  if (isError || data?.success === false) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

export default RouteProtector;
