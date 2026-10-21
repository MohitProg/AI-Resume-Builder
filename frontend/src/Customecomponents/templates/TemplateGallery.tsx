import React, { useState } from "react";
import { RESUME_TEMPLATES, type ResumeTemplate } from "./templateData";
import { TemplateCard } from "./TemplateCard";
import { Sparkles, CheckCircle2, Plus } from "lucide-react";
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

  const dbTemplates: ResumeTemplate[] = (dbData?.data || []).map((t: any) => ({
    id: t._id || t.id,
    name: t.name,
    category: t.category,
    badge: t.badge || "User Custom · Saved in DB",
    atsScore: t.atsScore || 98,
    description: t.description,
    recommendedFor: t.recommendedFor || "Custom job roles",
    accentColor: t.accentColor || "#d97706",
    secondaryColor: t.secondaryColor || "#78350f",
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
    <div className="space-y-4 sm:space-y-6 w-full min-w-0 max-w-full">
      {/* Header bar & actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4 pb-4 border-b border-[#2e261f]">
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="w-5 h-5 rounded-md bg-amber-500/20 text-amber-400 flex items-center justify-center text-xs flex-shrink-0">
              <Sparkles size={12} />
            </span>
            <h2 className="text-base sm:text-lg font-semibold text-stone-100">
              Browse & Create Resume Templates
            </h2>
          </div>
          <p className="text-xs text-stone-400 break-words">
            Selected: <span className="text-amber-400 font-semibold">{activeTemplate?.name}</span> · Templates saved in your database are automatically loaded below.
          </p>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto flex-shrink-0">
          <Button
            type="button"
            onClick={() => setIsCreateModalOpen(true)}
            className="common-btn text-xs py-2 h-9 w-full md:w-auto"
          >
            <Plus size={13} /> Create Your Own Template
          </Button>
        </div>
      </div>

      {/* Category filter pills */}
      <div className="flex items-center gap-1.5 flex-wrap">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilterCategory(cat)}
            className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${filterCategory === cat
                ? "bg-amber-500 text-stone-950 font-semibold shadow-sm"
                : "bg-[#201a14] text-stone-400 hover:text-stone-200 hover:bg-[#28211a] border border-[#2e261f]"
              }`}
          >
            {cat} {cat === "Custom" && dbTemplates.length > 0 && `(${dbTemplates.length})`}
          </button>
        ))}
      </div>

      {/* Grid of Templates */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-5 [&>*]:min-w-0">
        {filteredTemplates.map((template) => (
          <TemplateCard
            key={template.id}
            template={template}
            isSelected={template.id === selectedTemplateId}
            onSelect={onSelectTemplate}
          />
        ))}
      </div>

      {/* Optional bottom proceed bar */}
      {showProceedButton && onProceed && (
        <div className="sticky bottom-2 sm:bottom-4 z-20 flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 sm:p-4 bg-[#1f1914] border border-amber-500/30 rounded-xl sm:rounded-2xl shadow-xl shadow-black/40">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center flex-shrink-0">
              <CheckCircle2 size={16} />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-stone-400">Currently Selected</p>
              <p className="text-sm font-semibold text-stone-100 truncate">{activeTemplate?.name}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onProceed}
            className="common-btn w-full sm:w-auto flex-shrink-0 justify-center"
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