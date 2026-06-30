import React from "react";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { NAV_ITEMS } from "@/types/helper";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Plug2 } from "lucide-react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { LogoutData } from "@/api/auth";
import { toast } from "react-hot-toast";
import { Link, useNavigate } from "react-router-dom";
import { useCompletionStepStore } from "@/store/auth.store";

// interface SideMenuProps {
//   step: number;
//   setStep: (step: number) => void;
// }
const SideMenu = () => {
  const { steps, moveforwad, onMoveJump } = useCompletionStepStore(
    (state) => state,
  );

  const nevigate = useNavigate();
  const { mutate, isPending, error } = useMutation({
    mutationFn: LogoutData,
    onSuccess: (data) => {
      console.log(data);

      if (data?.success) {
        nevigate("/login");
        toast.success(data?.message || "Logout successful");
      }
    },
  });

  const progress = ((steps + 1) / NAV_ITEMS.length) * 100;

  return (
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
          const active = steps === item.id;
          const done = steps > item.id;
          return (
            <button
              key={item.id}
              onClick={() => onMoveJump(item.id)}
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
                <p className="text-[10px] text-white/20 mt-0.5">{item.desc}</p>
              </div>
            </button>
          );
        })}
      </nav>

      {/* Footer note */}
      <div className="px-7 pt-5 border-t border-white/[0.05] space-y-4">
        <p className="text-[10px] text-white/20 leading-relaxed">
          Your data stays in your browser until you generate.
        </p>

        <Link
          to={"#"}
          className={
            " p-3 hover:bg-amber-500/10 text-amber-400 hover:text-white flex items-center text-sm  justify-center gap-3 px-3.5 py-2.5 rounded-xl w-full text-center  transition-all duration-150  bg-amber-500/10 border border-amber-500/20 mt-4"
          }
        >
          View History
        </Link>

        <Button onClick={() => mutate()} className="common-btn w-full">
          Logout <Plug2 />
        </Button>
      </div>
    </aside>
  );
};

export default SideMenu;
