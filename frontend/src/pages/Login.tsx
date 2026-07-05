import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LogIn, Mail, Lock } from "lucide-react";
import { Link, Navigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { LoginData } from "@/api/auth";
import axios from "axios";
import toast from "react-hot-toast";
import { useAuthStore } from "@/store/auth.store";
import { useNavigate } from "react-router-dom";
export const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const { setUser, clearUser } = useAuthStore();

  const { mutate, isPending, isSuccess, isError, error } = useMutation({
    mutationFn: LoginData,
    onError: (error) => {
      if (axios.isAxiosError(error)) {
        toast.error(error.response?.data?.message || "Some error occurred Try again later");
      }
    },
    onSuccess: (data) => {
      toast.success(data?.message || "Login successful");

      console.log(
        "Login successful:",
        data?.token,
        data?.user?.name,
        data?.user?.email,
      );
      if (data?.token && data?.user?.email) {
        setUser(data.token, "None", data.user.email);
      }
      // <Navigate to="/" replace />;
      navigate("/");
      setEmail("");
      setPassword("");
    },
  });

  // // Handle login logic here

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0d1117] p-4 text-slate-100 font-sans">
      <Card className="w-full max-w-md border-slate-800 bg-[#161b22] text-slate-100 shadow-xl">
        <CardHeader className="space-y-1 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/10 text-amber-500">
            <LogIn className="h-6 w-6" />
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight">
            Welcome Back
          </CardTitle>
          <CardDescription className="text-slate-400">
            Log in to continue building your professional resume
          </CardDescription>
        </CardHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            mutate({ email: email?.trim(), password: password?.trim() });
          }}
        >
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label
                htmlFor="email"
                className="text-sm font-medium text-slate-300"
              >
                Email Address
              </Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                <Input
                  id="email"
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="border-slate-800 bg-[#0d1117] pl-10 py-5 text-slate-100 placeholder:text-slate-600 focus-visible:ring-amber-500 focus-visible:ring-1"
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label
                  htmlFor="password"
                  className="text-sm font-medium text-slate-300"
                >
                  Password
                </Label>
                <a href="#" className="text-xs text-amber-500 hover:underline">
                  Forgot password?
                </a>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="border-slate-800 bg-[#0d1117] pl-10 py-5 text-slate-100 placeholder:text-slate-600 focus-visible:ring-amber-500 focus-visible:ring-1"
                  required
                />
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col space-y-4 mt-5">
            <Button
              disabled={isPending}
              type="submit"
              className="w-full bg-amber-500 font-semibold py-5 text-slate-950 hover:bg-amber-400 transition-colors duration-200"
            >
              {isPending ? "Logging in..." : "Log In"}
            </Button>
            <p className="text-center Skinner text-sm text-slate-400">
              Don't have an account?{" "}
              <Link
                to="/signup"
                type="button"
                className="font-medium text-amber-500 hover:underline bg-transparent border-none cursor-pointer"
              >
                Sign up
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
};
