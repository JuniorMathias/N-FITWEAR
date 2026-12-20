import { HiOutlineShoppingBag } from "react-icons/hi2";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { NAVIGATION_LINKS } from "../../../constants/navigation";
import { Container } from "../../ui/Container/Container";
import { useCart } from "../../Cart/CartContext";
import { CartModal } from "../../Cart/CartModal";
import { useAuth } from "../../../context/AuthContext";
import { logoutUser } from "../../../firebase/auth";
import { useActiveEvent } from "../../../hooks/useEvents";

import logo from "../../../assets/logo/logo-nfitwear.png";

export function Navigation() {
  const { totalItems } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  // Só aparece enquanto houver evento visível que ainda não aconteceu
  const { event } = useActiveEvent();

  async function handleLogout() {
    await logoutUser();
    navigate("/");
  }

  return (
    <>
      <Container>
        <nav className="flex h-[72px] items-center justify-between">
          <Link
            to="/"
            className="shrink-0 flex items-center"
          >
            <img
              src={logo}
              alt="N Fitwear"
              className="h-10 w-auto object-contain"
            />
          </Link>

          <div className="flex items-center gap-3 md:gap-10">
            {NAVIGATION_LINKS.map((link) => (
              <Link
                key={link.label}
                to={link.to}
                className="text-sm font-medium tracking-wide transition hover:text-neutral-500"
              >
                {link.label}
              </Link>
            ))}

            {event && (
              <Link
                to={`/evento/${event.slug}`}
                className="flex items-center gap-2 text-sm font-semibold tracking-wide transition hover:text-neutral-500"
              >
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#722F37] opacity-60 motion-reduce:animate-none" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#722F37]" />
                </span>
                EVENTO
              </Link>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-5">
            {user && (
              <button
                type="button"
                onClick={handleLogout}
                className="text-sm font-medium tracking-wide transition hover:text-neutral-500 cursor-pointer"
              >
                Sair
              </button>
            )}

            <button
              type="button"
              onClick={() => setOpen(true)}
              className="relative cursor-pointer"
            >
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
    </>
  );
}