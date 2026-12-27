import React from "react";
import {
  VERIFIED_AI_MODELS,
  type AiModelOption,
  getSelectedAiModel,
} from "./modelConfig";
import { Check, ChevronDown, Cpu } from "lucide-react";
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
            <Cpu size={14} className="text-accent-text" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-2">
              Select AI Model
            </span>
          </div>
          <span className="rounded-full border border-blue-400/25 bg-blue-500/12 px-2 py-0.5 text-[10px] text-accent-text">
            All verified free
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {VERIFIED_AI_MODELS.map((model) => {
            const isSelected = model.id === currentModel.id;
            return (
              <div
                key={model.id}
                onClick={() => onSelectModel(model)}
                className={`cursor-pointer rounded-xl border p-3 text-left transition-all ${
                  isSelected
                    ? "border-blue-400/55 bg-blue-500/[0.11] ring-1 ring-blue-400/30"
                    : "border-line bg-tint/[0.03] hover:border-blue-400/40 hover:bg-tint/[0.06]"
                }`}
              >
                <div className="mb-1 flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-[12px] font-semibold text-ink">
                    {model.name}
                    {isSelected && <Check size={12} className="text-accent-text" />}
                  </span>
                  <span className="rounded border border-emerald-500/20 bg-emerald-500/10 px-1.5 py-0.5 text-[9px] font-semibold text-success">
                    Free
                  </span>
                </div>
                <p className="mb-1.5 line-clamp-2 text-[11px] text-muted-text">
                  {model.intendedUse}
                </p>
                <div className="flex items-center gap-2 font-mono text-[10px] text-faint">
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
      <DropdownMenuTrigger
        className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl border border-line-2 bg-tint/[0.04] px-3 text-[12px] font-medium text-ink-2 transition-colors hover:border-blue-400/45 hover:bg-tint/[0.08]"
      >
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
        <Cpu size={13} className="text-accent-text" />
        <span className="font-semibold text-ink">
          {currentModel.name}
        </span>
        <span className="rounded border border-emerald-500/20 bg-emerald-500/10 px-1.5 py-0.5 font-sans text-[9px] text-success">
          Free
        </span>
        <ChevronDown size={12} className="text-faint" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={6}
        className="z-50 w-[320px] max-w-[calc(100vw-24px)] space-y-0.5 rounded-2xl border border-line-2 bg-elevated p-1.5 text-ink-2 shadow-2xl"
      >
        <div className="border-b border-line px-2.5 py-2">
          <p className="text-[11.5px] font-semibold text-ink-2">
            Choose AI Model
          </p>
          <p className="text-[10px] text-faint">
            Verified models under the Google AI free tier
          </p>
        </div>

        {VERIFIED_AI_MODELS.map((model) => {
          const isSelected = model.id === currentModel.id;
          return (
            <DropdownMenuItem
              key={model.id}
              onClick={() => onSelectModel(model)}
              className={`cursor-pointer rounded-xl p-2.5 text-left transition-colors focus:bg-tint/[0.055] focus:text-ink ${
                isSelected ? "bg-blue-500/[0.12] ring-1 ring-inset ring-blue-400/30" : ""
              }`}
            >
              <div className="w-full">
                <div className="mb-0.5 flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-[12px] font-semibold text-ink">
                    {model.name}
                    {isSelected && <Check size={12} className="text-accent-text" />}
                  </span>
                  <span className="rounded border border-emerald-500/20 bg-emerald-500/10 px-1.5 py-0.5 text-[9px] font-semibold text-success">
                    Free
                  </span>
                </div>
                <p className="mb-1 text-[10.5px] leading-snug text-muted-text">
                  {model.intendedUse}
                </p>
                <div className="flex items-center gap-2 text-[9.5px] text-faint">
                  <span>⚡ {model.speed}</span>
                  <span>·</span>
                  <span className="text-accent-text/80">{model.badge}</span>
                </div>
              </div>
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
