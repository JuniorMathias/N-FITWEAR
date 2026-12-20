// src/components/Admin/Events/EventsAdminList.tsx
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  HiOutlineCalendarDays,
  HiOutlineMapPin,
  HiOutlineTrash,
  HiOutlineUsers,
} from "react-icons/hi2";
import { useAllEvents } from "../../../hooks/useEvents";
import { deleteEvent, setEventVisible } from "../../../services/eventService";
import type { StoreEvent } from "../../../types/event";
import {
  formatHour,
  formatShortDate,
  isUpcoming,
  registrationState,
} from "../../../utils/eventFormat";
import { useToast } from "../../ui/Toast/ToastContext";
import { Toggle } from "./Toggle";
import { useNow } from "../../../hooks/useNow";

type Tab = "upcoming" | "past" | "draft";

function statusOf(ev: StoreEvent) {
  if (ev.status === "draft") return { label: "Rascunho", cls: "bg-secondary text-neutral" };
  if (!isUpcoming(ev)) return { label: "Encerrado", cls: "bg-secondary text-neutral" };
  const state = registrationState(ev);
  if (state.open) return { label: "Inscrições abertas", cls: "bg-[#E6EFE6] text-[#2F5D3A]" };
  return { label: "Inscrições fechadas", cls: "bg-[#F5E9E2] text-[#8A4B2A]" };
}

function EventCard({ ev, inMenu }: { ev: StoreEvent; inMenu: boolean }) {
  const { addToast } = useToast();
  const status = statusOf(ev);
  const pct = ev.capacity ? Math.min(100, (ev.registeredCount / ev.capacity) * 100) : 0;

  async function handleDelete() {
    const n = ev.registeredCount;
    const ok = window.confirm(
      `Excluir o evento "${ev.title}"?\n\n` +
        (n > 0 ? `As ${n} inscrições também serão apagadas. ` : "") +
        "Isso não pode ser desfeito."
    );
    if (!ok) return;
    try {
      await deleteEvent(ev.id);
      addToast("Evento excluído.", "success");
    } catch (error) {
      console.error(error);
      addToast("Erro ao excluir o evento.", "error");
    }
  }

  async function toggleVisible(visible: boolean) {
    try {
      await setEventVisible(ev.id, visible);
      addToast(visible ? "Evento visível no site." : "Evento escondido do site.", "success");
    } catch (error) {
      console.error(error);
      addToast("Erro ao alterar a visibilidade.", "error");
    }
  }

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-tertiary bg-white/80 p-4 shadow-sm md:flex-row md:items-center md:gap-6">
      <div className="h-40 w-full shrink-0 overflow-hidden rounded-xl bg-tertiary/40 md:h-28 md:w-40">
        {ev.imageUrl && (
          <img src={ev.imageUrl} alt="" className="h-full w-full object-cover object-[center_25%]" />
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <h3 className="font-display text-2xl italic">{ev.title || "Sem nome"}</h3>
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${status.cls}`}>
            {status.label}
          </span>
          {inMenu && (
            <span className="flex items-center gap-1 text-xs text-[#722F37]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#722F37]" />
              no menu do site
            </span>
          )}
        </div>
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-neutral">
          <span className="flex items-center gap-1.5">
            <HiOutlineCalendarDays size={16} />
            {formatShortDate(ev.date)} · {formatHour(ev.startTime)}
          </span>
          {ev.place && (
            <span className="flex items-center gap-1.5">
              <HiOutlineMapPin size={16} />
              {ev.place}
            </span>
          )}
        </p>
        <div className="flex items-center gap-3">
          {ev.capacity != null && (
            <div className="h-1.5 w-40 rounded-full bg-tertiary/60 md:w-64">
              <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
            </div>
          )}
          <span className="text-sm">
            <strong>{ev.registeredCount}</strong>{" "}
            <span className="text-neutral">
              {ev.capacity != null ? `de ${ev.capacity} inscritos` : "inscritos"}
            </span>
          </span>
        </div>
      </div>

      <div className="flex flex-col items-start gap-3 md:items-end">
        <div className="flex gap-2">
          <Link
            to={`/admin/eventos/${ev.id}/participantes`}
            className="flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-secondary transition hover:bg-primary/85"
          >
            <HiOutlineUsers size={16} /> Participantes
          </Link>
          <Link
            to={`/admin/eventos/${ev.id}/editar`}
            className="flex h-10 items-center rounded-lg border border-tertiary px-4 text-sm transition hover:border-primary"
          >
            Editar
          </Link>
          <button
            type="button"
            onClick={handleDelete}
            aria-label={`Excluir ${ev.title}`}
            title="Excluir evento"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-tertiary text-red-700 transition hover:border-red-700 hover:bg-red-50"
          >
            <HiOutlineTrash size={17} />
          </button>
        </div>
        {ev.status === "published" && (
          <span className="flex items-center gap-2 text-xs text-neutral">
            Visível no site
            <Toggle checked={ev.visible} onChange={toggleVisible} label={`Mostrar ${ev.title} no site`} small />
          </span>
        )}
      </div>
    </div>
  );
}

export default function EventsAdminList() {
  const { events, loading } = useAllEvents();
  const [tab, setTab] = useState<Tab>("upcoming");
  const now = useNow();

  const upcoming = events.filter((e) => e.status === "published" && isUpcoming(e));
  const past = events
    .filter((e) => e.status === "published" && !isUpcoming(e))
    .sort((a, b) => b.startAt.toMillis() - a.startAt.toMillis());
  const drafts = events.filter((e) => e.status === "draft");
  const lists: Record<Tab, StoreEvent[]> = { upcoming, past, draft: drafts };

  const active = upcoming.filter((e) => e.visible);
  const menuEvent = active[0];
  const activeRegistrations = active.reduce((sum, e) => sum + e.registeredCount, 0);
  const daysToNext = menuEvent
    ? Math.max(0, Math.ceil((menuEvent.startAt.toMillis() - now) / 86400000))
    : null;

  const tabs: { id: Tab; label: string }[] = [
    { id: "upcoming", label: `Próximos (${upcoming.length})` },
    { id: "past", label: `Encerrados (${past.length})` },
    { id: "draft", label: `Rascunhos (${drafts.length})` },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold">Eventos</h1>
          <p className="mt-1 text-sm text-neutral">
            O link “Evento” aparece no menu do site enquanto houver um evento visível que ainda
            não aconteceu.
          </p>
        </div>
        <Link
          to="/admin/eventos/novo"
          className="flex h-10 items-center rounded-lg bg-primary px-4 text-sm font-medium text-secondary transition hover:bg-primary/85"
        >
          + Novo evento
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          ["Eventos ativos", String(active.length), "aparecem no site"],
          ["Inscritos (ativos)", String(activeRegistrations), "nos eventos visíveis"],
          [
            "Próximo evento",
            daysToNext == null ? "—" : daysToNext === 0 ? "Hoje" : `${daysToNext} ${daysToNext === 1 ? "dia" : "dias"}`,
            menuEvent ? `${menuEvent.title} · ${formatShortDate(menuEvent.date)}` : "nenhum evento ativo",
          ],
        ].map(([label, value, sub]) => (
          <div key={label} className="rounded-2xl border border-tertiary bg-white/70 p-5">
            <p className="text-xs uppercase tracking-[2px] text-neutral">{label}</p>
            <p className="mt-2 font-display text-4xl">{value}</p>
            <p className="mt-1 truncate text-xs text-neutral">{sub}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2 text-sm" role="tablist">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`cursor-pointer rounded-full px-4 py-2 transition ${
              tab === t.id
                ? "bg-primary text-secondary"
                : "border border-tertiary bg-white/70 hover:border-primary"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-sm text-neutral">Carregando...</p>
      ) : lists[tab].length === 0 ? (
        <div className="rounded-2xl border border-dashed border-tertiary p-10 text-center text-sm text-neutral">
          {tab === "upcoming"
            ? "Nenhum evento programado. Crie o primeiro em “+ Novo evento”."
            : "Nada por aqui ainda."}
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {lists[tab].map((ev) => (
            <EventCard key={ev.id} ev={ev} inMenu={ev.id === menuEvent?.id} />
          ))}
        </div>
      )}
    </div>
  );
}
