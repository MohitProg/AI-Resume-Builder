export default function CustomSpinner({
  size = "20",
}: {
  size?: string;
}) {
  return (
    <div
      className="inline-block animate-spin rounded-full border-2 border-blue-500/25 border-t-blue-400"
      style={{ width: size, height: size }}
      role="status"
      aria-label="Loading"
    />
  );
}
