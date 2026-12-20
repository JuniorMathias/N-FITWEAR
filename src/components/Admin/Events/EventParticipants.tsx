// src/components/Admin/Events/EventParticipants.tsx
import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  HiCheck,
  HiOutlineArrowDownTray,
  HiOutlineChatBubbleOvalLeft,
  HiOutlineMagnifyingGlass,
  HiOutlineTrash,
} from "react-icons/hi2";
import { useEvent } from "../../../hooks/useEvents";
import {
  deleteRegistration,
  setCheckIn,
  subscribeToRegistrations,
} from "../../../services/eventService";
import type { EventRegistration } from "../../../types/event";
import { whatsappNumber } from "../../../utils/eventFormat";
import { useToast } from "../../ui/Toast/ToastContext";
import { useNow } from "../../../hooks/useNow";

const PAGE_SIZE = 20;

function formatWhen(reg: EventRegistration) {
  const d = reg.createdAt?.toDate?.();
  if (!d) return "agora";
  const today = new Date();
  const yesterday = new Date(today.getTime() - 86400000);
  const time = d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  if (d.toDateString() === today.toDateString()) return `hoje, ${time}`;
  if (d.toDateString() === yesterday.toDateString()) return `ontem, ${time}`;
  const day = d.toLocaleDateString("pt-BR", { day: "numeric", month: "short" }).replace(".", "");
  return `${day}, ${time}`;
}

function downloadCsv(filename: string, rows: string[][]) {
  const escape = (v: string) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = "﻿" + rows.map((r) => r.map(escape).join(";")).join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function EventParticipants() {
  const { id } = useParams();
  const { event, loading } = useEvent(id);
  const { addToast } = useToast();
  const [list, setList] = useState<EventRegistration[] | null>(null);
  const [search, setSearch] = useState("");
  const [onlyCheckedIn, setOnlyCheckedIn] = useState(false);
  const [page, setPage] = useState(0);
  const now = useNow();

  useEffect(() => {
    if (!id) return;
    return subscribeToRegistrations(id, setList);
  }, [id]);

  const registrations = useMemo(() => list ?? [], [list]);
  const checkedIn = registrations.filter((r) => r.checkedIn).length;
  const last24h = registrations.filter(
    (r) => r.createdAt?.toMillis?.() > now - 86400000
  ).length;

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    const digits = term.replace(/\D/g, "");
    return registrations.filter((r) => {
      if (onlyCheckedIn && !r.checkedIn) return false;
      if (!term) return true;
      return (
        r.name.toLowerCase().includes(term) ||
        r.code.toLowerCase().includes(term) ||
        r.email.toLowerCase().includes(term) ||
        (digits.length > 2 && r.phone.replace(/\D/g, "").includes(digits))
      );
    });
  }, [registrations, search, onlyCheckedIn]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pages - 1);
  const visible = filtered.slice(current * PAGE_SIZE, current * PAGE_SIZE + PAGE_SIZE);

  if (loading) return <p className="p-4 text-sm text-neutral">Carregando...</p>;
  if (!event) return <p className="p-4 text-sm text-neutral">Evento não encontrado.</p>;

  const free = event.capacity != null ? Math.max(0, event.capacity - event.registeredCount) : null;
  const deadline = event.registrationDeadline
    ? new Date(event.registrationDeadline).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })
    : null;

  function exportCsv() {
    downloadCsv(`inscritos-${event!.slug}.csv`, [
      ["Nº inscrição", "Nome", "WhatsApp", "E-mail", "Instagram", "Tamanho", "Como conheceu", "Aceita novidades", "Check-in", "Inscrito em"],
      ...registrations.map((r) => [
        r.code,
        r.name,
        r.phone,
        r.email,
        r.instagram ?? "",
        r.size ?? "",
        r.howFound ?? "",
        r.marketingOptIn ? "Sim" : "Não",
        r.checkedIn ? "Sim" : "Não",
        r.createdAt?.toDate?.().toLocaleString("pt-BR") ?? "",
      ]),
    ]);
  }

  async function copyContacts() {
    const text = registrations.map((r) => `${r.name} - ${r.phone}`).join("\n");
    try {
      await navigator.clipboard.writeText(text);
      addToast(`${registrations.length} contatos copiados.`, "success");
    } catch {
      addToast("Não foi possível copiar.", "error");
    }
  }

  async function removeParticipant(reg: EventRegistration) {
    const ok = window.confirm(
      `Excluir a inscrição de ${reg.name} (${reg.code})?\n\n` +
        "A vaga volta a ficar livre e o e-mail pode se inscrever de novo. Isso não pode ser desfeito."
    );
    if (!ok) return;
    try {
      await deleteRegistration(event!.id, reg.id);
      addToast("Inscrição excluída.", "success");
    } catch (error) {
      console.error(error);
      addToast("Erro ao excluir a inscrição.", "error");
    }
  }

  async function toggleCheckIn(reg: EventRegistration) {
    try {
      await setCheckIn(event!.id, reg.id, !reg.checkedIn);
    } catch (error) {
      console.error(error);
      addToast("Erro ao registrar o check-in.", "error");
    }
  }

  const stats = [
    ["Inscritos", String(event.registeredCount), event.capacity != null ? `de ${event.capacity} vagas` : "sem limite de vagas"],
    ["Últimas 24h", `+${last24h}`, "inscrições"],
    ["Vagas livres", free == null ? "—" : String(free), deadline ? `inscrições até ${deadline}` : "até o dia do evento"],
    ["Check-ins", String(checkedIn), "no dia do evento"],
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-neutral">
            <Link to="/admin/eventos" className="hover:underline">Eventos</Link> / {event.title}
          </p>
          <h1 className="text-xl font-semibold">Participantes</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={copyContacts}
            disabled={!registrations.length}
            className="flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-tertiary bg-white/70 px-4 text-sm transition hover:border-primary disabled:opacity-50"
          >
            <HiOutlineChatBubbleOvalLeft size={16} /> Copiar contatos
          </button>
          <button
            type="button"
            onClick={exportCsv}
            disabled={!registrations.length}
            className="flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-secondary transition hover:bg-primary/85 disabled:opacity-50"
          >
            <HiOutlineArrowDownTray size={16} /> Exportar planilha
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(([label, value, sub]) => (
          <div key={label} className="rounded-2xl border border-tertiary bg-white/70 p-5">
            <p className="text-xs uppercase tracking-[2px] text-neutral">{label}</p>
            <p className="mt-2 font-display text-4xl">{value}</p>
            <p className="mt-1 text-xs text-neutral">{sub}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-tertiary bg-white/80 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 p-5">
          <label className="flex h-10 w-full max-w-md items-center gap-2 rounded-lg border border-tertiary bg-white px-3 text-sm focus-within:border-primary">
            <HiOutlineMagnifyingGlass size={16} className="text-neutral" />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(0);
              }}
              placeholder="Buscar por nome, telefone ou nº de inscrição"
              className="w-full bg-transparent outline-none"
            />
          </label>
          <div className="flex gap-2 text-xs">
            {[
              [false, `Todos (${registrations.length})`],
              [true, `Com check-in (${checkedIn})`],
            ].map(([value, label]) => (
              <button
                key={String(value)}
                type="button"
                onClick={() => {
                  setOnlyCheckedIn(value as boolean);
                  setPage(0);
                }}
                className={`cursor-pointer rounded-full px-3 py-1.5 transition ${
                  onlyCheckedIn === value ? "bg-primary text-secondary" : "border border-tertiary hover:border-primary"
                }`}
              >
                {label as string}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] text-left text-sm">
            <thead className="bg-secondary/70 text-[11px] uppercase tracking-[1.5px] text-neutral">
              <tr>
                <th className="py-3 pl-5 font-medium">Nº inscrição</th>
                <th className="font-medium">Nome</th>
                <th className="font-medium">WhatsApp</th>
                <th className="font-medium">E-mail</th>
                {event.fields.instagram && <th className="font-medium">Instagram</th>}
                {event.fields.size && <th className="text-center font-medium">Tam.</th>}
                {event.fields.howFound && <th className="font-medium">Conheceu por</th>}
                <th className="font-medium">Inscrição</th>
                <th className="pr-5 text-right font-medium">Ações</th>
              </tr>
            </thead>
            <tbody>
              {list === null ? (
                <tr>
                  <td colSpan={9} className="p-6 text-center text-neutral">Carregando...</td>
                </tr>
              ) : visible.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-10 text-center text-neutral">
                    {registrations.length ? "Ninguém encontrado com essa busca." : "Ainda não há inscrições."}
                  </td>
                </tr>
              ) : (
                visible.map((r) => (
                  <tr key={r.id} className="border-t border-tertiary/60">
                    <td className="py-3.5 pl-5">
                      <span className="rounded-md bg-secondary px-2 py-1 font-mono text-[13px] font-semibold tracking-wider">
                        {r.code}
                      </span>
                    </td>
                    <td className="py-3.5 font-medium">{r.name}</td>
                    <td className="py-3.5 text-neutral">{r.phone}</td>
                    <td className="py-3.5 text-neutral">{r.email}</td>
                    {event.fields.instagram && <td className="py-3.5 text-neutral">{r.instagram || "—"}</td>}
                    {event.fields.size && <td className="py-3.5 text-center">{r.size || "—"}</td>}
                    {event.fields.howFound && <td className="py-3.5 text-neutral">{r.howFound || "—"}</td>}
                    <td className="py-3.5 text-neutral">{formatWhen(r)}</td>
                    <td className="py-3.5 pr-5">
                      <div className="flex justify-end gap-2">
                        <a
                          href={`https://wa.me/${whatsappNumber(r.phone)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`WhatsApp de ${r.name}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-tertiary text-[#1F7A4D] transition hover:border-[#1F7A4D]"
                        >
                          <HiOutlineChatBubbleOvalLeft size={16} />
                        </a>
                        <button
                          type="button"
                          onClick={() => toggleCheckIn(r)}
                          className={`flex h-8 cursor-pointer items-center gap-1 rounded-lg px-3 text-xs transition ${
                            r.checkedIn
                              ? "bg-primary text-secondary"
                              : "border border-tertiary hover:border-primary"
                          }`}
                        >
                          {r.checkedIn && <HiCheck size={14} />}
                          {r.checkedIn ? "Presente" : "Check-in"}
                        </button>
                        <button
                          type="button"
                          onClick={() => removeParticipant(r)}
                          aria-label={`Excluir inscrição de ${r.name}`}
                          title="Excluir inscrição"
                          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-tertiary text-red-700 transition hover:border-red-700 hover:bg-red-50"
                        >
                          <HiOutlineTrash size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-tertiary/60 px-5 py-3 text-xs text-neutral">
          <span>
            Mostrando {visible.length} de {filtered.length}
          </span>
          {pages > 1 && (
            <div className="flex items-center gap-1">
              <button type="button" disabled={current === 0} onClick={() => setPage(current - 1)} className="cursor-pointer px-2 disabled:opacity-30" aria-label="Página anterior">←</button>
              {Array.from({ length: pages }, (_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setPage(i)}
                  className={`h-7 min-w-7 cursor-pointer rounded px-1 ${i === current ? "bg-primary text-secondary" : ""}`}
                >
                  {i + 1}
                </button>
              ))}
              <button type="button" disabled={current === pages - 1} onClick={() => setPage(current + 1)} className="cursor-pointer px-2 disabled:opacity-30" aria-label="Próxima página">→</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
