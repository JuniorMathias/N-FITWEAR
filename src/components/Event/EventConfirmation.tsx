// src/components/Event/EventConfirmation.tsx
import { HiCheck, HiOutlineCalendarDays, HiOutlineMapPin, HiOutlineUserPlus } from "react-icons/hi2";
import type { StoreEvent } from "../../types/event";
import {
  calendarUrl,
  firstName,
  formatHour,
  formatShortDate,
  mapUrl,
  registrationState,
} from "../../utils/eventFormat";
import logo from "../../assets/logo/logo-nfitwear.png";

export interface ConfirmedRegistration {
  code: string;
  name: string;
  email: string;
}

/** Tela de "inscrição confirmada" com o cartão de ingresso */
export function EventConfirmation({
  event,
  registration,
  onNewRegistration,
}: {
  event: StoreEvent;
  registration: ConfirmedRegistration;
  /** volta ao formulário para inscrever outra pessoa */
  onNewRegistration?: () => void;
}) {
  return (
    <section className="border-b border-tertiary">
      <div className="mx-auto grid max-w-[1440px] items-center gap-12 px-6 py-12 md:px-16 md:py-16 lg:grid-cols-2 lg:gap-16">
        <div className="flex flex-col gap-7">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-secondary">
            <HiCheck size={30} />
          </span>
          <div>
            <p className="mb-4 text-xs font-medium uppercase tracking-[3px] text-neutral">
              Inscrição confirmada
            </p>
            <h1 className="font-display text-5xl leading-[1.02] md:text-[64px]">
              Te esperamos lá, <em>{firstName(registration.name)}!</em>
            </h1>
          </div>
          <p className="max-w-lg text-lg leading-relaxed text-neutral">
            Sua vaga no <strong className="text-primary">{event.title}</strong> está garantida.
            Enviamos todos os detalhes para{" "}
            <strong className="text-primary">{registration.email}</strong>.
          </p>
          <div className="flex flex-wrap gap-3">
            <a
              href={calendarUrl(event)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-12 items-center gap-2 bg-primary px-6 text-xs font-bold uppercase tracking-[2.5px] text-white"
            >
              <HiOutlineCalendarDays size={18} /> Adicionar à agenda
            </a>
            {event.address && (
              <a
                href={mapUrl(event.address)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-12 items-center gap-2 border border-primary px-6 text-xs font-bold uppercase tracking-[2.5px]"
              >
                <HiOutlineMapPin size={18} /> Ver no mapa
              </a>
            )}
          </div>
          {onNewRegistration && registrationState(event).open && (
            <button
              type="button"
              onClick={onNewRegistration}
              className="flex cursor-pointer items-center gap-2 self-start border-b border-primary pb-1 text-xs font-semibold uppercase tracking-[2px] transition hover:opacity-70"
            >
              <HiOutlineUserPlus size={16} /> Fazer nova inscrição
            </button>
          )}
        </div>

        {/* Ingresso */}
        <div className="overflow-hidden rounded-2xl border border-tertiary bg-white shadow-[0_30px_80px_-40px_rgba(0,0,0,.45)]">
          <div className="relative h-48 bg-tertiary">
            {event.imageUrl && (
              <img src={event.imageUrl} alt="" className="h-full w-full object-cover object-[center_25%]" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            <img src={logo} alt="N·Fitwear" className="absolute bottom-5 left-6 h-6 invert" />
          </div>
          <div className="grid gap-6 p-6 sm:grid-cols-[1fr_auto] md:p-8">
            <div className="flex flex-col gap-5">
              <div>
                <p className="text-[11px] uppercase tracking-[2px] text-neutral">Participante</p>
                <p className="text-xl font-semibold">{registration.name}</p>
              </div>
              <div className="grid grid-cols-2 gap-5">
                <div>
                  <p className="text-[11px] uppercase tracking-[2px] text-neutral">Data</p>
                  <p className="font-medium">
                    {formatShortDate(event.date).replace(/ \d{4}$/, "")} · {formatHour(event.startTime)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-[2px] text-neutral">Local</p>
                  <p className="font-medium">{event.place}</p>
                </div>
              </div>
            </div>
            <div className="flex flex-col items-center justify-center rounded-xl bg-secondary px-6 py-4 text-center">
              <p className="text-[11px] uppercase tracking-[2px] text-neutral">Nº de inscrição</p>
              <p className="mt-1 font-mono text-2xl font-semibold tracking-wider">{registration.code}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-tertiary px-6 py-4 text-sm text-neutral md:px-8">
            <span>Apresente este número na entrada</span>
            <span className="flex items-center gap-2">
              <HiCheck size={16} /> E-mail enviado
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
