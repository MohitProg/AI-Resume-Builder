import React, { useState } from "react";
import { X, Sparkles, Plus, Palette } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FloatField, FloatTextarea } from "../components";
import { CreateCustomTemplateApi } from "@/api/template";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import type { ResumeTemplate } from "./templateData";

interface CreateTemplateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: (newTemplate: ResumeTemplate) => void;
}

export const CreateTemplateModal: React.FC<CreateTemplateModalProps> = ({
  isOpen,
  onClose,
  onCreated,
}) => {
  const queryClient = useQueryClient();

  const [form, setForm] = useState({
    name: "",
    category: "General" as "General" | "Tech" | "Executive" | "Creative" | "Academic",
    description: "",
    recommendedFor: "",
    accentColor: "#d97706",
    fontHeading: "Inter, sans-serif",
    fontBody: "Inter, sans-serif",
    aiPromptInstructions: `Use the custom template design:
- Layout: Clean, single-column ATS resume layout.
- Colors: Main text #1a1a1a, Accent color [ACCENT_COLOR] for major section titles and dividing rules (1.5px solid [ACCENT_COLOR]).
- Typography: Clean sans-serif with 11px body text and 1.35 line height.
- Section Spacing: 14px between sections, 6px between items.
- Structure: Clear standard section titles (EXPERIENCE, EDUCATION, SKILLS, PROJECTS).`,
  });

  const { mutate, isPending } = useMutation({
    mutationFn: CreateCustomTemplateApi,
    onSuccess: (res) => {
      if (res?.success) {
        toast.success("Custom template saved to database!");
        queryClient.invalidateQueries({ queryKey: ["dbTemplates"] });
        const createdTmpl: ResumeTemplate = {
          ...res.data,
          id: res.data._id || res.data.id,
        };
        onCreated(createdTmpl);
        onClose();
      }
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || "Failed to save template to database.");
    },
  });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.description.trim() || !form.aiPromptInstructions.trim()) {
      toast.error("Please fill in template name, description, and styling instructions.");
      return;
    }

    const styledInstructions = form.aiPromptInstructions.replace(
      /\[ACCENT_COLOR\]/g,
      form.accentColor
    );

    mutate({
      name: form.name.trim(),
      category: form.category,
      badge: "User Custom · Saved in DB",
      atsScore: 99,
      description: form.description.trim(),
      recommendedFor: form.recommendedFor.trim() || "Custom job roles & specific industries",
      accentColor: form.accentColor,
      secondaryColor: "#78350f",
      fontHeading: form.fontHeading,
      fontBody: form.fontBody,
      features: [
        "Saved in your personal database",
        "Custom ATS-optimized layout",
        "Unique styling instructions",
      ],
      aiPromptInstructions: styledInstructions,
    });
  };

  const presetColors = ["#d97706", "#b45309", "#3e2723", "#0f766e", "#1e3a8a", "#4c1d95", "#831843"];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/80 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl bg-[#1c1813] border border-[#3e3227] rounded-xl sm:rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[94dvh] sm:max-h-[90dvh]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-3.5 sm:px-5 py-3 sm:py-4 border-b border-[#2e261f] bg-[#14110e]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center flex-shrink-0">
              <Sparkles size={16} />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-semibold text-stone-100 truncate">
                Create Your Own Resume Template
              </h2>
              <p className="text-[11px] sm:text-xs text-stone-400 line-clamp-2 sm:line-clamp-none">
                Design custom layout rules and save them directly to your database
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 sm:w-8 sm:h-8 flex-shrink-0 rounded-lg flex items-center justify-center text-stone-400 hover:text-stone-100 hover:bg-[#28211a] transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Form Body */}
        <form
          onSubmit={handleSubmit}
          className="p-3.5 sm:p-5 overflow-y-auto flex-1 min-h-0 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FloatField
              id="tmplName"
              name="tmplName"
              label="Template Name"
              value={form.name}
              onChange={(v) => setForm({ ...form, name: v })}
            />

            {/* Category Select */}
            <div className="space-y-1 min-w-0">
              <label className="text-xs font-medium text-stone-400 block">
                Category
              </label>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value as any })
                }
                className="w-full min-w-0 bg-[#15120e] border border-[#332920] rounded-xl px-3 py-2.5 text-base sm:text-xs text-stone-200 focus:border-amber-500 focus:outline-none"
              >
                <option value="General">General / Professional</option>
                <option value="Tech">Tech & Engineering</option>
                <option value="Executive">Executive & Leadership</option>
                <option value="Creative">Creative & Design</option>
                <option value="Academic">Academic & Research</option>
              </select>
            </div>
          </div>

          <FloatField
            id="tmplDesc"
            name="tmplDesc"
            label="Short Description"
            value={form.description}
            onChange={(v) => setForm({ ...form, description: v })}
          />

          <FloatField
            id="tmplRecommended"
            name="tmplRecommended"
            label="Recommended For (Roles or Industries)"
            value={form.recommendedFor}
            onChange={(v) => setForm({ ...form, recommendedFor: v })}
          />

          {/* Accent Color Presets */}
          <div className="space-y-2 p-3 rounded-xl bg-[#15120e] border border-[#2a221a]">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <label className="text-xs font-medium text-stone-300 flex items-center gap-1.5">
                <Palette size={13} className="text-amber-400" /> Choose Accent Color:
              </label>
              <span className="text-xs font-mono text-stone-400">{form.accentColor}</span>
            </div>
            <div className="flex items-center gap-2.5 sm:gap-2 flex-wrap">
              {presetColors.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setForm({ ...form, accentColor: color })}
                  aria-label={`Use accent color ${color}`}
                  className={`w-8 h-8 sm:w-7 sm:h-7 rounded-lg transition-transform ${form.accentColor === color ? "scale-110 ring-2 ring-white" : ""
                    }`}
                  style={{ backgroundColor: color }}
                />
              ))}
              <input
                type="color"
                value={form.accentColor}
                onChange={(e) => setForm({ ...form, accentColor: e.target.value })}
                className="w-8 h-8 sm:w-7 sm:h-7 rounded-lg cursor-pointer bg-transparent border-0"
                title="Custom color"
              />
            </div>
          </div>

          {/* AI Prompt Instructions */}
          <div className="space-y-1">
            <label className="text-xs font-medium text-stone-300 block">
              AI Design & CSS Formatting Instructions (Saved in DB):
            </label>
            <FloatTextarea
              id="tmplAiInstructions"
              name="tmplAiInstructions"
              label="Design instructions for Gemini to format the HTML/PDF"
              rows={6}
              value={form.aiPromptInstructions}
              onChange={(v) => setForm({ ...form, aiPromptInstructions: v })}
            />
            <p className="text-[10px] text-stone-500">
              Tip: Specify line heights, section heading styles, font weights, and color accents.
            </p>
          </div>

          {/* Actions */}
          <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 pt-3 border-t border-[#2e261f]">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="secondary-btn w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isPending}
              className="common-btn w-full sm:w-auto"
            >
              <Plus size={14} />
              {isPending ? "Saving to Database..." : "Save Template to Database"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};