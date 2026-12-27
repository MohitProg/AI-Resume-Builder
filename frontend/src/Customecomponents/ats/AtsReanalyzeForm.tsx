import { useState } from "react";
import { AlertCircle, Loader2, RefreshCw, X } from "lucide-react";
import {
  getAtsJobFieldErrors,
  type AtsJobFields,
} from "@/lib/atsValidation";

interface AtsReanalyzeFormProps {
  initialValues: AtsJobFields;
  isPending: boolean;
  serverError?: string | null;
  onCancel: () => void;
  onSubmit: (values: AtsJobFields) => void;
}

export default function AtsReanalyzeForm({
  initialValues,
  isPending,
  serverError,
  onCancel,
  onSubmit,
}: AtsReanalyzeFormProps) {
  const [fields, setFields] = useState<AtsJobFields>({
    jobTitle: initialValues.jobTitle,
    jobDescription: initialValues.jobDescription,
  });
  const [touched, setTouched] = useState<{
    jobTitle?: boolean;
    jobDescription?: boolean;
  }>({});
  const [submitted, setSubmitted] = useState(false);

  const errors = getAtsJobFieldErrors(fields);
  const titleError =
    (touched.jobTitle || submitted ? errors.jobTitle : undefined) || undefined;
  const descriptionError =
    (touched.jobDescription || submitted ? errors.jobDescription : undefined) ||
    undefined;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (isPending) return;
    const nextErrors = getAtsJobFieldErrors(fields);
    if (Object.keys(nextErrors).length > 0) return;
    onSubmit({
      jobTitle: fields.jobTitle.trim(),
      jobDescription: fields.jobDescription.trim(),
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-2xl border border-blue-400/30 bg-blue-500/[0.07] p-4 sm:p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 text-[13.5px] font-bold tracking-tight text-ink">
            <RefreshCw size={14} className="text-accent-text" />
            Re-analyze this resume
          </h3>
          <p className="mt-1 text-[11.5px] leading-relaxed text-muted-text">
            Update the target role or job description and run a new analysis on
            the same resume text. The previous report stays in your history so
            you can compare them side by side.
          </p>
        </div>
        <button
          type="button"
          aria-label="Close re-analyze form"
          disabled={isPending}
          onClick={onCancel}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-faint transition-colors hover:bg-tint/[0.06] hover:text-ink-2 disabled:opacity-50"
        >
          <X size={15} />
        </button>
      </div>

      <div className="mt-4 space-y-3">
        <div>
          <label
            htmlFor="ats-reanalyze-title"
            className="mb-1 block text-[11.5px] font-semibold text-ink-2"
          >
            Target role (optional)
          </label>
          <input
            id="ats-reanalyze-title"
            type="text"
            value={fields.jobTitle}
            disabled={isPending}
            aria-invalid={Boolean(titleError)}
            onChange={(event) =>
              setFields((prev) => ({ ...prev, jobTitle: event.target.value }))
            }
            onBlur={() => setTouched((prev) => ({ ...prev, jobTitle: true }))}
            placeholder="e.g. Data Analyst"
            className={`field-base h-9 px-3 text-[12.5px] ${
              titleError
                ? "border-red-500/60 focus:border-red-500 focus:ring-red-500/15"
                : ""
            }`}
          />
          {titleError && (
            <p className="mt-1 flex items-start gap-1.5 text-[11px] font-medium text-danger-soft">
              <AlertCircle size={12} className="mt-0.5 shrink-0" />
              {titleError}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="ats-reanalyze-description"
            className="mb-1 block text-[11.5px] font-semibold text-ink-2"
          >
            Job description (optional)
          </label>
          <textarea
            id="ats-reanalyze-description"
            rows={5}
            value={fields.jobDescription}
            disabled={isPending}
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
            placeholder="Paste a different job description to compare against..."
            className={`field-base min-h-[108px] resize-y px-3 py-2.5 text-[12.5px] leading-relaxed ${
              descriptionError
                ? "border-red-500/60 focus:border-red-500 focus:ring-red-500/15"
                : ""
            }`}
          />
          {descriptionError && (
            <p className="mt-1 flex items-start gap-1.5 text-[11px] font-medium text-danger-soft">
              <AlertCircle size={12} className="mt-0.5 shrink-0" />
              {descriptionError}
            </p>
          )}
          <p className="mt-1 text-[10.5px] text-faint">
            Leave empty to re-run as a general ATS check.
          </p>
        </div>

        {serverError && (
          <p
            role="alert"
            className="flex items-start gap-1.5 rounded-lg border border-red-500/25 bg-red-500/[0.06] px-2.5 py-2 text-[11.5px] font-medium text-danger-soft"
          >
            <AlertCircle size={13} className="mt-0.5 shrink-0" />
            {serverError}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            disabled={isPending}
            onClick={onCancel}
            className="secondary-btn px-3.5 py-2 text-[12px]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isPending}
            className="common-btn px-3.5 py-2 text-[12px]"
          >
            {isPending ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                Re-analyzing...
              </>
            ) : (
              <>
                <RefreshCw size={14} />
                Run new analysis
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
}
