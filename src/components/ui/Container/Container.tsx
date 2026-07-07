import type { ReactNode } from "react";

interface ContainerProps {
  children: ReactNode;
}

export function Container({
  children,
}: ContainerProps) {
  return (
    <div className="mx-auto max-w-[1440px] px-6 lg:px-10 h-20">
      {children}
    </div>
  );
}