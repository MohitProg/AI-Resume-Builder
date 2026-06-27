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
import { Link } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { SignupData } from "@/api/auth";
import axios from "axios";
import { toast } from "react-hot-toast";
export const Signup = () => {
  const [fullName, setFullName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");

  const { mutate, isPending, isSuccess, isError, error } = useMutation({
    mutationFn: SignupData,
    onError: (error) => {
      if (axios.isAxiosError(error)) {
        toast.error(error.response?.data?.message || "An error occurred");
      }
    },

    onSuccess: (data) => {
      toast.success(data?.message || "Signup successful");
      console.log(data);
      setFullName("");
      setEmail("");
      setPassword("");
    },
  });

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0d1117] p-4 text-slate-100 font-sans">
      <Card className="w-full max-w-md border-slate-800 bg-[#161b22] text-slate-100 shadow-xl">
        <CardHeader className="space-y-1 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/10 text-amber-500">
            <UserPlus className="h-6 w-6" />
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight">
            Create an Account
          </CardTitle>
          <CardDescription className="text-slate-400">
            Get started with ResumeAI and build your resume in minutes
          </CardDescription>
        </CardHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            mutate({ name: fullName, email, password });
          }}
        >
          <CardContent className="space-y-4">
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
                  placeholder="John Doe"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="border-slate-800 bg-[#0d1117] pl-10 py-5 text-slate-100 placeholder:text-slate-600 focus-visible:ring-amber-500 focus-visible:ring-1"
                  required
                />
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
              className="w-full py-5 bg-amber-500 font-semibold text-slate-950 hover:bg-amber-400 transition-colors duration-200"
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
