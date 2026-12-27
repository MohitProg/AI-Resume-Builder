import { useState } from "react";
import { TemplateGallery } from "@/Customecomponents/templates/TemplateGallery";
import {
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
    <div className="min-h-full w-full max-w-full overflow-x-hidden bg-canvas px-3 py-5 text-ink sm:px-6 sm:py-7 lg:px-8">
      <div className="mx-auto w-full max-w-6xl min-w-0 space-y-5">
        {/* Top Bar */}
        <div className="flex flex-col justify-between gap-4 border-b border-line pb-5 md:flex-row md:items-end">
          <div className="min-w-0 space-y-1.5">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 text-[12px] text-muted-text transition-colors hover:text-accent-text"
            >
              <ArrowLeft size={13} /> Back to Dashboard
            </Link>
            <h1 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
              Resume Templates
            </h1>
            <p className="max-w-2xl text-[13px] leading-relaxed text-muted-text">
              Choose an ATS-friendly layout designed for your industry. Select a
              template and start building.
            </p>
          </div>

          <button
            type="button"
            onClick={handleCreateWithTemplate}
            className="common-btn h-10 w-full shrink-0 justify-center whitespace-normal px-4 py-0 text-[12.5px] md:w-auto md:whitespace-nowrap"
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
