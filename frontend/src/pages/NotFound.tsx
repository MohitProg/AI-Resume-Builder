import { Link } from "react-router-dom";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-[100dvh] w-full items-center justify-center bg-canvas px-4 py-10 text-ink">
      <div className="surface-card w-full max-w-md px-6 py-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-blue-400/30 bg-blue-500/12 text-accent-text">
          <Compass size={22} />
        </div>
        <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-accent-text">
          404
        </p>
        <h1 className="mt-1 text-xl font-bold tracking-tight text-ink">
          Page not found
        </h1>
        <p className="mt-2 text-[12.5px] leading-relaxed text-muted-text">
          The page you are looking for doesn&apos;t exist or may have been
          moved.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          <Link to="/" className="secondary-btn px-3.5 py-2 text-[12.5px]">
            <ArrowLeft size={13} /> Go home
          </Link>
          <Link to="/dashboard" className="common-btn px-3.5 py-2 text-[12.5px]">
            Open dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
