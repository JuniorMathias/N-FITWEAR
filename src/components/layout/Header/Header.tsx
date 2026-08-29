import { Navigation } from "./Navigation";

export function Header() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 h-[72px] border-b border-tertiary bg-secondary">
      <Navigation />
    </header>
  );
}