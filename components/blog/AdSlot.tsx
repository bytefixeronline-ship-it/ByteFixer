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
  const heightClass =
    variant === "rectangle" ? "min-h-[250px]" : "min-h-[100px]";

  return (
    <aside
      aria-label={label}
      className={`my-6 flex w-full items-center justify-center rounded-[12px] border border-dashed border-border bg-surface/70 px-4 py-3 text-center ${heightClass} ${className}`}
    >
      <span className="text-xs font-medium uppercase tracking-wider text-muted">
        {label} Slot
      </span>
    </aside>
  );
}

