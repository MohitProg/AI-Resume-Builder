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
    return <div className="h-screen w-screen flex flex-col gap-2 items-center justify-center" >
      <CustomSpinner size="20"/>
      <span className="text-gray-500 text-xs lg:text-sm">Please Wait... </span>
    </div>;
  }

  if (isError || data?.success === false) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

export default RouteProtector;
