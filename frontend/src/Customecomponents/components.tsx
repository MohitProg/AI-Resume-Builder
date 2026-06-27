import { Button }   from "@/components/ui/button";
import { Input }    from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label }    from "@/components/ui/label";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge }    from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import type { Education, Experience, PersonalInfo } from "@/types/interface";
const uid = () => Math.random().toString(36).slice(2, 8);
   export function FloatField({
  id, label, value, onChange, type = "text",
}: {
  id: string; label: string; value: string;
  onChange: (v: string) => void; type?: string;
}) {
  const hasValue = value.length > 0;
  return (
    <div className="relative w-full">
      <Input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder=" "
        className={cn(
          "peer pt-6 pb-2 h-14 bg-white/[0.04] border-white/10 rounded-xl text-sm text-slate-200",
          "placeholder-transparent focus:border-amber-500/60 focus:ring-2 focus:ring-amber-500/10",
          "focus-visible:ring-amber-500/20 focus-visible:border-amber-500/60",
          "transition-all duration-200"
        )}
      />
      <Label
        htmlFor={id}
        className={cn(
          "absolute left-4 transition-all duration-200 pointer-events-none",
          "peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2",
          "peer-placeholder-shown:text-sm peer-placeholder-shown:text-white/35",
          hasValue || "peer-focus:top-2.5 peer-focus:translate-y-0 peer-focus:text-[10px] peer-focus:font-semibold peer-focus:tracking-widest peer-focus:uppercase peer-focus:text-amber-400",
          hasValue && "top-2.5 translate-y-0 text-[10px] font-semibold tracking-widest uppercase text-amber-400",
        )}
      >
        {label}
      </Label>
    </div>
  );
}



  export function FloatTextarea({
  id, label, value, onChange, rows = 3,
}: {
  id: string; label: string; value: string;
  onChange: (v: string) => void; rows?: number;
}) {
  const hasValue = value.length > 0;
  return (
    <div className="relative w-full">
      <Textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder=" "
        rows={rows}
        className={cn(
          "peer pt-7 pb-2 bg-white/[0.04] border-white/10 rounded-xl text-sm text-slate-200",
          "placeholder-transparent resize-none focus:border-amber-500/60 focus:ring-2 focus:ring-amber-500/10",
          "focus-visible:ring-amber-500/20 focus-visible:border-amber-500/60",
          "transition-all duration-200"
        )}
      />
      <Label
        htmlFor={id}
        className={cn(
          "absolute left-4 transition-all duration-200 pointer-events-none",
          "peer-placeholder-shown:top-4 peer-placeholder-shown:text-sm peer-placeholder-shown:text-white/35",
          hasValue || "peer-focus:top-2.5 peer-focus:text-[10px] peer-focus:font-semibold peer-focus:tracking-widest peer-focus:uppercase peer-focus:text-amber-400",
          hasValue && "top-2.5 text-[10px] font-semibold tracking-widest uppercase text-amber-400",
        )}
      >
        {label}
      </Label>
    </div>
  );
}



 export function SectionCard({
  title, children, onRemove,
}: {
  title: string; children: React.ReactNode; onRemove?: () => void;
}) {
  return (
    <Card className="bg-white/[0.03] border-white/[0.08] rounded-2xl">
      <CardHeader className="pb-3 pt-4 px-5">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-semibold uppercase tracking-widest text-white/30">
            {title}
          </span>
          {onRemove && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onRemove}
              className="h-7 px-3 text-xs text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg"
            >
              Remove
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="px-5 pb-5">
        {children}
      </CardContent>
    </Card>
  );
}

/* ─── Add button ─────────────────────────────────────────────────────────── */

 export function AddBtn({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <Button
      variant="outline"
      onClick={onClick}
      className="w-full border-dashed border-amber-500/30 bg-transparent text-amber-500 hover:bg-amber-500/[0.06] hover:border-amber-500/50 hover:text-amber-400 rounded-2xl py-6 text-sm font-medium transition-all duration-200"
    >
      <span className="text-lg mr-1">+</span> {label}
    </Button>
  );
}


 export const G2 = ({ children }: { children: React.ReactNode }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">{children}</div>
);
 export const Span2 = ({ children }: { children: React.ReactNode }) => (
  <div className="sm:col-span-2">{children}</div>
);












