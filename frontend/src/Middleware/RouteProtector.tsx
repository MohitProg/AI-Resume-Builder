import { Outlet, Navigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ValidateAccount } from "@/api/auth";

const RouteProtector = () => {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["validate-account"],
    queryFn: ValidateAccount,
    retry: false,
  });

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (isError || data?.success === false) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

export default RouteProtector;
