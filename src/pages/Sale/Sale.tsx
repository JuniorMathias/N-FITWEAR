

import { WholesaleBanner } from "../../components/home/WholesaleBanner/WholesaleBanner";
import { SaleGrid } from "../../components/Sale/SaleGrid";
import { SaleHeader } from "../../components/Sale/SaleHeader";

export function Sale() {
  return (
    <main className="pt-10 pb-24">
      <div className="mx-auto max-w-7xl px-4">
        <SaleHeader />
      <div className="pb-6">
        <WholesaleBanner />
      </div>
        
      <SaleGrid />
      </div>
    </main>
  );
}