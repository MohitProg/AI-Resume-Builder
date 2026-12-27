import React, { useState } from "react";
import { z } from "zod";
import { X, Sparkles, Plus, Palette } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FloatField, FloatTextarea } from "../components";
import CustomErrorMessage from "../CustomErrorMessage";
import { CreateCustomTemplateApi } from "@/api/template";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import axios from "axios";
import type { ResumeTemplate } from "./templateData";
import { zodIssuesToFieldErrors } from "@/lib/resumeValidation";

interface CreateTemplateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: (newTemplate: ResumeTemplate) => void;
}

const DEFAULT_INSTRUCTIONS = `Use the custom template design:
- Layout: Clean, single-column ATS resume layout.
- Colors: Main text #1a1a1a, Accent color [ACCENT_COLOR] for major section titles and dividing rules (1.5px solid [ACCENT_COLOR]).
- Typography: Clean sans-serif with 11px body text and 1.35 line height.
- Section Spacing: 14px between sections, 6px between items.
- Structure: Clear standard section titles (EXPERIENCE, EDUCATION, SKILLS, PROJECTS).`;

const createTemplateFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Template name must be at least 3 characters")
    .max(80, "Template name must be 80 characters or fewer"),
  category: z.enum(["General", "Tech", "Executive", "Creative", "Academic"]),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(500, "Description must be 500 characters or fewer"),
  recommendedFor: z
    .string()
    .trim()
    .max(200, "Recommended for must be 200 characters or fewer"),
  accentColor: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, "Choose a valid 6-digit hex color like #2563eb"),
  fontHeading: z.string().trim().max(100),
  fontBody: z.string().trim().max(100),
  aiPromptInstructions: z
    .string()
    .trim()
    .min(20, "Design instructions must be at least 20 characters")
    .max(8000, "Design instructions must be 8000 characters or fewer"),
});

type TemplateForm = z.infer<typeof createTemplateFormSchema>;

const getInitialForm = (): TemplateForm => ({
  name: "",
  category: "General",
  description: "",
  recommendedFor: "",
  accentColor: "#2563eb",
  fontHeading: "Inter, sans-serif",
  fontBody: "Inter, sans-serif",
  aiPromptInstructions: DEFAULT_INSTRUCTIONS,
});

export const CreateTemplateModal: React.FC<CreateTemplateModalProps> = ({
  isOpen,
  onClose,
  onCreated,
}) => {
  const queryClient = useQueryClient();

  const [form, setForm] = useState<TemplateForm>(getInitialForm);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const [serverErrors, setServerErrors] = useState<Record<string, string>>({});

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
        setForm(getInitialForm());
        setTouched({});
        setSubmitted(false);
        setServerErrors({});
        onClose();
      }
    },
    onError: (err: unknown) => {
      let message = "Failed to save template to database.";
      if (axios.isAxiosError(err)) {
        const data = err.response?.data as
          | { message?: string; fieldErrors?: Record<string, string> }
          | undefined;
        if (data?.fieldErrors) {
          setServerErrors(data.fieldErrors);
        }
        message = data?.message || message;
      }
      toast.error(message);
    },
  });

  if (!isOpen) return null;

  const validation = createTemplateFormSchema.safeParse(form);
  const clientErrors = validation.success
    ? {}
    : zodIssuesToFieldErrors(validation.error.issues);

  const errorFor = (field: keyof TemplateForm) => {
    if (serverErrors[field]) return serverErrors[field];
    if (!submitted && !touched[field]) return undefined;
    return clientErrors[field];
  };

  const updateField = <K extends keyof TemplateForm>(
    field: K,
    value: TemplateForm[K],
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (serverErrors[field]) {
      setServerErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isPending) return;
    setSubmitted(true);
    setServerErrors({});

    const result = createTemplateFormSchema.safeParse(form);
    if (!result.success) {
      const errors = zodIssuesToFieldErrors(result.error.issues);
      toast.error(
        errors[Object.keys(errors)[0]] ||
          "Please fix the highlighted fields before saving.",
      );
      return;
    }

    const styledInstructions = result.data.aiPromptInstructions.replace(
      /\[ACCENT_COLOR\]/g,
      result.data.accentColor,
    );

    mutate({
      name: result.data.name,
      category: result.data.category,
      badge: "User Custom · Saved in DB",
      atsScore: 99,
      description: result.data.description,
      recommendedFor:
        result.data.recommendedFor || "Custom job roles & specific industries",
      accentColor: result.data.accentColor,
      secondaryColor: "#1e3a8a",
      fontHeading: result.data.fontHeading || "Inter, sans-serif",
      fontBody: result.data.fontBody || "Inter, sans-serif",
      features: [
        "Saved in your personal database",
        "Custom ATS-optimized layout",
        "Unique styling instructions",
      ],
      aiPromptInstructions: styledInstructions,
    });
  };

  const presetColors = [
    "#2563eb",
    "#1e3a8a",
    "#0f766e",
    "#334155",
    "#4338ca",
    "#4c1d95",
    "#0369a1",
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-2 backdrop-blur-sm dark:bg-slate-950/70 sm:p-4">
      <div className="relative flex max-h-[94dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-line-2 bg-surface shadow-2xl sm:max-h-[90dvh]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-line bg-field px-4 py-3.5 sm:px-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-blue-400/30 bg-blue-500/12 text-accent-text">
              <Sparkles size={15} />
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-[14px] font-semibold text-ink">
                Create Your Own Resume Template
              </h2>
              <p className="text-[11px] text-faint">
                Design custom layout rules and save them to your database
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={isPending}
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-text transition-colors hover:bg-tint/[0.065] hover:text-ink disabled:opacity-50"
          >
            <X size={16} />
          </button>
        </div>

        {/* Form Body */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="min-h-0 flex-1 space-y-3.5 overflow-y-auto p-4 sm:p-5"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <FloatField
                id="tmplName"
                name="tmplName"
                label="Template Name"
                value={form.name}
                onChange={(v) => updateField("name", v)}
                onBlur={() => setTouched((prev) => ({ ...prev, name: true }))}
                error={Boolean(errorFor("name"))}
                maxLength={80}
              />
              {errorFor("name") && (
                <CustomErrorMessage message={errorFor("name")!} />
              )}
            </div>

            {/* Category Select */}
            <div className="min-w-0 space-y-1.5">
              <label
                htmlFor="tmplCategory"
                className="block text-[11px] font-medium text-muted-text"
              >
                Category
              </label>
              <select
                id="tmplCategory"
                value={form.category}
                onChange={(e) =>
                  updateField("category", e.target.value as TemplateForm["category"])
                }
                className="field-base h-12 px-3 text-base sm:text-sm"
              >
                <option value="General">General / Professional</option>
                <option value="Tech">Tech & Engineering</option>
                <option value="Executive">Executive & Leadership</option>
                <option value="Creative">Creative & Design</option>
                <option value="Academic">Academic & Research</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <FloatField
              id="tmplDesc"
              name="tmplDesc"
              label="Short Description"
              value={form.description}
              onChange={(v) => updateField("description", v)}
              onBlur={() =>
                setTouched((prev) => ({ ...prev, description: true }))
              }
              error={Boolean(errorFor("description"))}
              maxLength={500}
            />
            {errorFor("description") && (
              <CustomErrorMessage message={errorFor("description")!} />
            )}
          </div>

          <div className="space-y-1">
            <FloatField
              id="tmplRecommended"
              name="tmplRecommended"
              label="Recommended For (optional)"
              value={form.recommendedFor}
              onChange={(v) => updateField("recommendedFor", v)}
              onBlur={() =>
                setTouched((prev) => ({ ...prev, recommendedFor: true }))
              }
              error={Boolean(errorFor("recommendedFor"))}
              maxLength={200}
            />
            {errorFor("recommendedFor") && (
              <CustomErrorMessage message={errorFor("recommendedFor")!} />
            )}
          </div>

          {/* Accent Color Presets */}
          <div className="space-y-2.5 rounded-xl border border-line bg-field p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="flex items-center gap-1.5 text-[12px] font-medium text-ink-3">
                <Palette size={13} className="text-accent-text" /> Choose Accent
                Color
              </label>
              <span className="font-mono text-[11px] text-muted-text">
                {form.accentColor}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {presetColors.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => updateField("accentColor", color)}
                  aria-label={`Use accent color ${color}`}
                  className={`h-7 w-7 rounded-lg transition-transform ${
                    form.accentColor === color
                      ? "scale-110 ring-2 ring-blue-500 ring-offset-2 ring-offset-field"
                      : ""
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
              <input
                type="color"
                value={form.accentColor}
                onChange={(e) => updateField("accentColor", e.target.value)}
                className="h-7 w-7 cursor-pointer rounded-lg border-0 bg-transparent"
                title="Custom color"
              />
            </div>
            {errorFor("accentColor") && (
              <CustomErrorMessage message={errorFor("accentColor")!} />
            )}
          </div>

          {/* AI Prompt Instructions */}
          <div className="space-y-1.5">
            <label
              htmlFor="tmplAiInstructions"
              className="block text-[12px] font-medium text-ink-3"
            >
              AI Design & CSS Formatting Instructions (Saved in DB)
            </label>
            <FloatTextarea
              id="tmplAiInstructions"
              name="tmplAiInstructions"
              label="Design instructions for Gemini to format the HTML/PDF"
              rows={6}
              value={form.aiPromptInstructions}
              onChange={(v) => updateField("aiPromptInstructions", v)}
              onBlur={() =>
                setTouched((prev) => ({ ...prev, aiPromptInstructions: true }))
              }
              error={Boolean(errorFor("aiPromptInstructions"))}
              maxLength={8000}
            />
            {errorFor("aiPromptInstructions") ? (
              <CustomErrorMessage message={errorFor("aiPromptInstructions")!} />
            ) : (
              <p className="text-[10px] text-faint">
                Tip: Specify line heights, section heading styles, font
                weights, and color accents.
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="flex flex-col-reverse justify-between gap-2 border-t border-line pt-3.5 sm:flex-row sm:items-center sm:gap-3">
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={onClose}
              className="secondary-btn h-10 w-full px-4 py-0 text-[12.5px] sm:w-auto"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isPending}
              className="common-btn h-10 w-full px-4 py-0 text-[12.5px] sm:w-auto"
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
