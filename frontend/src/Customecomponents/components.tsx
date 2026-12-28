import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { Plus, Trash2 } from "lucide-react";

export function FloatField({
  id,
  label,
  value,
  onChange,
  type = "text",
  name,
  error = false,
  disabled = false,
  maxLength,
  onBlur,
}: {
  id: string;
  label: string;
  value: string;
  name: string;
  onChange: (v: string) => void;
  type?: string;
  error?: boolean;
  disabled?: boolean;
  maxLength?: number;
  onBlur?: () => void;
}) {
  return (
    <div className="relative w-full min-w-0">
      <Input
        id={id}
        type={type}
        value={value}
        name={name}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        placeholder=" "
        disabled={disabled}
        maxLength={maxLength}
        aria-invalid={error || undefined}
        className={cn(
          "peer h-12 w-full rounded-xl border border-line-2 bg-field px-3 pb-1.5 pt-5",
          "text-sm text-ink placeholder:text-transparent",
          "outline-none transition-all duration-150",
          "focus:border-primary/70 focus:ring-2 focus:ring-primary/20",
          "focus-visible:border-primary/70 focus-visible:ring-2 focus-visible:ring-primary/20",
          "disabled:cursor-not-allowed disabled:opacity-60",
          error &&
            "border-red-500/60 focus:border-red-500 focus:ring-red-500/15 focus-visible:border-red-500 focus-visible:ring-red-500/15",
        )}
      />
      <Label
        htmlFor={id}
        title={label}
        className={cn(
          "pointer-events-none absolute left-3 right-3 top-1.5 block truncate whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.1em] text-accent-text/80 transition-all duration-150",
          "peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-[13px] peer-placeholder-shown:font-normal peer-placeholder-shown:normal-case peer-placeholder-shown:tracking-normal peer-placeholder-shown:text-faint",
          "peer-focus:top-1.5 peer-focus:translate-y-0 peer-focus:text-[10px] peer-focus:font-semibold peer-focus:uppercase peer-focus:tracking-[0.1em] peer-focus:text-accent-text",
        )}
      >
        {label}
      </Label>
    </div>
  );
}

export function FloatTextarea({
  id,
  label,
  value,
  onChange,
  rows = 3,
  name,
  error = false,
  maxLength,
  onBlur,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
  name: string;
  error?: boolean;
  maxLength?: number;
  onBlur?: () => void;
}) {
  return (
    <div className="relative w-full min-w-0">
      <Textarea
        id={id}
        value={value}
        name={name}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        placeholder=" "
        rows={rows}
        maxLength={maxLength}
        aria-invalid={error || undefined}
        className={cn(
          "peer min-h-[92px] w-full resize-y rounded-xl border border-line-2 bg-field px-3 pb-2.5 pt-7",
          "text-sm leading-relaxed text-ink placeholder:text-transparent",
          "outline-none transition-all duration-150",
          "focus:border-primary/70 focus:ring-2 focus:ring-primary/20",
          "focus-visible:border-primary/70 focus-visible:ring-2 focus-visible:ring-primary/20",
          error &&
            "border-red-500/60 focus:border-red-500 focus:ring-red-500/15 focus-visible:border-red-500 focus-visible:ring-red-500/15",
        )}
      />
      <Label
        htmlFor={id}
        title={label}
        className={cn(
          "pointer-events-none absolute left-3 right-3 top-2 block truncate whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.1em] text-accent-text/80 transition-all duration-150",
          "peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-[13px] peer-placeholder-shown:font-normal peer-placeholder-shown:normal-case peer-placeholder-shown:tracking-normal peer-placeholder-shown:text-faint",
          "peer-focus:top-2 peer-focus:text-[10px] peer-focus:font-semibold peer-focus:uppercase peer-focus:tracking-[0.1em] peer-focus:text-accent-text",
        )}
      >
        {label}
      </Label>
    </div>
  );
}

export function SectionCard({
  title,
  children,
  onRemove,
  badge,
}: {
  title: string;
  children: React.ReactNode;
  onRemove?: () => void;
  badge?: string;
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-surface transition-colors hover:border-line-2">
      <div className="flex items-center justify-between gap-2 border-b border-line bg-tint/[0.02] px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
          <span className="truncate text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-3">
            {title}
          </span>
          {badge && (
            <span className="shrink-0 rounded-md border border-line-2 bg-tint/[0.035] px-1.5 py-0.5 text-[10px] font-medium text-faint">
              {badge}
            </span>
          )}
        </div>
        {onRemove && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onRemove}
            className="h-7 w-7 shrink-0 rounded-lg p-0 text-faint transition-colors hover:bg-red-500/10 hover:text-danger"
          >
            <Trash2 size={13} />
          </Button>
        )}
      </div>
      <div className="p-3.5 sm:p-4">{children}</div>
    </div>
  );
}

export function AddBtn({
  onClick,
  label,
}: {
  onClick: () => void;
  label: string;
}) {
  return (
    <Button
      type="button"
      variant="outline"
      onClick={onClick}
      className="flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-line-2 bg-tint/[0.03] text-[12px] font-medium text-ink-3 transition-all hover:border-primary/55 hover:bg-primary/[0.09] hover:text-accent-text"
    >
      <Plus size={14} /> {label}
    </Button>
  );
}

export const G2 = ({ children }: { children: React.ReactNode }) => (
  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">{children}</div>
);

export const Span2 = ({ children }: { children: React.ReactNode }) => (
  <div className="sm:col-span-2">{children}</div>
);
