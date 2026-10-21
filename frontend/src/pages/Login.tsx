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
import { Link } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { LoginData } from "@/api/auth";
import axios from "axios";
import toast from "react-hot-toast";
import { useAuthStore } from "@/store/auth.store";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import CustomErrorMessage from "@/Customecomponents/CustomErrorMessage";

const userSchema = z.object({
  email: z.email("Please Enter a Valid Email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});
export const Login = () => {
  const navigate = useNavigate();
  const [formdata, setFormdata] = useState({
    email: "",
    password: "",
  });
  const { setUser } = useAuthStore();
  const [errors, setErrors] = useState<Record<string, string>>({});

  const { mutate, isPending, isSuccess } = useMutation({
    mutationFn: LoginData,
    onError: (error) => {
      console.log("errordatacheck", error)
      if (axios.isAxiosError(error)) {


        toast.error(
          error.response?.data?.message ||
          "Some error occurred Try again later",
        );
      }
    },
    onSuccess: (data) => {
      toast.success(data?.message || "Login successful");
      if (data?.token && data?.user?.email) {
        setUser(data.token, "None", data.user.email);
      }
      // <Navigate to="/" replace />;
      navigate("/");
    },
  });

  // // Handle login logic here
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormdata((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    const result = userSchema.safeParse(formdata);

    if (!result.success) {
      const fieldErrors: Record<string, string> = {};

      result.error.issues.forEach((issue) => {
        fieldErrors[issue.path[0] as string] = issue.message;
      });

      setErrors(fieldErrors);
      return;
    }

    setErrors({});
    mutate({
      email: formdata.email,
      password: formdata.password,
    });
  };

  return (
    <div className="flex min-h-[100dvh] w-full max-w-full items-center justify-center overflow-x-hidden bg-[#14110e] px-3 py-6 min-[420px]:p-4 text-[#f9f6f0] font-sans relative">
      <div className="w-full max-w-md min-w-0 bg-[#1c1813] border border-[#2e261f] rounded-xl sm:rounded-2xl shadow-2xl p-5 min-[420px]:p-6 sm:p-8 space-y-5 sm:space-y-6">
        <div className="text-center space-y-1.5">
          <div className="mx-auto mb-3 flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400">
            <LogIn className="h-5 w-5" />
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-stone-100 break-words">
            Welcome to ResumeAI
          </h1>
          <p className="text-xs text-stone-400">
            Sign in to build and manage your ATS-friendly resumes
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="email" className="text-xs font-medium text-stone-300">
              Email Address
            </Label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-500" />
              <Input
                id="email"
                name="email"
                placeholder="name@example.com"
                value={formdata.email}
                onChange={handleChange}
                className="border-[#332920] bg-[#15120e] pl-10 py-2.5 h-11 text-base sm:text-sm text-stone-100 placeholder:text-stone-600 focus-visible:ring-amber-500/30 focus-visible:border-amber-500 rounded-xl"
              />
            </div>
            {errors?.email && <CustomErrorMessage message={errors.email} />}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="password" className="text-xs font-medium text-stone-300">
                Password
              </Label>
            </div>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-500" />
              <Input
                id="password"
                type="password"
                name="password"
                placeholder="••••••••"
                value={formdata.password}
                onChange={handleChange}
                className="border-[#332920] bg-[#15120e] pl-10 py-2.5 h-11 text-base sm:text-sm text-stone-100 placeholder:text-stone-600 focus-visible:ring-amber-500/30 focus-visible:border-amber-500 rounded-xl"
              />
            </div>
            {errors.password && <CustomErrorMessage message={errors.password} />}
          </div>

          <Button
            disabled={isPending}
            type="submit"
            className="common-btn w-full py-3 h-11 text-sm font-semibold mt-2"
          >
            {isPending ? "Signing in..." : "Sign In to ResumeAI"}
          </Button>

          <p className="text-center text-xs text-stone-400 pt-2">
            Don't have an account yet?{" "}
            <Link
              to="/signup"
              className="inline-block py-1 font-medium text-amber-400 hover:text-amber-300 hover:underline"
            >
              Sign up
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};