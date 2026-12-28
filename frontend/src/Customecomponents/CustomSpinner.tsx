
interface CustomSpinnerProps {
  size?: number | string;
  className?: string;
}

function formatSize(size: number | string): string {
  if (typeof size === "number") return `${size}px`;
  const trimmed = size.trim();
  return /^\d+(\.\d+)?$/.test(trimmed) ? `${trimmed}px` : trimmed;
}

export default function CustomSpinner({
  size = 24,
  className = "",
}: CustomSpinnerProps) {
  const dimension = formatSize(size);
  const numericSize = Number.parseFloat(dimension);
  const borderWidth =
    dimension.endsWith("px") && numericSize > 0 && numericSize <= 18
      ? "2px"
      : undefined;

  return (
    <div
      role="status"
      aria-label="Loading"
      className={`inline-block shrink-0 rounded-full border-[3px] border-primary/25 border-t-primary animate-spin ${className}`}
      style={{
        width: dimension,
        height: dimension,
        borderWidth,
        boxSizing: "border-box",
      }}
    />
  );
}
