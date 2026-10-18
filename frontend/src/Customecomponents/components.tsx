import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Trash2 } from "lucide-react";

export function FloatField({
  id,
  label,
  value,
  onChange,
  type = "text",
  name,
}: {
  id: string;
  label: string;
  value: string;
  name: string;
  onChange: (v: string) => void;
  type?: string;
}) {
  const hasValue = value?.length > 0;
  return (
    <div className="relative w-full">
      <Input
        id={id}
        type={type}
        value={value}
        name={name}
        onChange={(e) => onChange(e.target.value)}
        placeholder=" "
        className={cn(
          "peer py-2.5 sm:py-3 pt-4 sm:pt-5 lg:pt-6 pb-2 h-11 sm:h-12 lg:h-12 bg-[#17130f] border-[#332920] rounded-xl text-sm text-stone-100",
          "px-3 sm:px-4",
          "placeholder-transparent focus:border-amber-500 focus:ring-1 focus:ring-amber-500/20",
          "focus-visible:ring-amber-500/30 focus-visible:border-amber-500",
          "transition-all duration-150",
        )}
      />
      <Label
        htmlFor={id}
        className={cn(
          "absolute left-3 sm:left-4 transition-all duration-150 pointer-events-none",
          "peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2",
          "peer-placeholder-shown:text-xs sm:peer-placeholder-shown:text-sm peer-placeholder-shown:text-stone-500",
          hasValue ||
            "peer-focus:top-1.5 sm:peer-focus:top-2 lg:peer-focus:top-2.5 peer-focus:translate-y-0 peer-focus:text-[8px] sm:peer-focus:text-[9px] lg:peer-focus:text-[10px] peer-focus:font-semibold peer-focus:tracking-widest peer-focus:uppercase peer-focus:text-amber-400",
          hasValue &&
            "top-1.5 sm:top-2 lg:top-2.5 translate-y-0 text-[8px] sm:text-[9px] lg:text-[10px] font-semibold tracking-widest uppercase text-amber-400",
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
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
  name: string;
}) {
  const hasValue = value?.length > 0;
  return (
    <div className="relative w-full">
      <Textarea
        id={id}
        value={value}
        name={name}
        onChange={(e) => onChange(e.target.value)}
        placeholder=" "
        rows={rows}
        className={cn(
          "peer pt-6 sm:pt-7 pb-2 px-3 sm:px-4 bg-[#17130f] border-[#332920] rounded-xl text-sm text-stone-100",
          "placeholder-transparent resize-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/20",
          "focus-visible:ring-amber-500/30 focus-visible:border-amber-500",
          "transition-all duration-150",
        )}
      />
      <Label
        htmlFor={id}
        className={cn(
          "absolute left-3 sm:left-4 transition-all duration-150 pointer-events-none",
          "peer-placeholder-shown:top-3.5 sm:peer-placeholder-shown:top-4 peer-placeholder-shown:text-xs sm:peer-placeholder-shown:text-sm peer-placeholder-shown:text-stone-500",
          hasValue ||
            "peer-focus:top-2 sm:peer-focus:top-2.5 peer-focus:text-[9px] sm:peer-focus:text-[10px] peer-focus:font-semibold peer-focus:tracking-widest peer-focus:uppercase peer-focus:text-amber-400",
          hasValue &&
            "top-2 sm:top-2.5 text-[9px] sm:text-[10px] font-semibold tracking-widest uppercase text-amber-400",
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
}: {
  title: string;
  children: React.ReactNode;
  onRemove?: () => void;
}) {
  return (
    <Card className="bg-[#1c1813] border-[#2e261f] rounded-2xl shadow-sm">
      <CardHeader className="py-3 px-4 sm:px-5 border-b border-[#261f18]">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-400/90">
            {title}
          </span>
          {onRemove && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onRemove}
              className="h-7 px-2 text-xs text-stone-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
            >
              <Trash2 size={13} />
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="p-3 sm:p-5">{children}</CardContent>
    </Card>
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
      variant="outline"
      onClick={onClick}
      className="w-full border-dashed border-amber-500/40 bg-amber-500/[0.04] text-amber-400 hover:bg-amber-500/[0.1] hover:border-amber-500/70 hover:text-amber-300 rounded-xl py-3 sm:py-5 text-xs sm:text-sm font-medium transition-all duration-150 flex items-center justify-center gap-2"
    >
      <span className="text-sm font-bold">+</span> {label}
    </Button>
  );
}

export const G2 = ({ children }: { children: React.ReactNode }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">{children}</div>
);

export const Span2 = ({ children }: { children: React.ReactNode }) => (
  <div className="sm:col-span-2">{children}</div>
);
