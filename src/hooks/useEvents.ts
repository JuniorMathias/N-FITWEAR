// src/hooks/useEvents.ts
import { useEffect, useMemo, useState } from "react";
import {
  subscribeToEvent,
  subscribeToEvents,
  subscribeToPublicEvents,
} from "../services/eventService";
import type { StoreEvent } from "../types/event";
import { isUpcoming } from "../utils/eventFormat";

/** Todos os eventos (painel do admin) */
export function useAllEvents(enabled = true) {
  const [events, setEvents] = useState<StoreEvent[] | null>(null);
  useEffect(() => {
    if (!enabled) return;
    return subscribeToEvents(setEvents);
  }, [enabled]);
  return { events: events ?? [], loading: enabled && events === null };
}

export function useEvent(id: string | undefined) {
  const [event, setEvent] = useState<StoreEvent | null | undefined>(undefined);
  useEffect(() => {
    if (!id) return;
    return subscribeToEvent(id, setEvent);
  }, [id]);
  return { event: event ?? null, loading: Boolean(id) && event === undefined };
}

/** Eventos publicados, visíveis e que ainda não terminaram (site) */
export function usePublicEvents() {
  const [events, setEvents] = useState<StoreEvent[] | null>(null);
  useEffect(() => subscribeToPublicEvents(setEvents), []);

  const upcoming = useMemo(
    () =>
      (events ?? [])
        .filter((e) => isUpcoming(e))
        .sort((a, b) => a.startAt.toMillis() - b.startAt.toMillis()),
    [events]
  );

  return { events: upcoming, loading: events === null };
}

/** O próximo evento ativo: é ele que aparece no menu do site */
export function useActiveEvent() {
  const { events, loading } = usePublicEvents();
  return { event: events[0] ?? null, loading };
}
