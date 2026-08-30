import { Link } from "react-router-dom";

export function HeroContent() {
  return (
    <div className="flex h-1/2 w-full items-center justify-center bg-secondary px-8 md:h-full md:w-1/2 md:px-20">
      <div className="max-w-md">
        <h1 className="font-display mb-6 text-5xl leading-tight lg:text-7xl animate-fade-up">
          Premium & Sofisticada
        </h1>

        <p className="mb-10 text-lg text-neutral animate-fade-up animate-delay-200">
          Elegância que acompanha seu ritmo.
        </p>

        <Link
          to="/shop" className="btn-shine bg-primary px-12 py-5 text-xs font-bold tracking-[3px] text-white">
          SHOP NOW 
        </Link>
      </div>
    </div>
  );
}