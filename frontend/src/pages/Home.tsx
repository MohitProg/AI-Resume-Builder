import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import type {
  PersonalInfo,
  Education,
  Experience,
  Project,
} from "@/types/interface";
import { NAV_ITEMS } from "@/types/helper";

import { EducationStep } from "../Customecomponents/EducationStep";
import { ExperienceStep } from "../Customecomponents/ExperienceStep";
import { SkillsStep } from "@/Customecomponents/SkillsStep";
import { ProjectsStep } from "@/Customecomponents/ProjectsStep";
import { GenerateStep } from "@/Customecomponents/GenerateStep";
import { PersonalStep } from "@/Customecomponents/PersonalSteps";

export default function ResumeBuilder() {
  const [step, setStep] = useState(0);
  const [personal, setPersonal] = useState<PersonalInfo>({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    linkedin: "",
    website: "",
    summary: "",
  });
  const [education, setEducation] = useState<Education[]>([]);
  const [experience, setExperience] = useState<Experience[]>([]);
  const [skills, setSkills] = useState<Record<string, string[]>>({});
  const [projects, setProjects] = useState<Project[]>([]);
  const mainRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  }, [step]);

  const progress = ((step + 1) / NAV_ITEMS.length) * 100;

  return (
    <div
      className="flex min-h-screen font-sans"
      style={{
        fontFamily: "'DM Sans', sans-serif",

        color: "#e2e8f0",
      }}
    >
      {/* ── Sidebar ──────────────────────────────────────────────────────── */}
      <aside className="w-[260px]  bg-foreground shrink-0 sticky top-0 h-screen flex flex-col py-8 border-r border-white/[0.06]">
        {/* Logo */}
        <div className="px-7 pb-8">
          <div className="flex items-center gap-3 mb-1.5">
            <div
              className="w-8 h-8 rounded-[10px] flex items-center justify-center text-base shrink-0"
              style={{ background: "linear-gradient(135deg,#c9a96e,#e8c98a)" }}
            >
              ✦
            </div>
            <span
              className="text-[15px] font-semibold text-slate-200"
              style={{ fontFamily: "'DM Serif Display', serif" }}
            >
              ResumeAI
            </span>
          </div>
          <p className="text-[11px] text-white/25 leading-relaxed pl-11">
            Build a professional resume in minutes
          </p>
        </div>

        {/* Progress */}
        <div className="px-7 mb-6">
          <div className="flex justify-between mb-2">
            <span className="text-[10px] uppercase tracking-widest text-white/30">
              Progress
            </span>
            <span className="text-[10px] font-medium text-amber-400">
              {Math.round(progress)}%
            </span>
          </div>
          <Progress
            value={progress}
            className="h-[3px] bg-white/[0.07] [&>div]:bg-gradient-to-r [&>div]:from-amber-500 [&>div]:to-amber-300"
          />
        </div>

        <Separator className="bg-white/[0.06] mb-3 mx-0" />

        {/* Nav */}
        <nav className="flex-1 px-3.5 flex flex-col gap-0.5 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const active = step === item.id;
            const done = step > item.id;
            return (
              <button
                key={item.id}
                onClick={() => setStep(item.id)}
                className={cn(
                  "flex items-center gap-3 px-3.5 py-2.5 rounded-xl w-full text-left transition-all duration-150",
                  active
                    ? "bg-amber-500/10 border border-amber-500/20"
                    : "border border-transparent hover:bg-white/[0.03]",
                )}
              >
                <span
                  className={cn(
                    "w-[30px] h-[30px] rounded-[9px] flex items-center justify-center text-sm shrink-0 transition-all",
                    active
                      ? "bg-amber-500/15 border border-amber-500/30"
                      : done
                        ? "bg-emerald-500/10 border border-emerald-500/20"
                        : "bg-white/[0.04] border border-white/[0.07]",
                  )}
                >
                  {done ? "✓" : item.icon}
                </span>
                <div>
                  <p
                    className={cn(
                      "text-[13px] font-medium leading-tight",
                      active
                        ? "text-amber-400"
                        : done
                          ? "text-white/60"
                          : "text-white/45",
                    )}
                  >
                    {item.label}
                  </p>
                  <p className="text-[10px] text-white/20 mt-0.5">
                    {item.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </nav>

        {/* Footer note */}
        <div className="px-7 pt-5 border-t border-white/[0.05]">
          <p className="text-[10px] text-white/20 leading-relaxed">
            Your data stays in your browser until you generate.
          </p>
        </div>
      </aside>

      {/* ── Main ─────────────────────────────────────────────────────────── */}
      <main ref={mainRef} className="flex-1 overflow-y-auto ">
        <div className="max-w-[760px] mx-auto px-8 pt-10 pb-20">
          {/* Page header */}
          <div className="mb-9">
            <div className="flex items-center gap-3 mb-2">
              <span className="text-2xl">{NAV_ITEMS[step].icon}</span>
              <h1
                className="text-[28px] font-normal text-slate-200 leading-tight"
                style={{ fontFamily: "'DM Serif Display', serif" }}
              >
                {NAV_ITEMS[step].label}
              </h1>
            </div>
            <p className="text-sm text-white/35 pl-10">
              {
                [
                  "Tell us about yourself — this goes at the top of your resume.",
                  "Add your academic background. Multiple entries welcome.",
                  "List your work history, internships, or freelance work.",
                  "Add skills grouped by category for a clean, ATS-friendly layout.",
                  "Showcase personal or academic projects you're proud of.",
                  "Review your details and generate a polished resume with AI.",
                ][step]
              }
            </p>
          </div>

          {/* Step content — key forces remount + re-animation */}
          <div
            key={step}
            className="animate-in fade-in slide-in-from-bottom-2 duration-300"
          >
            {step === 0 && (
              <PersonalStep data={personal} onChange={setPersonal} />
            )}
            {step === 1 && (
              <EducationStep items={education} onChange={setEducation} />
            )}
            {step === 2 && (
              <ExperienceStep items={experience} onChange={setExperience} />
            )}
            {step === 3 && <SkillsStep skills={skills} onChange={setSkills} />}
            {step === 4 && (
              <ProjectsStep items={projects} onChange={setProjects} />
            )}
            {step === 5 && (
              <GenerateStep
                personal={personal}
                education={education}
                experience={experience}
                skills={skills}
                projects={projects}
              />
            )}
          </div>

          {/* Navigation */}
          <Separator className="bg-white/[0.06] mt-10 mb-6" />
          <div
            className={cn(
              "flex items-center",
              step === 0 ? "justify-end" : "justify-between",
            )}
          >
            {step > 0 && (
              <Button
                variant="outline"
                onClick={() => setStep((s) => s - 1)}
                className="secondary-btn"
              >
                ← Back
              </Button>
            )}
            {step < 5 && (
              <Button
                onClick={() => setStep((s) => s + 1)}
                className="common-btn"
              >
                {step === 4 ? "Review & Generate" : "Continue"} →
              </Button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
