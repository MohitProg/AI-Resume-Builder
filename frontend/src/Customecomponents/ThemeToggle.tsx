import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTheme } from "@/store/theme.store";

interface ThemeToggleProps {
  className?: string;
  showLabel?: boolean;
}

export function ThemeToggle({ className, showLabel = false }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";
  const label = isDark ? "Switch to light theme" : "Switch to dark theme";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      title={label}
      aria-label={label}
      className={cn(
        "inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-xl border border-line-2 bg-tint/[0.04] px-2.5 text-ink-3 transition-colors hover:border-blue-400/45 hover:bg-tint/[0.08] hover:text-accent-text",
        className,
      )}
    >
      {isDark ? (
        <Sun size={15} className="shrink-0 text-sky-300" />
      ) : (
        <Moon size={15} className="shrink-0 text-blue-700" />
      )}
      {showLabel && (
        <span className="truncate text-[12px] font-medium">
          {isDark ? "Light mode" : "Dark mode"}
        </span>
      )}
    </button>
  );
}
