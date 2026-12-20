// src/utils/eventFormat.ts
import type { StoreEvent } from "../types/event";

/** "2027-01-17" + "07:00" -> Date no fuso do navegador */
export function toDate(date: string, time: string): Date {
  const [y, m, d] = date.split("-").map(Number);
  const [hh, mm] = (time || "00:00").split(":").map(Number);
  return new Date(y, (m || 1) - 1, d || 1, hh || 0, mm || 0);
}

/** "07:00" -> "7h", "09:30" -> "9h30" */
export function formatHour(time: string): string {
  if (!time) return "";
  const [h, m] = time.split(":");
  return `${Number(h)}h${m && m !== "00" ? m : ""}`;
}

/** "7h às 9h30" */
export function formatTimeRange(ev: Pick<StoreEvent, "startTime" | "endTime">) {
  return ev.endTime
    ? `${formatHour(ev.startTime)} às ${formatHour(ev.endTime)}`
    : formatHour(ev.startTime);
}

function capitalize(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** "Sábado, 17 de janeiro" */
export function formatLongDate(date: string, withYear = false): string {
  if (!date) return "";
  return capitalize(
    toDate(date, "12:00").toLocaleDateString("pt-BR", {
      weekday: "long",
      day: "numeric",
      month: "long",
      ...(withYear ? { year: "numeric" } : {}),
    })
  );
}

/** "Sáb, 17 jan 2027" */
export function formatShortDate(date: string): string {
  if (!date) return "";
  const d = toDate(date, "12:00");
  const weekday = capitalize(
    d.toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", "")
  );
  const month = d.toLocaleDateString("pt-BR", { month: "short" }).replace(".", "");
  return `${weekday}, ${d.getDate()} ${month} ${d.getFullYear()}`;
}

/** Duração em texto: "Duração de 2h30" */
export function formatDuration(ev: Pick<StoreEvent, "date" | "startTime" | "endTime">) {
  if (!ev.endTime) return "";
  const minutes = Math.round(
    (toDate(ev.date, ev.endTime).getTime() - toDate(ev.date, ev.startTime).getTime()) / 60000
  );
  if (minutes <= 0) return "";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (!h) return `Duração de ${m} min`;
  return `Duração de ${h}h${m ? String(m).padStart(2, "0") : ""}`;
}

/** Link para abrir o endereço no mapa */
export function mapUrl(address: string): string {
  if (/^https?:\/\//i.test(address)) return address;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}

function gcalDate(d: Date) {
  return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

/** Link "Adicionar à agenda" (Google Agenda) */
export function calendarUrl(ev: StoreEvent): string {
  const start = toDate(ev.date, ev.startTime);
  const end = ev.endTime ? toDate(ev.date, ev.endTime) : new Date(start.getTime() + 3600000);
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: ev.title,
    dates: `${gcalDate(start)}/${gcalDate(end)}`,
    details: ev.description,
    location: [ev.place, /^https?:/i.test(ev.address) ? "" : ev.address]
      .filter(Boolean)
      .join(" · "),
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/** O evento ainda não terminou */
export function isUpcoming(ev: Pick<StoreEvent, "endAt">, now = Date.now()) {
  return ev.endAt?.toMillis() > now;
}

/** Inscrições abertas agora? Retorna o motivo quando fechadas. */
export function registrationState(ev: StoreEvent, now = Date.now()) {
  if (!isUpcoming(ev, now)) return { open: false, reason: "Este evento já aconteceu." };
  if (ev.registrationDeadline && new Date(ev.registrationDeadline).getTime() < now) {
    return { open: false, reason: "As inscrições para este evento foram encerradas." };
  }
  if (ev.capacity != null && ev.registeredCount >= ev.capacity) {
    return { open: false, reason: "As vagas para este evento esgotaram." };
  }
  return { open: true, reason: "" };
}

export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

/** Primeiro nome: "Ana Beatriz Souza" -> "Ana" */
export function firstName(name: string) {
  return name.trim().split(/\s+/)[0] ?? "";
}

/** Só números, com 55 na frente, para links do WhatsApp */
export function whatsappNumber(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return digits.startsWith("55") ? digits : `55${digits}`;
}

/** Máscara (85) 9 8765-4321 */
export function maskPhone(value: string) {
  const d = value.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : "";
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 3)} ${d.slice(3, 7)}-${d.slice(7)}`;
}
