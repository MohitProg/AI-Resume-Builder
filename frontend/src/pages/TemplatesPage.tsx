import React, { useState, useEffect } from "react";
import { TemplateGallery } from "@/Customecomponents/templates/TemplateGallery";
import {
  RESUME_TEMPLATES,
  DEFAULT_TEMPLATE_ID,
  type ResumeTemplate,
} from "@/Customecomponents/templates/templateData";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Plus } from "lucide-react";
import { Link } from "react-router-dom";

export default function TemplatesPage() {
  const navigate = useNavigate();
  const [selectedId, setSelectedId] = useState<string>(() => {
    return localStorage.getItem("resume_selected_template") || DEFAULT_TEMPLATE_ID;
  });

  const handleSelectTemplate = (template: ResumeTemplate) => {
    setSelectedId(template.id);
    localStorage.setItem("resume_selected_template", template.id);
  };

  const handleCreateWithTemplate = () => {
    navigate("/new-resume");
  };

  return (
    <div className="min-h-screen min-h-[100dvh] w-full max-w-full overflow-x-hidden bg-[#14110e] text-[#f9f6f0] px-3 py-4 min-[420px]:p-4 sm:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto space-y-4 sm:space-y-6 min-w-0">
        {/* Navigation Breadcrumb / Top Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4 pb-4 border-b border-[#2e261f]">
          <div className="space-y-1 min-w-0">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs text-amber-400 hover:text-amber-300 transition-colors mb-1 py-1"
            >
              <ArrowLeft size={13} /> Back to Dashboard
            </Link>
            <h1 className="text-lg min-[420px]:text-xl sm:text-2xl font-bold tracking-tight text-stone-100 break-words">
              Resume Templates Gallery
            </h1>
            <p className="text-xs sm:text-sm text-stone-400 max-w-2xl">
              Choose an ATS-friendly layout designed for your industry. Select a template and start building.
            </p>
          </div>

          <button
            type="button"
            onClick={handleCreateWithTemplate}
            className="common-btn w-full md:w-auto flex-shrink-0 justify-center whitespace-normal md:whitespace-nowrap"
          >
            <Plus size={14} /> Start Resume with Selected
          </button>
        </div>

        {/* Gallery */}
        <div className="min-w-0">
          <TemplateGallery
            selectedTemplateId={selectedId}
            onSelectTemplate={handleSelectTemplate}
            onProceed={handleCreateWithTemplate}
            showProceedButton={true}
          />
        </div>
      </div>
    </div>
  );
}