import React from "react";
import type { ResumeTemplate } from "./templateData";
import { Check, ShieldCheck } from "lucide-react";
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
      className={`group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border transition-all duration-200 ${
        isSelected
          ? "border-primary/65 bg-surface shadow-md ring-1 ring-primary/35"
          : "border-line bg-surface hover:border-primary/35 hover:bg-elevated"
      }`}
    >
      {/* Top Banner / Selection Indicator */}
      <div className="flex items-center justify-between gap-2 border-b border-line bg-tint/[0.02] px-3.5 py-2.5">
        <div className="flex min-w-0 items-center gap-1.5">
          <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-accent-text">
            {template.category}
          </span>
          <span className="text-fainter">·</span>
          <span className="inline-flex shrink-0 items-center gap-1 text-[10px] font-medium text-success-text">
            <ShieldCheck size={11} /> {template.atsScore}% ATS
          </span>
        </div>

        {isSelected ? (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-primary/35 bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-accent-text">
            <Check size={10} /> Selected
          </span>
        ) : (
          <span className="shrink-0 text-[10px] text-fainter transition-colors group-hover:text-accent-text">
            Click to select
          </span>
        )}
      </div>

      {/* Template Preview */}
      <div className="border-b border-line bg-inset p-4">
        <div className="flex min-h-[150px] w-full select-none flex-col justify-between rounded-lg bg-white p-3.5 text-[8px] leading-tight text-slate-900 shadow-sm">
          {/* Header */}
          <div className="border-b pb-2" style={{ borderColor: template.accentColor }}>
            <div className="flex items-start justify-between gap-2">
              <span
                className="text-[12px] font-bold tracking-tight"
                style={{
                  color: template.accentColor,
                  fontFamily: template.fontHeading,
                }}
              >
                ALEX MORGAN
              </span>
              <span className="text-[7px] text-slate-500">San Francisco, CA</span>
            </div>
            <p className="mt-0.5 text-[7px] text-slate-600">
              Senior Software Engineer · alex.morgan@example.com · +1 555-0192
            </p>
          </div>

          {/* Summary */}
          <div className="my-2">
            <div
              className="mb-1 flex items-center justify-between text-[7.5px] font-bold uppercase tracking-wider"
              style={{ color: template.accentColor }}
            >
              <span>SUMMARY</span>
              <span
                className="h-px flex-1 ml-2"
                style={{ backgroundColor: `${template.accentColor}55` }}
              />
            </div>
            <div className="space-y-1">
              <div className="h-1 w-[92%] rounded bg-slate-300" />
              <div className="h-1 w-[78%] rounded bg-slate-200" />
            </div>
          </div>

          {/* Experience */}
          <div>
            <div
              className="mb-1 flex items-center justify-between text-[7.5px] font-bold uppercase tracking-wider"
              style={{ color: template.accentColor }}
            >
              <span>EXPERIENCE</span>
              <span
                className="ml-2 h-px flex-1"
                style={{ backgroundColor: `${template.accentColor}55` }}
              />
            </div>
            <div className="flex justify-between text-[7.5px] font-semibold text-slate-800">
              <span>Senior Software Engineer — Acme Corp</span>
              <span className="shrink-0 text-[6.5px] text-slate-500">
                2022 – Present
              </span>
            </div>
            <p className="mt-0.5 line-clamp-1 text-[7px] text-slate-600">
              • Engineered microservices reducing API latency by 42%
            </p>
          </div>

          {/* Skills */}
          <div className="mt-2 border-t border-slate-200 pt-1.5">
            <div
              className="mb-1 text-[7.5px] font-bold uppercase tracking-wider"
              style={{ color: template.accentColor }}
            >
              TECHNICAL SKILLS
            </div>
            <div className="flex flex-wrap gap-1">
              {["TypeScript", "React", "Node.js", "Docker", "AWS"].map((s) => (
                <span
                  key={s}
                  className="rounded px-1.5 py-0.5 text-[6.5px] font-medium"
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
      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="mb-1.5 flex items-start justify-between gap-2">
            <h3 className="text-[14px] font-semibold text-ink transition-colors group-hover:text-accent-text-soft">
              {template.name}
            </h3>
            <span className="shrink-0 rounded-md border border-line-2 bg-tint/[0.035] px-2 py-0.5 font-mono text-[9.5px] text-muted-text">
              {template.badge.split("·")[0].trim()}
            </span>
          </div>

          <p className="mb-3 text-[12px] leading-relaxed text-muted-text">
            {template.description}
          </p>

          {!compact && (
            <div className="mb-3">
              <span className="mb-1.5 block text-[9.5px] font-semibold uppercase tracking-[0.12em] text-faint">
                Recommended for
              </span>
              <p className="rounded-lg border border-primary/20 bg-primary/[0.08] px-2.5 py-1.5 text-[11px] leading-snug text-accent-text-soft/90">
                {template.recommendedFor}
              </p>
            </div>
          )}

          {!compact && (
            <div className="mb-4 space-y-1">
              {template.features.slice(0, 3).map((feat, i) => (
                <div
                  key={i}
                  className="flex items-start gap-1.5 text-[11px] text-muted-text"
                >
                  <span className="mt-[5px] h-1 w-1 shrink-0 rounded-full bg-primary" />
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
          className={`h-9 w-full rounded-xl text-[12px] font-semibold transition-colors ${
            isSelected
              ? "bg-primary text-on-accent hover:bg-primary-hover active:bg-primary-active"
              : "border border-line-2 bg-tint/[0.05] text-ink-2 hover:border-primary/50 hover:bg-primary-hover hover:text-on-accent"
          }`}
        >
          {isSelected ? "Currently Selected" : "Use This Template"}
        </Button>
      </div>
    </div>
  );
};
