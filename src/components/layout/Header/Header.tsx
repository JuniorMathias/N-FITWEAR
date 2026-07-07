import { Navigation } from "./Navigation";

export function Header() {
  return (
    <header className="fixed top-0 z-50 w-full border-b border-tertiary bg-secondary">
      <Navigation />
    </header>
  );
}