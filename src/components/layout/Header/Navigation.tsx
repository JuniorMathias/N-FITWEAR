import {
  HiOutlineBars3,
  HiOutlineShoppingBag,
} from "react-icons/hi2";
import { HiOutlineSearch } from "react-icons/hi";
import { useState } from "react";
import { Link } from "react-router-dom";
import { NAVIGATION_LINKS } from "../../../constants/navigation";
import { Container } from "../../ui/Container/Container";
import { useCart } from "../../Cart/CartContext";
import { CartModal } from "../../Cart/CartModal";

export function Navigation() {
  const { totalItems } = useCart();
  const [open, setOpen] = useState(false);

  return (
    <Container>
      <nav className="flex items-center justify-between py-6">
        <Link
          to="/"
          className="font-display text-2xl tracking-tight transition hover:scale-105"
        >
          N · FITWEAR
        </Link>

        <div className="flex flex-wrap items-center gap-3 md:gap-10">
          {NAVIGATION_LINKS.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              className="text-sm font-medium tracking-wide transition hover:text-neutral-500"
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-5">

          <button onClick={() => setOpen(true)} className="relative cursor-pointer">
            <HiOutlineShoppingBag size={22} />

            {totalItems > 0 && (
              <span className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-black text-[10px] text-white">
                {totalItems}
              </span>
            )}
          </button>
        </div>
      </nav>
      <CartModal open={open} onClose={() => setOpen(false)} />
    </Container>
  );
}