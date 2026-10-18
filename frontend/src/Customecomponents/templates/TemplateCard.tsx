import React from "react";
import type { ResumeTemplate } from "./templateData";
import { Check, Sparkles, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

interface TemplateCardProps {
  template: ResumeTemplate;
  isSelected: boolean;
  onSelect: (template: ResumeTemplate) => void;
  compact?: boolean;
}

export const TemplateCard: React.FC<TemplateCardProps> = ({
  template,
  isSelected,
  onSelect,
  compact = false,
}) => {
  return (
    <div
      onClick={() => onSelect(template)}
      className={`group relative flex flex-col rounded-2xl border transition-all duration-200 cursor-pointer overflow-hidden ${
        isSelected
          ? "border-amber-500 bg-[#241e17] shadow-lg shadow-amber-500/10 ring-1 ring-amber-500/50"
          : "border-[#2e261f] bg-[#1a1612] hover:border-amber-500/40 hover:bg-[#201a14]"
      }`}
    >
      {/* Top Banner / Selection Indicator */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#2e261f] bg-[#14110e]/60">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-400/90">
            {template.category}
          </span>
          <span className="text-stone-600">·</span>
          <span className="inline-flex items-center gap-1 text-[10px] font-medium text-emerald-400">
            <ShieldCheck size={11} /> {template.atsScore}% ATS
          </span>
        </div>

        {isSelected ? (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-400 bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 rounded-full">
            <Check size={11} /> Active
          </span>
        ) : (
          <span className="text-[11px] text-stone-500 group-hover:text-amber-300 transition-colors">
            Click to select
          </span>
        )}
      </div>

      {/* Visual Template Mockup Preview */}
      <div className="p-4 bg-[#120f0c] border-b border-[#2e261f]">
        <div className="w-full bg-[#fcfaf7] text-stone-900 rounded-lg p-3.5 shadow-sm text-[8px] leading-tight font-sans min-h-[140px] flex flex-col justify-between select-none">
          {/* Header */}
          <div className="border-b pb-1.5" style={{ borderColor: template.accentColor }}>
            <div className="flex items-center justify-between">
              <span
                className="font-bold text-[11px] tracking-tight"
                style={{
                  color: template.accentColor,
                  fontFamily: template.fontHeading,
                }}
              >
                ALEX MORGAN
              </span>
              <span className="text-[7px] text-stone-500">San Francisco, CA</span>
            </div>
            <p className="text-[7px] text-stone-600 mt-0.5">
              Senior Software Engineer · alex.morgan@example.com · +1 555-0192
            </p>
          </div>

          {/* Section 1: Experience */}
          <div className="my-1.5">
            <div
              className="font-bold text-[8px] uppercase tracking-wider mb-1 flex items-center justify-between"
              style={{ color: template.accentColor }}
            >
              <span>EXPERIENCE</span>
              <span className="w-16 h-[1px]" style={{ backgroundColor: template.accentColor }} />
            </div>
            <div className="flex justify-between font-semibold text-[7.5px] text-stone-800">
              <span>Lead Developer — Acme Corp</span>
              <span className="text-stone-500 text-[6.5px]">2022 – Present</span>
            </div>
            <p className="text-stone-600 text-[7px] line-clamp-1 mt-0.5">
              • Engineered microservices infrastructure reducing latency by 35%
            </p>
          </div>

          {/* Section 2: Skills */}
          <div className="pt-1 border-t border-stone-200">
            <div
              className="font-bold text-[7.5px] uppercase tracking-wider mb-0.5"
              style={{ color: template.accentColor }}
            >
              TECHNICAL SKILLS
            </div>
            <div className="flex flex-wrap gap-1">
              {["TypeScript", "React", "Node.js", "Docker", "AWS"].map((s) => (
                <span
                  key={s}
                  className="px-1.5 py-0.2 rounded text-[6.5px] font-medium"
                  style={{
                    backgroundColor: `${template.accentColor}15`,
                    color: template.accentColor,
                  }}
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Template Info Content */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-2 mb-1.5">
            <h3 className="font-semibold text-sm text-stone-100 group-hover:text-amber-300 transition-colors">
              {template.name}
            </h3>
            <span className="text-[10px] text-stone-400 font-mono bg-[#28211a] px-2 py-0.5 rounded border border-[#3e3227]">
              {template.badge.split("·")[0].trim()}
            </span>
          </div>

          <p className="text-xs text-stone-400 leading-relaxed mb-3">
            {template.description}
          </p>

          {!compact && (
            <div className="mb-4">
              <span className="text-[10px] font-semibold text-stone-500 uppercase tracking-wider block mb-1.5">
                Recommended for
              </span>
              <p className="text-[11px] text-amber-200/80 bg-amber-500/5 border border-amber-500/15 rounded-lg px-2.5 py-1.5 leading-snug">
                {template.recommendedFor}
              </p>
            </div>
          )}

          {!compact && (
            <div className="space-y-1 mb-4">
              {template.features.slice(0, 3).map((feat, i) => (
                <div key={i} className="flex items-center gap-1.5 text-[11px] text-stone-400">
                  <span className="text-amber-400 font-bold">•</span>
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Action Button */}
        <Button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelect(template);
          }}
          className={`w-full text-xs font-semibold rounded-xl py-2.5 transition-colors ${
            isSelected
              ? "bg-amber-500 text-stone-950 hover:bg-amber-400"
              : "bg-[#28211a] text-stone-300 hover:bg-amber-500 hover:text-stone-950 border border-[#3e3227]"
          }`}
        >
          {isSelected ? "Currently Selected" : "Use This Template"}
        </Button>
      </div>
    </div>
  );
};
