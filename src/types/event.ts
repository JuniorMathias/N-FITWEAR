// src/types/event.ts
import type { Timestamp } from "firebase/firestore";

export type EventStatus = "draft" | "published";

export interface EventProgramItem {
  id: string;
  time: string; // "07:20"
  title: string;
  description?: string;
}

/** Campos opcionais que o admin pode ligar no formulário de inscrição */
export interface EventFormFields {
  instagram: boolean;
  size: boolean;
  howFound: boolean;
}

export interface StoreEvent {
  id: string;
  slug: string;
  title: string;
  description: string;
  imageUrl: string;
  /** "2027-01-17" */
  date: string;
  /** "07:00" */
  startTime: string;
  /** "09:30" */
  endTime: string;
  place: string;
  /** endereço ou link do Google Maps */
  address: string;
  /** null = sem limite */
  capacity: number | null;
  /** "2027-01-16T23:59" (opcional) */
  registrationDeadline: string;
  fields: EventFormFields;
  program: EventProgramItem[];
  /** texto extra no e-mail de confirmação */
  emailMessage: string;
  visible: boolean;
  showBestSellers: boolean;
  status: EventStatus;
  registeredCount: number;
  startAt: Timestamp;
  endAt: Timestamp;
  createdAt?: Timestamp;
}

export type EventInput = Omit<
  StoreEvent,
  "id" | "registeredCount" | "startAt" | "endAt" | "createdAt" | "slug"
>;

export interface EventRegistration {
  /** id do documento = e-mail em minúsculas (evita inscrição duplicada) */
  id: string;
  code: string; // "NF-7Q4K2"
  name: string;
  phone: string;
  email: string;
  instagram?: string;
  size?: string;
  howFound?: string;
  marketingOptIn: boolean;
  checkedIn: boolean;
  createdAt: Timestamp;
}

export type RegistrationInput = Pick<
  EventRegistration,
  "name" | "phone" | "email" | "instagram" | "size" | "howFound" | "marketingOptIn"
>;

export const SIZE_OPTIONS = ["PP", "P", "M", "G", "GG"];

export const HOW_FOUND_OPTIONS = [
  "Instagram",
  "Indicação de amiga",
  "Já sou cliente",
  "Outro",
];

export const EMPTY_EVENT: EventInput = {
  title: "",
  description: "",
  imageUrl: "",
  date: "",
  startTime: "",
  endTime: "",
  place: "",
  address: "",
  capacity: null,
  registrationDeadline: "",
  fields: { instagram: true, size: true, howFound: false },
  program: [],
  emailMessage: "",
  visible: true,
  showBestSellers: true,
  status: "draft",
};
