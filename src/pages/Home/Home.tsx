import { Hero } from "../../components/home/Hero/Hero";
import { WholesaleBanner } from "../../components/home/WholesaleBanner/WholesaleBanner";
import { Collections } from "../../components/Collections/Collections";
import { BestSellers } from "../../components/BestSellers/BestSellers";

export function Home() {
  return (
    <main>
      <Hero />
      <WholesaleBanner />
      <BestSellers />
      <Collections />
    </main>
  );
}