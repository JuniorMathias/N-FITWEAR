// src/components/home/HeroCarousel/HeroCarousel.tsx
import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { HiOutlineArrowLeft, HiOutlineArrowRight } from "react-icons/hi2";
import { Hero } from "../Hero/Hero";
import { getBanners, optimizedImage } from "../../../services/bannerService";
import type { HeroBanner } from "../../../types/banner";

const AUTOPLAY_MS = 6000;
const SWIPE_THRESHOLD = 50;

function SlideImage({
  banner,
  priority,
}: {
  banner: HeroBanner;
  priority: boolean;
}) {
  return (
    <picture>
      {banner.imageMobile && (
        <source
          media="(max-width: 767px)"
          srcSet={optimizedImage(banner.imageMobile, 1080)}
        />
      )}
      <img
        src={optimizedImage(banner.imageDesktop, 2560)}
        alt={banner.alt}
        loading={priority ? "eager" : "lazy"}
        draggable={false}
        className="h-full w-full select-none object-cover"
      />
    </picture>
  );
}

function SlideLink({
  banner,
  children,
  hidden,
}: {
  banner: HeroBanner;
  children: React.ReactNode;
  hidden: boolean;
}) {
  const link = banner.link?.trim();
  const tabIndex = hidden ? -1 : undefined;

  if (!link) return <>{children}</>;

  if (/^https?:\/\//i.test(link)) {
    return (
      <a
        href={link}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={tabIndex}
        className="block h-full w-full"
      >
        {children}
      </a>
    );
  }

  return (
    <Link to={link} tabIndex={tabIndex} className="block h-full w-full">
      {children}
    </Link>
  );
}

export function HeroCarousel() {
  const [banners, setBanners] = useState<HeroBanner[] | null>(null);
  // Posição na faixa, que tem uma cópia do último banner no começo e uma do
  // primeiro no fim: 1 = primeiro banner real, total + 1 = cópia do primeiro.
  const [pos, setPos] = useState(1);
  const [animate, setAnimate] = useState(true);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const sliding = useRef(false);

  useEffect(() => {
    getBanners()
      .then((data) => setBanners(data.filter((b) => b.active && b.imageDesktop)))
      .catch((error) => {
        console.error("Erro ao buscar banners:", error);
        setBanners([]);
      });
  }, []);

  const total = banners?.length ?? 0;
  const loop = total > 1;
  const index = loop ? (((pos - 1) % total) + total) % total : 0;

  const reducedMotion = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /** Anda para a posição pedida (pode cair numa das cópias das pontas). */
  const moveTo = useCallback(
    (target: number) => {
      if (!loop || sliding.current || target === pos) return;

      // Sem animação: não há transição, então já cai no banner real
      if (reducedMotion()) {
        setPos(((((target - 1) % total) + total) % total) + 1);
        return;
      }

      sliding.current = true;
      setAnimate(true);
      setPos(target);
    },
    [loop, total, pos]
  );

  const next = useCallback(() => moveTo(pos + 1), [moveTo, pos]);
  const prev = useCallback(() => moveTo(pos - 1), [moveTo, pos]);

  // Ao terminar de deslizar para uma cópia, pula (sem animação) para o banner
  // real equivalente. Assim o último -> primeiro segue sempre no mesmo sentido.
  function handleTransitionEnd() {
    sliding.current = false;
    if (pos === total + 1) {
      setAnimate(false);
      setPos(1);
    } else if (pos === 0) {
      setAnimate(false);
      setPos(total);
    }
  }

  // Segurança: se o navegador não avisar o fim da animação (aba em segundo
  // plano, por exemplo), corrige a posição mesmo assim.
  useEffect(() => {
    if (!sliding.current) return;
    const timer = window.setTimeout(() => {
      if (!sliding.current) return;
      sliding.current = false;
      if (pos === total + 1) {
        setAnimate(false);
        setPos(1);
      } else if (pos === 0) {
        setAnimate(false);
        setPos(total);
      }
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [pos, total]);

  // Religa a animação logo depois do pulo invisível
  useEffect(() => {
    if (animate) return;
    let id = requestAnimationFrame(() => {
      id = requestAnimationFrame(() => setAnimate(true));
    });
    return () => cancelAnimationFrame(id);
  }, [animate]);

  // Troca automática (desligada se o usuário preferir menos movimento)
  useEffect(() => {
    if (!loop || paused || reducedMotion()) return;

    const timer = window.setTimeout(next, AUTOPLAY_MS);
    return () => window.clearTimeout(timer);
  }, [pos, loop, paused, next]);

  // Carregando: reserva o espaço para a página não "pular"
  if (banners === null) {
    return (
      <section
        aria-label="Destaques"
        className="aspect-[4/5] w-full animate-pulse border-b border-tertiary bg-tertiary/30 md:aspect-[2560/980]"
      />
    );
  }

  // Nenhum banner cadastrado/ativo: mantém o hero atual
  if (total === 0) return <Hero />;

  const hasMobile = banners.some((b) => b.imageMobile);

  return (
    <section
      aria-roledescription="carrossel"
      aria-label="Destaques"
      className="group relative w-full overflow-hidden border-b border-tertiary bg-tertiary/30"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0].clientX;
        setPaused(true);
      }}
      onTouchEnd={(e) => {
        const start = touchStartX.current;
        touchStartX.current = null;
        setPaused(false);
        if (start === null) return;
        const delta = e.changedTouches[0].clientX - start;
        if (Math.abs(delta) > SWIPE_THRESHOLD) {
          if (delta < 0) next();
          else prev();
        }
      }}
    >
      <div
        className={`relative w-full ${
          hasMobile ? "aspect-[4/5]" : "aspect-[2560/980]"
        } md:aspect-[2560/980]`}
      >
        <div
          className={`absolute inset-0 flex ${
            animate
              ? "transition-transform duration-700 ease-[cubic-bezier(.65,0,.35,1)] motion-reduce:transition-none"
              : ""
          }`}
          style={{ transform: `translateX(-${(loop ? pos : 0) * 100}%)` }}
          onTransitionEnd={(e) => {
            if (e.target === e.currentTarget) handleTransitionEnd();
          }}
        >
          {loop && (
            <div aria-hidden="true" className="h-full w-full shrink-0">
              <SlideImage banner={banners[total - 1]} priority />
            </div>
          )}

          {banners.map((banner, i) => (
            <div
              key={banner.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} de ${total}`}
              aria-hidden={i !== index}
              className="h-full w-full shrink-0"
            >
              <SlideLink banner={banner} hidden={i !== index}>
                <SlideImage banner={banner} priority={i === 0} />
              </SlideLink>
            </div>
          ))}

          {loop && (
            <div aria-hidden="true" className="h-full w-full shrink-0">
              <SlideImage banner={banners[0]} priority />
            </div>
          )}
        </div>
      </div>

      {total > 1 && (
        <>
          <button
            type="button"
            onClick={prev}
            aria-label="Banner anterior"
            className="absolute left-4 top-1/2 hidden h-12 w-12 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-primary/10 bg-secondary text-primary shadow-md transition hover:bg-primary hover:text-secondary md:flex md:left-6"
          >
            <HiOutlineArrowLeft size={20} />
          </button>

          <button
            type="button"
            onClick={next}
            aria-label="Próximo banner"
            className="absolute right-4 top-1/2 hidden h-12 w-12 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-primary/10 bg-secondary text-primary shadow-md transition hover:bg-primary hover:text-secondary md:flex md:right-6"
          >
            <HiOutlineArrowRight size={20} />
          </button>

          <div className="absolute inset-x-0 bottom-4 flex justify-center gap-2 md:bottom-6">
            {banners.map((banner, i) => (
              <button
                key={banner.id}
                type="button"
                onClick={() => moveTo(i + 1)}
                aria-label={`Ir para o banner ${i + 1}`}
                aria-current={i === index}
                className="flex h-6 cursor-pointer items-center"
              >
                <span
                  className={`block h-1.5 rounded-full border border-primary/20 transition-all duration-300 ${
                    i === index ? "w-8 bg-primary" : "w-1.5 bg-secondary"
                  }`}
                />
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
