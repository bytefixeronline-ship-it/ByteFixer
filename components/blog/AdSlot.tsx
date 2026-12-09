interface AdSlotProps {
  label?: string;
  variant?: "banner" | "rectangle";
  className?: string;
}

export function AdSlot({
  label = "Advertisement",
  variant = "banner",
  className = "",
}: AdSlotProps) {
  if (process.env.NEXT_PUBLIC_ADS_ENABLED !== "true") {
    return null;
  }

  const heightClass =
    variant === "rectangle" ? "min-h-[280px]" : "min-h-[90px]";

  return (
    <aside
      aria-label={label}
      className={`my-6 flex w-full items-center justify-center rounded-[12px] border border-dashed border-border bg-surface px-4 py-3 text-center ${heightClass} ${className}`}
    >
      <span className="text-[11px] font-medium uppercase tracking-wider text-muted">
        {label}
      </span>
    </aside>
  );
}
