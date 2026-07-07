import { ShopFilter } from "../../components/ShopFilter/ShopFilter";
import { ShopProducts } from "../../components/ShopFilter/ShopProducts";
import { SectionTitle } from "../../components/ui/SectionTitle/SectionTitle";


export function ShopNow() {
  return (
    <main className="pt-32 pb-16 px-8 md:px-16">
      <h1 className="mb-12 text-4xl font-display">
        <SectionTitle title="Shop Now"/>
      </h1>

      <div className="flex flex-col lg:flex-row gap-12">
        <ShopFilter />
        <ShopProducts />
      </div>
    </main>
  );
}