// src/services/eventService.ts
import {
  addDoc,
  collection,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from "firebase/firestore";
import { db } from "../firebase/config";
import type {
  EventInput,
  EventRegistration,
  RegistrationInput,
  StoreEvent,
} from "../types/event";
import { registrationState, slugify, toDate } from "../utils/eventFormat";
import { uploadToCloudinary } from "./productService";
import { EVENT_EMAIL_TEMPLATE_ID, type EventEmailData } from "../utils/eventEmailTemplate";
import { EVENT_EMAIL_ENDPOINT } from "../utils/site";

const EVENTS = collection(db, "events");

function docToEvent(snapshot: { id: string; data: () => unknown }): StoreEvent {
  return { id: snapshot.id, ...(snapshot.data() as Omit<StoreEvent, "id">) };
}

function timesFor(input: EventInput) {
  const start = toDate(input.date, input.startTime);
  const end = input.endTime ? toDate(input.date, input.endTime) : new Date(start.getTime() + 3600000);
  return { startAt: Timestamp.fromDate(start), endAt: Timestamp.fromDate(end) };
}

function clean(input: EventInput) {
  return {
    ...input,
    title: input.title.trim(),
    description: input.description.trim(),
    place: input.place.trim(),
    address: input.address.trim(),
    emailMessage: input.emailMessage.trim(),
    program: input.program
      .filter((p) => p.title.trim())
      .map((p) => ({ ...p, title: p.title.trim(), description: p.description?.trim() ?? "" })),
  };
}

/* ------------------------------------------------------------------ admin */

/** Todos os eventos (painel), do mais próximo para o mais distante */
export function subscribeToEvents(onChange: (events: StoreEvent[]) => void): Unsubscribe {
  return onSnapshot(query(EVENTS, orderBy("startAt", "asc")), (snap) =>
    onChange(snap.docs.map(docToEvent))
  );
}

export function subscribeToEvent(
  id: string,
  onChange: (event: StoreEvent | null) => void
): Unsubscribe {
  return onSnapshot(doc(EVENTS, id), (snap) => onChange(snap.exists() ? docToEvent(snap) : null));
}

async function uniqueSlug(title: string): Promise<string> {
  const base = slugify(title) || "evento";
  let slug = base;
  for (let i = 2; i < 50; i++) {
    const snap = await getDocs(query(EVENTS, where("slug", "==", slug), limit(1)));
    if (snap.empty) return slug;
    slug = `${base}-${i}`;
  }
  return `${base}-${Date.now()}`;
}

export async function createEvent(input: EventInput): Promise<string> {
  const data = clean(input);
  const ref = await addDoc(EVENTS, {
    ...data,
    ...timesFor(data),
    slug: await uniqueSlug(data.title),
    registeredCount: 0,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateEvent(id: string, input: EventInput): Promise<void> {
  const data = clean(input);
  await updateDoc(doc(EVENTS, id), { ...data, ...timesFor(data) });
}

export async function setEventVisible(id: string, visible: boolean): Promise<void> {
  await updateDoc(doc(EVENTS, id), { visible });
}

/**
 * Exclui o evento de vez, com as inscrições, as travas de e-mail e os pedidos
 * de e-mail ligados a ele. Não dá para desfazer.
 */
export async function deleteEvent(id: string): Promise<void> {
  const registrations = await getDocs(collection(EVENTS, id, "registrations"));

  const refs = registrations.docs.flatMap((reg) => {
    const data = reg.data() as { lockId?: string };
    return [
      reg.ref,
      ...(data.lockId ? [doc(EVENTS, id, "locks", data.lockId)] : []),
      doc(db, "mail", reg.id),
    ];
  });

  // O Firestore aceita até 500 operações por lote
  for (let i = 0; i < refs.length; i += 450) {
    const batch = writeBatch(db);
    refs.slice(i, i + 450).forEach((ref) => batch.delete(ref));
    await batch.commit();
  }

  const last = writeBatch(db);
  last.delete(doc(EVENTS, id));
  await last.commit();
}

export function uploadEventImage(file: File): Promise<string> {
  return uploadToCloudinary(file, "events");
}

export function subscribeToRegistrations(
  eventId: string,
  onChange: (list: EventRegistration[]) => void
): Unsubscribe {
  return onSnapshot(
    query(collection(EVENTS, eventId, "registrations"), orderBy("createdAt", "desc")),
    (snap) =>
      onChange(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<EventRegistration, "id">) })))
  );
}

export async function setCheckIn(eventId: string, registrationId: string, checkedIn: boolean) {
  await updateDoc(doc(EVENTS, eventId, "registrations", registrationId), { checkedIn });
}

/**
 * Exclui um participante (admin): apaga a inscrição, libera a vaga e libera o
 * e-mail para uma nova inscrição no mesmo evento.
 */
export async function deleteRegistration(eventId: string, registrationId: string) {
  await runTransaction(db, async (tx) => {
    const eventRef = doc(EVENTS, eventId);
    const regRef = doc(EVENTS, eventId, "registrations", registrationId);
    const [eventSnap, regSnap] = [await tx.get(eventRef), await tx.get(regRef)];
    if (!regSnap.exists()) return;

    const lockId = (regSnap.data() as { lockId?: string }).lockId;
    tx.delete(regRef);
    if (lockId) tx.delete(doc(EVENTS, eventId, "locks", lockId));
    tx.delete(doc(db, "mail", registrationId));
    if (eventSnap.exists()) {
      const count = Number(eventSnap.data().registeredCount ?? 0);
      tx.update(eventRef, { registeredCount: Math.max(0, count - 1) });
    }
  });
}

/* ------------------------------------------------------------------ site */

/** Eventos publicados e visíveis (o filtro de data é feito no app) */
export function subscribeToPublicEvents(onChange: (events: StoreEvent[]) => void): Unsubscribe {
  return onSnapshot(
    query(EVENTS, where("visible", "==", true), where("status", "==", "published")),
    (snap) => onChange(snap.docs.map(docToEvent)),
    (error) => {
      console.error("Erro ao buscar eventos:", error);
      onChange([]);
    }
  );
}

/* ------------------------------------------------------------------ inscrição */

// Sem letras/números que se confundem (O/0, I/1, L)
const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export function generateCode(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(5));
  return "NF-" + Array.from(bytes, (b) => CODE_ALPHABET[b % CODE_ALPHABET.length]).join("");
}

async function sha256(text: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}

export class RegistrationError extends Error {}

/** Pede para a HostGator enviar o e-mail (não trava a inscrição se falhar) */
async function sendConfirmationEmail(code: string) {
  try {
    const res = await fetch(EVENT_EMAIL_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }),
    });
    if (!res.ok) console.error("E-mail de confirmação não enviado:", await res.text());
  } catch (error) {
    console.error("E-mail de confirmação não enviado:", error);
  }
}

/**
 * Inscreve a participante: reserva a vaga, gera o nº de inscrição e pede o
 * e-mail de confirmação, tudo de uma vez (ou nada acontece).
 */
export async function registerForEvent(
  eventId: string,
  input: RegistrationInput,
  emailData: Omit<EventEmailData, "name" | "firstName" | "code">
): Promise<string> {
  const email = input.email.trim().toLowerCase();
  // Uma inscrição por e-mail em cada evento (o hash não expõe o e-mail)
  const lockId = await sha256(`${eventId}:${email}`);

  for (let attempt = 0; attempt < 3; attempt++) {
    const code = generateCode();
    try {
      await runTransaction(db, async (tx) => {
        const eventRef = doc(EVENTS, eventId);
        const lockRef = doc(EVENTS, eventId, "locks", lockId);
        const eventSnap = await tx.get(eventRef);
        const lockSnap = await tx.get(lockRef);

        if (!eventSnap.exists()) throw new RegistrationError("Evento não encontrado.");
        const event = docToEvent(eventSnap);
        const state = registrationState(event);
        if (!state.open) throw new RegistrationError(state.reason);
        if (lockSnap.exists()) {
          throw new RegistrationError("Este e-mail já está inscrito neste evento.");
        }

        const name = input.name.trim().replace(/\s+/g, " ");
        tx.set(doc(EVENTS, eventId, "registrations", code), {
          code,
          name,
          phone: input.phone.trim(),
          email,
          instagram: input.instagram?.trim() ?? "",
          size: input.size ?? "",
          howFound: input.howFound ?? "",
          marketingOptIn: input.marketingOptIn,
          checkedIn: false,
          lockId,
          createdAt: serverTimestamp(),
        });
        tx.set(lockRef, { code });
        tx.update(eventRef, {
          registeredCount: event.registeredCount + 1,
          lastCode: code,
        });
        // Pedido do e-mail de confirmação (id = nº de inscrição).
        // Quem envia é a HostGator: public/api/evento-email.php
        tx.set(doc(db, "mail", code), {
          to: email,
          eventId,
          code,
          template: {
            name: EVENT_EMAIL_TEMPLATE_ID,
            data: {
              ...emailData,
              name,
              firstName: name.split(" ")[0],
              code,
            },
          },
        });
      });
      void sendConfirmationEmail(code);
      return code;
    } catch (error) {
      if (error instanceof RegistrationError) throw error;
      // Conflito raro de código ou de concorrência: tenta de novo
      if (attempt === 2) throw error;
    }
  }
  throw new Error("Não foi possível concluir a inscrição.");
}
