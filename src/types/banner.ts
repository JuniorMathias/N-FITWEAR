// src/types/banner.ts
export interface HeroBanner {
  id: string;
  /** Imagem para computador (recomendado 2560×980) */
  imageDesktop: string;
  /** Imagem para celular (opcional, recomendado 1080×1350) */
  imageMobile?: string;
  /** Descrição da imagem (acessibilidade e Google) */
  alt: string;
  /** Link opcional: rota interna ("/sale") ou URL externa ("https://...") */
  link?: string;
  /** Desligado = fica salvo, mas não aparece no site */
  active: boolean;
}
