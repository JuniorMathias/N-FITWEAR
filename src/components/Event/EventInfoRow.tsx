// src/components/Event/EventInfoRow.tsx
import type { ReactNode } from "react";

export function EventInfoRow({
  icon,
  title,
  children,
}: {
  icon: ReactNode;
  title: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="flex items-start gap-4">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-tertiary bg-white">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-[15px] font-semibold">{title}</p>
        {children && <p className="text-sm text-neutral">{children}</p>}
      </div>
    </div>
  );
}
