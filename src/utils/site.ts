// src/utils/site.ts

/**
 * Endereço do site no ar. Em testes locais (localhost) aponta mesmo assim
 * para o site publicado: links do e-mail e o envio do e-mail usam a versão no ar.
 */
export const SITE_URL = /^(localhost|127\.0\.0\.1)$/.test(window.location.hostname)
  ? "https://nfitwear.com.br"
  : window.location.origin;

/**
 * Script PHP que envia o e-mail de confirmação pela Brevo.
 * - Produção: roda na HostGator.
 * - Local (npm run dev): o Vite repassa para "npm run dev:email" (PHP na porta 8787).
 */
export const EVENT_EMAIL_ENDPOINT = import.meta.env.DEV
  ? "/api/evento-email.php"
  : `${SITE_URL}/api/evento-email.php`;
