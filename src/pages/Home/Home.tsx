import { Hero } from "../../components/home/Hero/Hero";
import { WholesaleBanner } from "../../components/home/WholesaleBanner/WholesaleBanner";
import { Collections } from "../../components/Collections/Collections";
import { BestSellers } from "../../components/BestSellers/BestSellers";

export function Home() {
  return (
    <main className="mt-20 md:mt-20">
      <Hero />
      <WholesaleBanner />
      <BestSellers />
      <Collections />
    </main>
  );
}