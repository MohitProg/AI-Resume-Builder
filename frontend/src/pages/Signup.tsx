import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { UserPlus, Mail, Lock, User, ArrowRight, Sparkles, ShieldCheck, Download } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { SignupData } from "@/api/auth";
import axios from "axios";
import { toast } from "react-hot-toast";
import { z } from "zod";
import CustomErrorMessage from "@/Customecomponents/CustomErrorMessage";
import { ThemeToggle } from "@/Customecomponents/ThemeToggle";

const userSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(80, "Name must be 80 characters or fewer"),
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .max(254, "Email must be 254 characters or fewer")
    .pipe(z.email("Please enter a valid email address")),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(72, "Password must be 72 characters or fewer"),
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
        const data = error.response?.data as
          | { message?: string; fieldErrors?: Record<string, string> }
          | undefined;
        if (data?.fieldErrors) {
          setErrors((prev) => ({ ...prev, ...data.fieldErrors }));
        }
        toast.error(
          data?.message ||
            (error.response
              ? "Unable to create your account. Please check your details and try again."
              : "Unable to reach the server. Check your connection and try again."),
        );
        return;
      }
      toast.error("Unable to create your account right now. Please try again.");
    },

    onSuccess: (data) => {
      if (!data?.success) {
        toast.error(data?.message || "Unable to create your account.");
        return;
      }
      toast.success(data?.message || "Signup successful");
      navigate("/login");
    },
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormdata((prev) => ({
      ...prev,
      [name]: value,
    }));
    setErrors((prev) => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
  };

  const handleSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isPending) return;
    const result = userSchema.safeParse(formdata);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.issues.forEach((issue) => {
        const key = issue.path[0] as string;
        if (key && !fieldErrors[key]) {
          fieldErrors[key] = issue.message;
        }
      });
      setErrors(fieldErrors);
      return;
    }

    setErrors({});

    mutate({
      name: result.data.name,
      email: result.data.email.toLowerCase(),
      password: result.data.password,
    });
  };

  return (
    <div className="relative flex min-h-[100dvh] w-full items-center justify-center overflow-hidden bg-canvas px-4 py-8 font-sans text-ink">
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-40" />
      <div className="pointer-events-none absolute -top-32 left-1/2 h-[420px] w-[640px] -translate-x-1/2 rounded-full bg-blue-500/[0.09] blur-[110px]" />
      <div className="absolute right-4 top-4 z-20">
        <ThemeToggle showLabel />
      </div>

      <div className="relative z-10 grid w-full max-w-4xl overflow-hidden rounded-3xl border border-line bg-surface shadow-[0_32px_80px_-36px_rgba(15,23,42,0.22)] dark:shadow-[0_40px_100px_-40px_rgba(2,6,23,0.7)] lg:grid-cols-[0.9fr_1.1fr]">
        {/* Brand Panel */}
        <div className="relative hidden flex-col justify-between overflow-hidden border-r border-line bg-gradient-to-b from-wash-from to-wash-to p-8 lg:flex">
          <div className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full bg-blue-500/12 blur-3xl" />
          <Link to="/" className="relative flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-600 text-sm font-bold text-on-accent shadow-lg shadow-blue-600/20">
              ✦
            </span>
            <span className="text-[15px] font-bold tracking-tight text-ink">
              ResumeAI
            </span>
          </Link>

          <div className="relative">
            <h2 className="text-2xl font-bold leading-tight tracking-tight text-ink">
              Build a resume that gets past the screening and into interviews.
            </h2>
            <p className="mt-3 text-[13px] leading-relaxed text-muted-text">
              Create your free account and generate a polished, ATS-ready resume
              in minutes.
            </p>

            <div className="mt-7 space-y-3">
              {[
                { icon: Sparkles, text: "AI-generated resume from your details" },
                { icon: ShieldCheck, text: "6 ATS-tested single-column templates" },
                { icon: Download, text: "Instant PDF export, stored in the cloud" },
              ].map((item) => (
                <div key={item.text} className="flex items-center gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-blue-400/25 bg-blue-500/12 text-accent-text">
                    <item.icon size={14} />
                  </span>
                  <span className="text-[13px] text-ink-3">{item.text}</span>
                </div>
              ))}
            </div>
          </div>

          <p className="relative text-[11px] text-fainter">
            Free to start · No credit card required
          </p>
        </div>

        {/* Form Panel */}
        <div className="p-6 sm:p-9">
          <Link
            to="/"
            className="mb-6 inline-flex items-center gap-2 text-[12px] text-faint transition-colors hover:text-accent-text lg:hidden"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-blue-600 text-[11px] font-bold text-on-accent">
              ✦
            </span>
            ResumeAI
          </Link>

          <div className="mb-6">
            <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-blue-400/30 bg-blue-500/12 text-accent-text">
              <UserPlus size={18} />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-ink">
              Create your account
            </h1>
            <p className="mt-1 text-[13px] text-muted-text">
              Start building your ATS-optimized resume with AI today.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label
                htmlFor="fullName"
                className="text-[12px] font-medium text-ink-3"
              >
                Full Name
              </Label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" />
                <Input
                  id="fullName"
                  type="text"
                  name="name"
                  placeholder="Alex Morgan"
                  value={formdata?.name}
                  onChange={handleChange}
                  className="field-base h-11 pl-10 text-base sm:text-sm"
                />
              </div>
              {errors?.name && <CustomErrorMessage message={errors.name} />}
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="email"
                className="text-[12px] font-medium text-ink-3"
              >
                Email Address
              </Label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" />
                <Input
                  id="email"
                  name="email"
                  placeholder="name@example.com"
                  value={formdata?.email}
                  onChange={handleChange}
                  className="field-base h-11 pl-10 text-base sm:text-sm"
                />
              </div>
              {errors?.email && <CustomErrorMessage message={errors.email} />}
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="password"
                className="text-[12px] font-medium text-ink-3"
              >
                Password
              </Label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" />
                <Input
                  id="password"
                  type="password"
                  name="password"
                  placeholder="At least 8 characters"
                  value={formdata?.password}
                  onChange={handleChange}
                  className="field-base h-11 pl-10 text-base sm:text-sm"
                />
              </div>
              {errors?.password && (
                <CustomErrorMessage message={errors.password} />
              )}
            </div>

            <Button
              disabled={isPending}
              type="submit"
              className="common-btn mt-2 h-11 w-full text-sm"
            >
              {isPending ? "Creating account..." : "Sign Up & Get Started"}
              {!isPending && <ArrowRight size={15} />}
            </Button>

            <p className="pt-1 text-center text-xs text-muted-text">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-medium text-accent-text transition-colors hover:text-accent-text hover:underline"
              >
                Log in
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};
