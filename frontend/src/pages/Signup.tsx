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
import { UserPlus, Mail, Lock, User } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { SignupData } from "@/api/auth";
import axios from "axios";
import { toast } from "react-hot-toast";
import { z } from "zod";
import CustomErrorMessage from "@/Customecomponents/CustomErrorMessage";

const userSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters"),
  email: z.email("Please enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const Signup = () => {
  const navigate = useNavigate();
  const [formdata, setFormdata] = useState({
    email: "",
    password: "",
    name: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const { mutate, isPending } = useMutation({
    mutationFn: SignupData,
    onError: (error) => {
      if (axios.isAxiosError(error)) {
        toast.error(error.response?.data?.message || "An error occurred");
      }
    },

    onSuccess: (data) => {
      toast.success(data?.message || "Signup successful");
      console.log(data);
      navigate("/login");
    },
  });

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

    mutate(formdata);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0d1117] p-3 sm:p-4 text-slate-100 font-sans">
      <Card className="w-full max-w-sm sm:max-w-md border-slate-800 bg-[#161b22] text-slate-100 shadow-xl">
        <CardHeader className="space-y-1 text-center px-4 sm:px-6">
          <div className="mx-auto mb-3 flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-xl bg-amber-500/10 text-amber-500">
            <UserPlus className="h-5 w-5 sm:h-6 sm:w-6" />
          </div>
          <CardTitle className="text-xl sm:text-2xl font-bold tracking-tight">
            Create an Account
          </CardTitle>
          <CardDescription className="text-sm text-slate-400">
            Get started with ResumeAI and build your resume in minutes
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4 px-4 sm:px-6">
            <div className="space-y-2">
              <Label
                htmlFor="fullName"
                className="text-sm font-medium text-slate-300"
              >
                Full Name
              </Label>
              <div className="relative">
                <User className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                <Input
                  id="fullName"
                  type="text"
                  name="name"
                  placeholder="John Doe"
                  value={formdata?.name}
                  onChange={handleChange}
                  className="border-slate-800 bg-[#0d1117] pl-10 py-4 sm:py-5 text-sm sm:text-base text-slate-100 placeholder:text-slate-600 focus-visible:ring-amber-500 focus-visible:ring-1"
                />

                {errors?.name && <CustomErrorMessage message={errors.name} />}
              </div>
            </div>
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
                  name="email"
                  placeholder="name@example.com"
                  value={formdata?.email}
                  onChange={handleChange}
                  className="border-slate-800 bg-[#0d1117] pl-10 py-4 sm:py-5 text-sm sm:text-base text-slate-100 placeholder:text-slate-600 focus-visible:ring-amber-500 focus-visible:ring-1"
                />

                {errors?.email && <CustomErrorMessage message={errors.email} />}
              </div>
            </div>
            <div className="space-y-2">
              <Label
                htmlFor="password"
                className="text-sm font-medium text-slate-300"
              >
                Password
              </Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                <Input
                  id="password"
                  type="password"
                  name="password"
                  placeholder="••••••••"
                  value={formdata?.password}
                  onChange={handleChange}
                  className="border-slate-800 bg-[#0d1117] pl-10 py-4 sm:py-5 text-sm sm:text-base text-slate-100 placeholder:text-slate-600 focus-visible:ring-amber-500 focus-visible:ring-1"
                />
                {errors?.password && (
                  <CustomErrorMessage message={errors.password} />
                )}
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col space-y-4 mt-5 px-4 sm:px-6">
            <Button
              disabled={isPending}
              type="submit"
              className="w-full py-4 sm:py-5 text-sm sm:text-base bg-amber-500 font-semibold text-slate-950 hover:bg-amber-400 transition-colors duration-200"
            >
              {isPending ? "Signing up..." : "Sign Up"}
            </Button>
            <p className="text-center text-sm text-slate-400">
              Already have an account?{" "}
              <Link
                to="/login"
                type="button"
                className="font-medium text-amber-500 hover:underline bg-transparent border-none cursor-pointer"
              >
                Log in
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
};
