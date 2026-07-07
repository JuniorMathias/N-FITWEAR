import { useEffect, useRef, useState } from "react";

interface FadeUpProps {
  children: React.ReactNode;
  delay?: number;
}

export function FadeUp({
  children,
  delay = 0,
}: FadeUpProps) {
  const ref = useRef<HTMLDivElement>(null);

  const [isVisible, setIsVisible] =
    useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      {
        threshold: 0.15,
      }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{
        animationDelay: `${delay}ms`,
      }}
      className={
        isVisible
          ? "animate-fade-up"
          : "opacity-0"
      }
    >
      {children}
    </div>
  );
}