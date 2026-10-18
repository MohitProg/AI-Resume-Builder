import React, { useState } from "react";
import {
  VERIFIED_AI_MODELS,
  type AiModelOption,
  getSelectedAiModel,
} from "./modelConfig";
import { Sparkles, Check, ChevronDown, Cpu, ShieldCheck, Zap } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface AiModelSelectorProps {
  selectedModelId: string;
  onSelectModel: (model: AiModelOption) => void;
  variant?: "dropdown" | "panel";
}

export const AiModelSelector: React.FC<AiModelSelectorProps> = ({
  selectedModelId,
  onSelectModel,
  variant = "dropdown",
}) => {
  const currentModel = getSelectedAiModel(selectedModelId);

  if (variant === "panel") {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Cpu size={14} className="text-amber-400" />
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-200">
              Select AI Model
            </span>
          </div>
          <span className="text-[10px] text-amber-400/80 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full">
            All Verified Free Access
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {VERIFIED_AI_MODELS.map((model) => {
            const isSelected = model.id === currentModel.id;
            return (
              <div
                key={model.id}
                onClick={() => onSelectModel(model)}
                className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                  isSelected
                    ? "bg-[#28211a] border-amber-500 ring-1 ring-amber-500/40"
                    : "bg-[#1a1612] border-[#2e261f] hover:border-amber-500/30 hover:bg-[#201a14]"
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-semibold text-stone-100 flex items-center gap-1.5">
                    {model.name}
                    {isSelected && <Check size={12} className="text-amber-400" />}
                  </span>
                  <span className="text-[9px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded">
                    Free
                  </span>
                </div>
                <p className="text-[11px] text-stone-400 line-clamp-2 mb-1.5">
                  {model.intendedUse}
                </p>
                <div className="flex items-center gap-2 text-[10px] text-stone-500 font-mono">
                  <span>⚡ {model.speed}</span>
                  <span>·</span>
                  <span>{model.provider}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#201a14] border border-[#3a2e24] hover:border-amber-500/40 text-stone-200 text-xs font-medium transition-colors"
        >
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <Cpu size={13} className="text-amber-400" />
          <span className="font-semibold text-stone-100">{currentModel.name}</span>
          <span className="text-[10px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.2 rounded font-sans">
            Free
          </span>
          <ChevronDown size={12} className="text-stone-400" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-80 bg-[#1c1813] border border-[#3e3227] text-stone-200 p-2 rounded-2xl shadow-2xl z-50 space-y-1"
      >
        <div className="px-2.5 py-1.5 border-b border-[#2e261f]">
          <p className="text-[11px] font-semibold text-stone-300">Choose AI Model for Enhancement</p>
          <p className="text-[10px] text-stone-500">Verified models under Google AI free tier</p>
        </div>

        {VERIFIED_AI_MODELS.map((model) => {
          const isSelected = model.id === currentModel.id;
          return (
            <DropdownMenuItem
              key={model.id}
              onClick={() => onSelectModel(model)}
              className={`p-2.5 rounded-xl cursor-pointer text-left focus:bg-[#28211a] focus:text-stone-100 transition-colors ${
                isSelected ? "bg-[#28211a] border border-amber-500/30" : ""
              }`}
            >
              <div className="w-full">
                <div className="flex items-center justify-between mb-0.5">
                  <span className="text-xs font-semibold text-stone-100 flex items-center gap-1.5">
                    {model.name}
                    {isSelected && <Check size={12} className="text-amber-400" />}
                  </span>
                  <span className="text-[9px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.2 rounded">
                    Free
                  </span>
                </div>
                <p className="text-[10px] text-stone-400 leading-snug mb-1">
                  {model.intendedUse}
                </p>
                <div className="flex items-center gap-2 text-[9px] text-stone-500">
                  <span>⚡ {model.speed}</span>
                  <span>·</span>
                  <span className="text-amber-400/80">{model.badge}</span>
                </div>
              </div>
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
