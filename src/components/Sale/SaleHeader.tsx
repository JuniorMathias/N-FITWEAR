import { SectionTitle } from "../ui/SectionTitle/SectionTitle";

export function SaleHeader() {
  return (
    <header className="mb-10">
      <span className="font-label-caps text-primary tracking-[0.4em] block mb-4">
        SEASONAL OFFERS
      </span>

      <SectionTitle title="Sale"/>

      <p className="font-body-lg text-on-surface-variant max-w-xl mt-6">
        Peças icônicas com curadoria exclusiva e valores reduzidos. Performance de alto nível em estética minimalista.
      </p>
    </header>
  );
}