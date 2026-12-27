import { useRef, useState } from "react";
import {
  AlertCircle,
  FileCheck2,
  FileText,
  Loader2,
  ScanSearch,
  Upload,
  X,
} from "lucide-react";
import {
  formatFileSize,
  getAtsJobFieldErrors,
  MAX_ATS_FILE_MB,
  validateAtsResumeFile,
} from "@/lib/atsValidation";
import type { AtsJobFields } from "@/lib/atsValidation";

export interface AtsAnalyzeSubmit {
  file: File;
  jobDescription: string;
  jobTitle: string;
}

interface AtsUploadPanelProps {
  onAnalyze: (input: AtsAnalyzeSubmit) => void;
  isPending: boolean;
  serverError?: string | null;
  serverFieldErrors?: Record<string, string>;
}

export default function AtsUploadPanel({
  onAnalyze,
  isPending,
  serverError,
  serverFieldErrors = {},
}: AtsUploadPanelProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [fields, setFields] = useState<AtsJobFields>({
    jobTitle: "",
    jobDescription: "",
  });
  const [touched, setTouched] = useState<{
    jobTitle?: boolean;
    jobDescription?: boolean;
  }>({});
  const [submitted, setSubmitted] = useState(false);

  const clientErrors = getAtsJobFieldErrors(fields);
  const titleError =
    (touched.jobTitle || submitted ? clientErrors.jobTitle : undefined) ||
    serverFieldErrors.jobTitle;
  const descriptionError =
    (touched.jobDescription || submitted ? clientErrors.jobDescription : undefined) ||
    serverFieldErrors.jobDescription;
  const visibleFileError = fileError || serverFieldErrors.resume;

  const applyFile = async (nextFile: File | null) => {
    setFileError(null);
    if (!nextFile) {
      setFile(null);
      return;
    }
    const error = await validateAtsResumeFile(nextFile);
    if (error) {
      setFile(null);
      setFileError(error);
      return;
    }
    setFile(nextFile);
  };

  const handleDrop = async (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    if (isPending) return;
    const dropped = event.dataTransfer?.files?.[0] || null;
    await applyFile(dropped);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (isPending) return;

    if (!file) {
      setFileError("Please choose a resume file to analyze (PDF or DOCX).");
    }

    const nextJobErrors = getAtsJobFieldErrors(fields);
    if (!file || Object.keys(nextJobErrors).length > 0) {
      return;
    }

    const fileCheck = await validateAtsResumeFile(file);
    if (fileCheck) {
      setFileError(fileCheck);
      return;
    }

    onAnalyze({
      file,
      jobTitle: fields.jobTitle.trim(),
      jobDescription: fields.jobDescription.trim(),
    });
  };

  return (
    <section className="surface-card overflow-hidden">
      <div className="flex items-start justify-between gap-3 border-b border-line px-4 py-4 sm:px-5">
        <div className="min-w-0">
          <span className="eyebrow text-accent-text">New analysis</span>
          <h2 className="mt-1 flex items-center gap-2 text-base font-bold tracking-tight text-ink">
            <ScanSearch size={17} className="text-accent-text" />
            Analyze your resume
          </h2>
          <p className="mt-1 text-[12px] leading-relaxed text-muted-text">
            Upload a PDF or DOCX and optionally add a job description for a
            tailored match.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 p-4 sm:p-5" noValidate>
        {/* File upload */}
        <div>
          <label
            htmlFor="ats-resume-file"
            className="mb-1.5 block text-[12px] font-semibold text-ink-2"
          >
            Resume file <span className="text-danger">*</span>
          </label>

          <input
            ref={inputRef}
            id="ats-resume-file"
            type="file"
            accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            className="sr-only"
            disabled={isPending}
            onChange={async (event) => {
              const selected = event.target.files?.[0] || null;
              await applyFile(selected);
              event.target.value = "";
            }}
          />

          {file ? (
            <div className="flex items-center gap-3 rounded-xl border border-blue-400/35 bg-blue-500/[0.09] p-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-400/30 bg-blue-500/12 text-accent-text">
                <FileCheck2 size={18} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12.5px] font-semibold text-ink">
                  {file.name}
                </p>
                <p className="mt-0.5 text-[11px] text-muted-text">
                  {file.name.toLowerCase().endsWith(".pdf") ? "PDF" : "DOCX"} ·{" "}
                  {formatFileSize(file.size)}
                </p>
              </div>
              <button
                type="button"
                disabled={isPending}
                onClick={() => {
                  setFile(null);
                  setFileError(null);
                  inputRef.current?.click();
                }}
                className="shrink-0 rounded-lg border border-line-2 bg-surface px-2.5 py-1.5 text-[11px] font-medium text-ink-2 transition-colors hover:border-blue-400/45 hover:text-accent-text disabled:opacity-50"
              >
                Change
              </button>
              <button
                type="button"
                aria-label="Remove selected file"
                disabled={isPending}
                onClick={() => setFile(null)}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-faint transition-colors hover:bg-red-500/10 hover:text-danger-soft disabled:opacity-50"
              >
                <X size={14} />
              </button>
            </div>
          ) : (
            <div
              role="button"
              tabIndex={0}
              onClick={() => !isPending && inputRef.current?.click()}
              onKeyDown={(event) => {
                if ((event.key === "Enter" || event.key === " ") && !isPending) {
                  event.preventDefault();
                  inputRef.current?.click();
                }
              }}
              onDragOver={(event) => {
                event.preventDefault();
                if (!isPending) setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              aria-invalid={Boolean(visibleFileError)}
              className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-7 text-center transition-all ${
                isDragging
                  ? "border-blue-500 bg-blue-500/12"
                  : visibleFileError
                    ? "border-red-500/50 bg-red-500/[0.04]"
                    : "border-line-2 bg-field hover:border-blue-400/50 hover:bg-blue-500/[0.06]"
              } ${isPending ? "pointer-events-none opacity-60" : ""}`}
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface text-accent-text shadow-sm">
                <Upload size={17} />
              </div>
              <div>
                <p className="text-[12.5px] font-semibold text-ink">
                  Drop your resume here or{" "}
                  <span className="text-accent-text underline underline-offset-2">
                    browse
                  </span>
                </p>
                <p className="mt-1 text-[11px] text-muted-text">
                  PDF or DOCX · up to {MAX_ATS_FILE_MB} MB · text-based files
                  only (not scanned images)
                </p>
              </div>
            </div>
          )}

          {visibleFileError && (
            <p
              role="alert"
              className="mt-1.5 flex items-start gap-1.5 text-[11.5px] font-medium text-danger-soft"
            >
              <AlertCircle size={13} className="mt-0.5 shrink-0" />
              {visibleFileError}
            </p>
          )}
        </div>

        {/* Target role */}
        <div>
          <label
            htmlFor="ats-job-title"
            className="mb-1.5 flex items-center justify-between gap-2 text-[12px] font-semibold text-ink-2"
          >
            <span>
              Target role{" "}
              <span className="font-normal text-faint">(optional)</span>
            </span>
            <span className="text-[10.5px] font-normal text-fainter">
              {fields.jobTitle.length}/120
            </span>
          </label>
          <input
            id="ats-job-title"
            type="text"
            value={fields.jobTitle}
            disabled={isPending}
            placeholder="e.g. Senior Frontend Engineer"
            aria-invalid={Boolean(titleError)}
            onChange={(event) =>
              setFields((prev) => ({ ...prev, jobTitle: event.target.value }))
            }
            onBlur={() => setTouched((prev) => ({ ...prev, jobTitle: true }))}
            className={`field-base h-10 px-3 text-[13px] ${
              titleError ? "border-red-500/60 focus:border-red-500 focus:ring-red-500/15" : ""
            }`}
          />
          {titleError && (
            <p className="mt-1 flex items-start gap-1.5 text-[11.5px] font-medium text-danger-soft">
              <AlertCircle size={13} className="mt-0.5 shrink-0" />
              {titleError}
            </p>
          )}
        </div>

        {/* Job description */}
        <div>
          <label
            htmlFor="ats-job-description"
            className="mb-1.5 flex items-center justify-between gap-2 text-[12px] font-semibold text-ink-2"
          >
            <span>
              Job description{" "}
              <span className="font-normal text-faint">(optional)</span>
            </span>
            <span className="text-[10.5px] font-normal text-fainter">
              {fields.jobDescription.length}/20000
            </span>
          </label>
          <textarea
            id="ats-job-description"
            rows={5}
            value={fields.jobDescription}
            disabled={isPending}
            placeholder="Paste the job description to see matched and missing keywords and skills for that role..."
            aria-invalid={Boolean(descriptionError)}
            onChange={(event) =>
              setFields((prev) => ({
                ...prev,
                jobDescription: event.target.value,
              }))
            }
            onBlur={() =>
              setTouched((prev) => ({ ...prev, jobDescription: true }))
            }
            className={`field-base min-h-[112px] resize-y px-3 py-2.5 text-[13px] leading-relaxed ${
              descriptionError
                ? "border-red-500/60 focus:border-red-500 focus:ring-red-500/15"
                : ""
            }`}
          />
          {descriptionError ? (
            <p className="mt-1 flex items-start gap-1.5 text-[11.5px] font-medium text-danger-soft">
              <AlertCircle size={13} className="mt-0.5 shrink-0" />
              {descriptionError}
            </p>
          ) : (
            <p className="mt-1.5 text-[11px] leading-relaxed text-faint">
              Leave empty to check general ATS health. Missing keywords are
              shown as factual gaps only — never add skills you do not have.
            </p>
          )}
        </div>

        {serverError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-red-500/25 bg-red-500/[0.06] px-3 py-2.5 text-[12px] font-medium text-danger-soft"
          >
            <AlertCircle size={14} className="mt-0.5 shrink-0" />
            <span>{serverError}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="common-btn h-10 w-full justify-center px-4 py-0 text-[13px]"
        >
          {isPending ? (
            <>
              <Loader2 size={15} className="animate-spin" />
              Analyzing resume...
            </>
          ) : (
            <>
              <FileText size={15} />
              Analyze resume
            </>
          )}
        </button>
      </form>
    </section>
  );
}
