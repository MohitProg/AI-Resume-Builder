import { CircleAlert } from "lucide-react";

export default function CustomErrorMessage({ message }: { message: string }) {
  return (
    <p className="flex items-center gap-1.5 pt-0.5 text-[11px] font-medium text-danger-text">
      <CircleAlert size={11} className="shrink-0" />
      {message}
    </p>
  );
}
