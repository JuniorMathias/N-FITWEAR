import { HeroCarousel } from "../../components/home/HeroCarousel/HeroCarousel";
import { WholesaleBanner } from "../../components/home/WholesaleBanner/WholesaleBanner";
import { Collections } from "../../components/Collections/Collections";
import { BestSellers } from "../../components/BestSellers/BestSellers";
import { Novidades } from "../../components/Novidades/Novidades";

export function Home() {
  return (
    <main>
      <HeroCarousel />
      <WholesaleBanner />
      <Novidades />
      <BestSellers />
      <Collections />
    </main>
  );
}