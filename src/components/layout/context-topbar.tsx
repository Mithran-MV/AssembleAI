import type { ReactNode } from "react";

type ContextPill = {
  label: string;
  tone?: "default" | "success" | "warning";
};

type ContextTopbarProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  breadcrumbs?: string[];
  pills?: ContextPill[];
  actions?: ReactNode;
  meta?: ReactNode;
};

export function ContextTopbar({
  eyebrow,
  title,
  description,
  breadcrumbs,
  pills,
  actions,
  meta,
}: ContextTopbarProps) {
  return (
    <div className="context-topbar-shell sticky top-[73px] z-30">
      <div className="flex flex-col gap-4 px-4 py-4 sm:px-6">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
          <div className="min-w-0">
            {breadcrumbs?.length ? (
              <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                {breadcrumbs.map((item, index) => (
                  <span key={`${item}-${index}`} className="inline-flex items-center gap-2">
                    {index > 0 ? <span className="text-slate-700">/</span> : null}
                    {item}
                  </span>
                ))}
              </div>
            ) : null}
            {eyebrow ? <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-sky-200/80">{eyebrow}</p> : null}
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white sm:text-[2rem]">{title}</h1>
            {description ? <p className="mt-2 max-w-4xl text-sm leading-7 text-slate-400">{description}</p> : null}
          </div>
          <div className="flex flex-col items-start gap-3 xl:items-end">
            {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
            {meta ? <div className="text-xs text-slate-500">{meta}</div> : null}
          </div>
        </div>

        {pills?.length ? (
          <div className="flex flex-wrap gap-2 border-t border-white/10 pt-3">
            {pills.map((pill) => (
              <span
                key={pill.label}
                className={`context-chip ${
                  pill.tone === "success"
                    ? "border-emerald-400/20 bg-emerald-500/10 text-emerald-100"
                    : pill.tone === "warning"
                      ? "border-amber-400/20 bg-amber-500/10 text-amber-100"
                      : ""
                }`}
              >
                {pill.label}
              </span>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
