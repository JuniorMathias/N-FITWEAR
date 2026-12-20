// src/utils/eventEmailTemplate.ts
// Dados gravados com o pedido de e-mail (coleção "mail"). O HTML do e-mail é
// montado e enviado pela HostGator: public/api/evento-email.php (via Brevo).

export const EVENT_EMAIL_TEMPLATE_ID = "evento-confirmacao";

export interface EventEmailProduct {
  name: string;
  imageUrl: string;
  price: string;
  oldPrice?: string;
}

export interface EventEmailData {
  name: string;
  firstName: string;
  code: string;
  eventTitle: string;
  dateText: string;
  timeText: string;
  place: string;
  addressText: string;
  mapUrl: string;
  calendarUrl: string;
  imageUrl: string;
  emailMessage: string;
  siteUrl: string;
  logoUrl: string;
  products: EventEmailProduct[];
}
