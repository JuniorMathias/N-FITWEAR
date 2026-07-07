import heroImage from "../../../assets/Leo-67.jpg";
import { HeroContent } from "./HeroContent";

export function Hero() {
  return (
    <section className="relative h-screen overflow-hidden border-b border-tertiary md:h-screen">
      <div className="absolute inset-0 flex flex-col md:flex-row">
        <div className=" overflow-hidden md:h-full md:w-1/2 rounded-r-lg">
          <img
            src={heroImage}
            alt="N Fitwear"
            className="h-full w-full object-cover"
          />
        </div>

        <HeroContent />
      </div>
    </section>
  );
}