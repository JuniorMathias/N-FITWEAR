// src/pages/Event/EventPage.tsx
import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import {
  HiOutlineCalendarDays,
  HiOutlineClock,
  HiOutlineMapPin,
  HiOutlineUsers,
} from "react-icons/hi2";
import { useAllEvents, usePublicEvents } from "../../hooks/useEvents";
import { useProducts } from "../../hooks/useProducts";
import { useAuth } from "../../context/AuthContext";
import { registerForEvent } from "../../services/eventService";
import { BestSellers } from "../../components/BestSellers/BestSellers";
import { getBestSellerItems } from "../../utils/bestSellers";
import { EventCountdown } from "../../components/Event/EventCountdown";
import { EventInfoRow } from "../../components/Event/EventInfoRow";
import { EventRegistrationForm } from "../../components/Event/EventRegistrationForm";
import {
  EventConfirmation,
  type ConfirmedRegistration,
} from "../../components/Event/EventConfirmation";
import type { RegistrationInput, StoreEvent } from "../../types/event";
import {
  calendarUrl,
  formatDuration,
  formatHour,
  formatLongDate,
  formatTimeRange,
  mapUrl,
  registrationState,
} from "../../utils/eventFormat";
import { formatPrice, getProductPrices } from "../../utils/formatPrice";
import { SITE_URL } from "../../utils/site";
import { getProductImage } from "../../utils/getProductImage";

const STORAGE_KEY = (id: string) => `nf-evento-${id}`;

/** "Aulão de Verão N·Fitwear" -> título sem a marca, última palavra em itálico */
function Headline({ title }: { title: string }) {
  const clean = title.replace(/\s+N[·\-.\s]?Fitwear$/i, "").trim() || title;
  const words = clean.split(" ");
  const last = words.pop();
  return (
    <>
      {words.join(" ")} {words.length > 0 ? <em>{last}</em> : last}
    </>
  );
}

function ProgramList({ event }: { event: StoreEvent }) {
  if (!event.program?.length) return null;
  return (
    <div>
      <p className="mb-2 text-xs font-medium uppercase tracking-[3px] text-neutral">Programação</p>
      {event.program.map((item) => (
        <div key={item.id} className="flex gap-6 border-t border-tertiary py-4">
          <span className="w-14 shrink-0 font-display text-xl">{formatHour(item.time)}</span>
          <div>
            <p className="font-medium">{item.title}</p>
            {item.description && <p className="text-sm text-neutral">{item.description}</p>}
          </div>
        </div>
      ))}
    </div>
  );
}

function readSaved(id: string): ConfirmedRegistration | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY(id));
    return raw ? (JSON.parse(raw) as ConfirmedRegistration) : null;
  } catch {
    return null;
  }
}

export function EventPage() {
  const { slug } = useParams();
  const { isAdmin } = useAuth();
  const publicEvents = usePublicEvents();
  // Admin logado também vê eventos em rascunho (pré-visualização)
  const allEvents = useAllEvents(isAdmin);
  const source = isAdmin ? allEvents : publicEvents;
  const { products } = useProducts();

  const event = source.events.find((e) => e.slug === slug) ?? null;
  const [confirmed, setConfirmed] = useState<ConfirmedRegistration | null>(null);
  // true depois de "Nova inscrição": ignora a confirmação guardada na aba
  const [startedOver, setStartedOver] = useState(false);

  const saved = useMemo(() => (event ? readSaved(event.id) : null), [event]);
  const registration = confirmed ?? (startedOver ? null : saved);

  useEffect(() => {
    if (event) document.title = `${event.title} · N·Fitwear`;
  }, [event]);

  // /evento sem slug: vai para o próximo evento ativo
  if (!slug) {
    if (publicEvents.loading) return <div className="min-h-[60vh]" />;
    const next = publicEvents.events[0];
    return next ? <Navigate to={`/evento/${next.slug}`} replace /> : <Navigate to="/" replace />;
  }

  if (source.loading) {
    return <div className="min-h-[70vh] animate-pulse bg-tertiary/20" />;
  }

  if (!event) {
    return (
      <section className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center gap-5 px-6 text-center">
        <h1 className="font-display text-4xl italic">Evento não encontrado</h1>
        <p className="text-neutral">Este evento não está mais disponível.</p>
        <Link to="/" className="bg-primary px-8 py-4 text-xs font-bold uppercase tracking-[3px] text-white">
          Voltar para a loja
        </Link>
      </section>
    );
  }

  const state = registrationState(event);
  const filledPct =
    event.capacity != null ? Math.min(100, (event.registeredCount / event.capacity) * 100) : 0;

  async function handleRegister(input: RegistrationInput) {
    if (!event) return;
    const items = getBestSellerItems(products).slice(0, 2);
    const code = await registerForEvent(event.id, input, {
      eventTitle: event.title,
      dateText: formatLongDate(event.date, true),
      timeText: formatTimeRange(event),
      place: event.place,
      addressText: /^https?:/i.test(event.address) ? "" : event.address,
      mapUrl: event.address || event.place ? mapUrl(event.address || event.place) : "",
      calendarUrl: calendarUrl(event),
      imageUrl: event.imageUrl,
      emailMessage: event.emailMessage,
      siteUrl: SITE_URL,
      logoUrl: `${SITE_URL}/email-logo.png`,
      products: event.showBestSellers
        ? items.map(({ product, color, imageIndex }) => {
            const { oldPrice, newPrice, discount } = getProductPrices(product);
            const sale = product.sale?.active && discount > 0;
            return {
              name: product.name,
              imageUrl: getProductImage(product, color, imageIndex),
              price: formatPrice(newPrice),
              oldPrice: sale ? formatPrice(oldPrice) : "",
            };
          })
        : [],
    });

    const result = { code, name: input.name.trim(), email: input.email.trim().toLowerCase() };
    try {
      sessionStorage.setItem(STORAGE_KEY(event.id), JSON.stringify(result));
    } catch {
      /* sem armazenamento: a tela de confirmação aparece mesmo assim */
    }
    setConfirmed(result);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const statusLabel = state.open
    ? "Inscrições abertas"
    : event.capacity != null && event.registeredCount >= event.capacity
      ? "Vagas esgotadas"
      : "Inscrições encerradas";

  return (
    <>
      {isAdmin && event.status === "draft" && (
        <div className="bg-[#722F37] px-6 py-2 text-center text-xs font-medium text-white">
          Pré-visualização: este evento está em rascunho e só você consegue ver.
        </div>
      )}

      {registration ? (
        <EventConfirmation
          event={event}
          registration={registration}
          onNewRegistration={() => {
            try {
              sessionStorage.removeItem(STORAGE_KEY(event.id));
            } catch {
              /* sem armazenamento: só volta para o formulário */
            }
            setConfirmed(null);
            setStartedOver(true);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        />
      ) : (
        <section className="border-b border-tertiary">
          <div className="mx-auto grid max-w-[1440px] gap-10 px-5 py-8 md:px-16 md:py-14 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
            {/* Coluna da imagem */}
            <div className="flex flex-col gap-8">
              <div className="relative h-[420px] overflow-hidden rounded-2xl bg-tertiary md:h-[520px]">
                {event.imageUrl && (
                  <img
                    src={event.imageUrl}
                    alt={event.title}
                    className="h-full w-full object-cover object-[center_28%]"
                  />
                )}
                {/* título sobre a foto (celular) */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent lg:hidden" />
                <div className="absolute left-5 top-5 flex items-center gap-2 rounded-full bg-secondary/95 px-4 py-2 text-[11px] font-semibold uppercase tracking-[2px]">
                  <span className={`h-2 w-2 rounded-full ${state.open ? "bg-[#722F37]" : "bg-neutral"}`} />
                  {statusLabel}
                </div>
                <h1 className="absolute bottom-24 left-5 right-5 font-display text-5xl leading-none text-white lg:hidden">
                  <Headline title={event.title} />
                </h1>
                <div className="absolute bottom-5 left-5">
                  <EventCountdown target={event.startAt.toMillis()} />
                </div>
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                <EventInfoRow icon={<HiOutlineCalendarDays size={18} />} title={formatLongDate(event.date)}>
                  {new Date(event.startAt.toMillis()).getFullYear()}
                </EventInfoRow>
                <EventInfoRow icon={<HiOutlineClock size={18} />} title={formatTimeRange(event)}>
                  {formatDuration(event)}
                </EventInfoRow>
                <EventInfoRow icon={<HiOutlineMapPin size={18} />} title={event.place}>
                  {event.address && (
                    <>
                      {!/^https?:/i.test(event.address) && <>{event.address} · </>}
                      <a href={mapUrl(event.address)} target="_blank" rel="noopener noreferrer" className="underline">
                        ver no mapa
                      </a>
                    </>
                  )}
                </EventInfoRow>
                {event.capacity != null && (
                  <EventInfoRow
                    icon={<HiOutlineUsers size={18} />}
                    title={`${event.registeredCount} de ${event.capacity} vagas`}
                  >
                    preenchidas
                  </EventInfoRow>
                )}
              </div>

              <div className="hidden lg:block">
                <ProgramList event={event} />
              </div>
            </div>

            {/* Coluna do texto + formulário */}
            <div className="flex flex-col gap-7 lg:pt-2">
              <div className="hidden lg:block">
                <p className="mb-4 text-xs font-medium uppercase tracking-[3px] text-neutral">
                  Evento N·Fitwear
                </p>
                <h1 className="font-display text-[68px] leading-[1.02]">
                  <Headline title={event.title} />
                </h1>
              </div>

              {event.description && (
                <p className="max-w-lg whitespace-pre-line text-lg leading-relaxed text-neutral">
                  {event.description}
                </p>
              )}

              {event.capacity != null && (
                <div>
                  <div className="mb-2 flex justify-between text-xs font-medium uppercase tracking-[2px]">
                    <span>Vagas</span>
                    <span className="text-neutral">
                      {event.registeredCount}/{event.capacity}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-tertiary">
                    <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${filledPct}%` }} />
                  </div>
                </div>
              )}

              {state.open ? (
                <EventRegistrationForm event={event} onSubmit={handleRegister} />
              ) : (
                <div className="rounded-2xl border border-tertiary bg-white/80 p-8 text-center">
                  <h2 className="font-display text-3xl italic">{statusLabel}</h2>
                  <p className="mt-3 text-neutral">{state.reason}</p>
                </div>
              )}

              <div className="lg:hidden">
                <ProgramList event={event} />
              </div>
            </div>
          </div>
        </section>
      )}

      {event.showBestSellers && (
        <BestSellers
          eyebrow={registration ? "Mais vendidos" : "Best sellers"}
          title={registration ? "Escolha seu look para o evento" : "Chegue no evento vestindo N·Fitwear"}
          limit={4}
        />
      )}
    </>
  );
}
