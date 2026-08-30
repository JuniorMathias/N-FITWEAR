import {
  useEffect,
  useRef,
  useState,
} from "react";

import { useProducts } from "../../hooks/useProducts";

import {
  HiOutlineArrowLeft,
  HiOutlineArrowRight,
} from "react-icons/hi2";

import { CollectionCard } from "./CollectionCard";
import { SectionTitle } from "../ui/SectionTitle/SectionTitle";

export function Collections() {
  const { products, loading } = useProducts();

  const containerRef =
    useRef<HTMLDivElement>(null);

  const [activeIndex, setActiveIndex] =
    useState(0);

  const ITEM_WIDTH = 320;

  function scrollToIndex(
    index: number
  ) {
    const container =
      containerRef.current;

    if (!container) return;

    container.scrollTo({
      left: index * ITEM_WIDTH,
      behavior: "smooth",
    });

    setActiveIndex(index);
  }

  function scrollLeft() {
    scrollToIndex(
      Math.max(activeIndex - 1, 0)
    );
  }

  function scrollRight() {
    scrollToIndex(
      Math.min(
        activeIndex + 1,
        products.length - 1
      )
    );
  }

  useEffect(() => {
    const container =
      containerRef.current;

    if (!container) return;

    const handleScroll = () => {
      const index = Math.round(
        container.scrollLeft /
          ITEM_WIDTH
      );

      setActiveIndex(index);
    };

    container.addEventListener(
      "scroll",
      handleScroll
    );

    return () =>
      container.removeEventListener(
        "scroll",
        handleScroll
      );
  }, []);

  return (
    <section className="py-10 overflow-hidden ">

      <div className="mx-auto px-8 md:px-16">

        <div className="flex justify-between items-end mb-16">

         <SectionTitle title="Nossas Coleções" />

          <div className="flex gap-3">

            <button
              onClick={scrollLeft}
              className=" w-11 h-11 flex items-center justify-center
                border border-primary rounded-full hover:bg-primary hover:text-white  transition-all"
            >
              <HiOutlineArrowLeft size={22} />
            </button>

            <button
              onClick={scrollRight}
              className=" w-11 h-11 flex items-center justify-center
                border border-primary rounded-full hover:bg-primary hover:text-white transition-all"
            >
              <HiOutlineArrowRight size={22} />
            </button>

          </div>
        </div>

        {loading ? (
          <p className="text-sm text-neutral-400">Carregando produtos...</p>
        ) : (
          <div
            ref={containerRef}
            className="flex gap-8 overflow-x-auto scroll-smooth no-scrollbar"
          >
            {products.map((product) => (
              <CollectionCard
                key={product.id}
                product={product}
              />
            ))}
          </div>
        )}

      </div>
    </section>
  );
}