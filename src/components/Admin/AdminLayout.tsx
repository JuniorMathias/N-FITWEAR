// src/components/Admin/AdminLayout.tsx
import { NavLink, Outlet, Link, useLocation } from "react-router-dom";
import type { IconType } from "react-icons";
import {
  HiOutlineArrowTopRightOnSquare,
  HiOutlineCalendarDays,
  HiOutlineCube,
  HiOutlineMegaphone,
  HiOutlinePhoto,
  HiOutlineReceiptPercent,
  HiOutlineSquares2X2,
  HiOutlineTicket,
  HiOutlineUserGroup,
} from "react-icons/hi2";
import { useAuth } from "../../context/AuthContext";

interface AdminNavItem {
  to: string;
  label: string;
  description: string;
  icon: IconType;
}

const NAV_GROUPS: { title: string; items: AdminNavItem[] }[] = [
  {
    title: "Catálogo",
    items: [
      {
        to: "/admin/produtos",
        label: "Produtos",
        description: "Cadastro e estoque",
        icon: HiOutlineCube,
      },
      {
        to: "/admin/organizar",
        label: "Organizar home",
        description: "Novidades e coleções",
        icon: HiOutlineSquares2X2,
      },
    ],
  },
  {
    title: "Vitrine",
    items: [
      {
        to: "/admin/banners",
        label: "Carrossel",
        description: "Banners do topo",
        icon: HiOutlinePhoto,
      },
      {
        to: "/admin/avisos",
        label: "Barra de avisos",
        description: "Faixa preta do topo",
        icon: HiOutlineMegaphone,
      },
    ],
  },
  {
    title: "Comunidade",
    items: [
      {
        to: "/admin/eventos",
        label: "Eventos",
        description: "Inscrições e participantes",
        icon: HiOutlineCalendarDays,
      },
    ],
  },
  {
    title: "Vendas",
    items: [
      {
        to: "/admin/cupom",
        label: "Cupons",
        description: "Códigos de desconto",
        icon: HiOutlineTicket,
      },
      {
        to: "/admin/descontos",
        label: "Tabela de descontos",
        description: "Atacado progressivo",
        icon: HiOutlineReceiptPercent,
      },
    ],
  },
  {
    title: "Configurações",
    items: [
      {
        to: "/admin/equipe",
        label: "Equipe",
        description: "Quem acessa o painel",
        icon: HiOutlineUserGroup,
      },
    ],
  },
];

const ALL_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

export function AdminLayout() {
  const { user } = useAuth();
  const { pathname } = useLocation();

  // "Produtos" também fica marcado em adicionar/editar produto
  const isProductsArea = /^\/admin\/(addproduto|editproduto)/.test(pathname);
  const active = (to: string, isActive: boolean) =>
    isActive || (to === "/admin/produtos" && isProductsArea);

  return (
    <div className="mx-auto flex w-full max-w-[1440px] gap-8 px-4 py-8 md:px-8">
      {/* Sidebar (computador) */}
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="sticky top-[96px] flex flex-col gap-6 rounded-2xl border border-tertiary bg-white/70 p-5 shadow-sm backdrop-blur">
          <div className="flex flex-col gap-1 border-b border-tertiary pb-5">
            <span className="text-[11px] font-medium uppercase tracking-[3px] text-neutral">
              Painel
            </span>
            <span className="font-display text-2xl italic">N·Fitwear</span>
            {user?.email && (
              <span className="truncate text-xs text-neutral" title={user.email}>
                {user.email}
              </span>
            )}
          </div>

          <nav aria-label="Menu do painel" className="flex flex-col gap-5">
            {NAV_GROUPS.map((group) => (
              <div key={group.title} className="flex flex-col gap-1">
                <span className="px-3 pb-1 text-[11px] font-medium uppercase tracking-[2px] text-neutral">
                  {group.title}
                </span>
                {group.items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `group flex items-center gap-3 rounded-xl px-3 py-2.5 transition ${
                        active(item.to, isActive)
                          ? "bg-primary text-secondary shadow-sm"
                          : "text-primary hover:bg-tertiary/40"
                      }`
                    }
                  >
                    {({ isActive: navActive }) => {
                      const isActive = active(item.to, navActive);
                      return (
                      <>
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition ${
                            isActive
                              ? "bg-white/10"
                              : "bg-secondary group-hover:bg-white"
                          }`}
                        >
                          <item.icon size={18} />
                        </span>
                        <span className="flex min-w-0 flex-col">
                          <span className="text-sm font-medium">{item.label}</span>
                          <span
                            className={`truncate text-xs ${
                              isActive ? "text-secondary/70" : "text-neutral"
                            }`}
                          >
                            {item.description}
                          </span>
                        </span>
                      </>
                      );
                    }}
                  </NavLink>
                ))}
              </div>
            ))}
          </nav>

          <Link
            to="/"
            className="flex items-center justify-center gap-2 rounded-xl border border-tertiary px-3 py-2.5 text-sm transition hover:border-primary"
          >
            <HiOutlineArrowTopRightOnSquare size={16} />
            Ver loja
          </Link>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col gap-6">
        {/* Menu (celular e tablet) */}
        <nav
          aria-label="Menu do painel"
          className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:hidden"
        >
          {ALL_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm transition ${
                  active(item.to, isActive)
                    ? "border-primary bg-primary text-secondary"
                    : "border-tertiary bg-white/70"
                }`
              }
            >
              <item.icon size={16} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <Outlet />
      </div>
    </div>
  );
}
