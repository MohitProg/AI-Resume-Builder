import React, { useEffect, useState } from "react";

import { CircleSlash, Plus } from "lucide-react";

import { Link } from "react-router-dom";
import { GetResumeHistory } from "@/api/resume";
import { useQuery } from "@tanstack/react-query";
import type { ResumeHistory } from "@/types/interface";

import { ResumeBar } from "@/Customecomponents/ResumeBar";
import CustomSpinner from "@/Customecomponents/CustomSpinner";

export default function ResumeHistory() {
  const { isPending, isSuccess, data, isError } = useQuery({
    queryKey: ["resumeHistory"],
    queryFn: GetResumeHistory,
  });

  return (
    <div className="min-h-screen w-full bg-[#111113] text-white">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-150 h-65 bg-amber-500/[0.04] rounded-full blur-[120px]" />
      </div>

      <div className="relative lg:max-w-5xl  px-3 py-5  mx-auto lg:px-6 lg:py-10">
        {/* Header */}
        <div className="flex flex-col  justify-between mb-8">
          <div className="flex items-center gap-2 mb-5">
            <div className="w-7 h-7 rounded-lg bg-amber-400 flex items-center justify-center text-black text-xs font-bold shadow-lg shadow-amber-400/25">
              ✦
            </div>

            <span className="font-bold text-sm tracking-tight text-white/50">
              ResumeAI
            </span>
          </div>

          <div className="flex flex-col   lg:justify-between lg:flex-row-reverse  gap-3">
            <Link
              to="/new-resume"
              className="common-btn lg:py-5 lg:h-3 flex items-center justify-center gap-4 text-center"
            >
              <Plus size={13} /> New Resume
            </Link>
            <div>
              <h1 className=" text-md lg:text-xl font-bold tracking-tight text-white mb-0.5">
                Recent Resumes
              </h1>
              <p className="text-white/30 text-xs">
                {data?.data?.length} resumes created
              </p>
            </div>
          </div>
        </div>

        {/* Table header */}
        <div className="grid grid-cols-[1fr_auto_auto] gap-4 px-4 mb-2">
          <span className="text-[10px] uppercase tracking-widest text-white/20 font-medium">
            Resume
          </span>
          <span className="text-[10px] uppercase tracking-widest text-white/20 font-medium w-24 text-center">
            Status
          </span>
          <span className="text-[10px] uppercase tracking-widest text-white/20 font-medium w-6" />
        </div>

        {/* Rows */}
        <div className="flex flex-col gap-2">
          {isPending && (
            <div className="flex flex-col items-center gap-4 py-10">
              <CustomSpinner size="20" />
              <p className="text-sm text-white/40">Loading resumes…</p>
            </div>
          )}

          {data &&
            data?.data?.map((resume: ResumeHistory) => (
              <ResumeBar key={resume.id} resume={resume} />
            ))}

          {data && data?.data?.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-black/50">
                <CircleSlash className="text-gray-500" />
              </div>
              <h3 className="text-sm font-semibold text-gray-900">
                No data found
              </h3>
              <p className="mt-1 text-xs lg:text-sm text-gray-500">
                There's nothing here yet. Try adjusting your filters or check
                back later.
              </p>
            </div>
          )}

          {isError && (
            <div className="flex flex-col items-center gap-4 py-10">
              <p className="text-sm text-red-400/80">Failed to load resumes.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
