import React, { useState } from "react";
import { RESUME_TEMPLATES, type ResumeTemplate } from "./templateData";
import { TemplateCard } from "./TemplateCard";
import { Sparkles, CheckCircle2, Plus, LayoutGrid } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { GetDbTemplates } from "@/api/template";
import { CreateTemplateModal } from "./CreateTemplateModal";

interface TemplateGalleryProps {
  selectedTemplateId: string;
  onSelectTemplate: (template: ResumeTemplate) => void;
  onProceed?: () => void;
  showProceedButton?: boolean;
}

export const TemplateGallery: React.FC<TemplateGalleryProps> = ({
  selectedTemplateId,
  onSelectTemplate,
  onProceed,
  showProceedButton = false,
}) => {
  const [filterCategory, setFilterCategory] = useState<string>("All");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // Fetch saved templates from database
  const { data: dbData } = useQuery({
    queryKey: ["dbTemplates"],
    queryFn: GetDbTemplates,
    retry: 1,
  });

  // The API returns both seeded system templates and the user's own saved
  // templates. Seeded templates duplicate the built-in gallery below, so only
  // keep user-created templates (ones with a real owner).
  const dbTemplates: ResumeTemplate[] = (dbData?.data || [])
    .filter((t: any) => Boolean(t.userId) && t.isCustom !== false)
    .map((t: any) => ({
      id: t._id || t.id,
      name: t.name,
      category: t.category,
      badge: t.badge || "User Custom · Saved in DB",
      atsScore: t.atsScore || 98,
      description: t.description,
      recommendedFor: t.recommendedFor || "Custom job roles",
      accentColor: t.accentColor || "#1f4d3c",
      secondaryColor: t.secondaryColor || "#173e30",
      fontHeading: t.fontHeading || "Inter, sans-serif",
      fontBody: t.fontBody || "Inter, sans-serif",
      features: t.features || ["Custom ATS-optimized layout"],
      aiPromptInstructions: t.aiPromptInstructions,
    }));

  // Combine predefined templates with database templates
  const allTemplates: ResumeTemplate[] = [...dbTemplates, ...RESUME_TEMPLATES];

  const categories = ["All", "Tech", "Executive", "General", "Creative", "Academic", "Custom"];

  const filteredTemplates =
    filterCategory === "All"
      ? allTemplates
      : allTemplates.filter((t) => t.category === filterCategory);

  const activeTemplate =
    allTemplates.find((t) => t.id === selectedTemplateId) || allTemplates[0];

  return (
    <div className="w-full min-w-0 max-w-full space-y-4">
      {/* Sub header & actions */}
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Sparkles size={14} className="shrink-0 text-accent-text" />
            <h2 className="text-[15px] font-semibold text-ink">
              Browse Templates
            </h2>
          </div>
          <p className="mt-1 break-words text-[12px] text-muted-text">
            Selected:{" "}
            <span className="font-semibold text-accent-text">
              {activeTemplate?.name}
            </span>{" "}
            · Templates saved in your database load automatically.
          </p>
        </div>

        <Button
          type="button"
          onClick={() => setIsCreateModalOpen(true)}
          className="common-btn h-10 w-full px-4 py-0 text-[12px] md:w-auto"
        >
          <Plus size={13} /> Create Your Own Template
        </Button>
      </div>

      {/* Category filter pills */}
      <div className="flex flex-wrap items-center gap-1.5">
        {categories.map((cat) => {
          const active = filterCategory === cat;
          const count =
            cat === "Custom"
              ? dbTemplates.length
              : cat === "All"
                ? allTemplates.length
                : allTemplates.filter((t) => t.category === cat).length;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setFilterCategory(cat)}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-1.5 text-[12px] font-medium transition-all ${
                active
                  ? "border-primary bg-primary font-semibold text-on-accent shadow-sm"
                  : "border-line bg-tint/[0.03] text-muted-text hover:border-line-2 hover:bg-tint/[0.065] hover:text-ink-2"
              }`}
            >
              {cat}
              <span
                className={`rounded px-1 text-[10px] ${
                  active
                    ? "bg-white/20 text-white"
                    : "bg-tint/[0.065] text-faint"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Grid of Templates */}
      {filteredTemplates.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-line-2 bg-field px-4 py-14 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-primary/25 bg-primary/12 text-accent-text">
            <LayoutGrid size={19} />
          </div>
          <div>
            <p className="text-[13px] font-semibold text-ink">
              No templates in this category yet
            </p>
            <p className="mt-1 text-[12px] text-muted-text">
              Create your own custom template to see it here.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3 [&>*]:min-w-0">
          {filteredTemplates.map((template) => (
            <TemplateCard
              key={template.id}
              template={template}
              isSelected={template.id === selectedTemplateId}
              onSelect={onSelectTemplate}
            />
          ))}
        </div>
      )}

      {/* Sticky proceed bar */}
      {showProceedButton && onProceed && (
        <div className="sticky bottom-3 z-20 flex flex-col justify-between gap-3 rounded-2xl border border-primary/30 bg-elevated/95 p-3.5 shadow-2xl shadow-slate-950/40 backdrop-blur sm:flex-row sm:items-center">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-accent-text">
              <CheckCircle2 size={16} />
            </div>
            <div className="min-w-0">
              <p className="text-[10.5px] uppercase tracking-[0.1em] text-faint">
                Currently Selected
              </p>
              <p className="truncate text-[13px] font-semibold text-ink">
                {activeTemplate?.name}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onProceed}
            className="common-btn h-10 w-full shrink-0 justify-center px-4 py-0 text-[12.5px] sm:w-auto"
          >
            Continue with this Template →
          </button>
        </div>
      )}

      {/* Create Custom Template Modal */}
      <CreateTemplateModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCreated={(newTmpl) => {
          onSelectTemplate(newTmpl);
        }}
      />
    </div>
  );
};
