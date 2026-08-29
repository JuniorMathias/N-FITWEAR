import { FaInstagram, FaWhatsapp } from "react-icons/fa";
import type { IconType } from "react-icons";

export interface FooterLink {
  label: string;
  href?: string;
}

export interface FooterSection {
  title: string;
  links?: FooterLink[];
  socials?: {
    icon: IconType;
    href?: string;
    label: string;
  }[];
}

export const footerSections: FooterSection[] = [
  {
    title: "EXPLORAR",
    links: [
      {
        label: "Novidades"
      },
      {
        label: "Atacado",
      },
      {
        label: "Best Sellers",
      },
    ],
  },
  {
    title: "SUPORTE",
    links: [
      {
        label: "Trocas",
        href: "/trocas",
      },
      {
        label: "Privacidade",
        href: "/privacidade",
      },
      {
        label: "WhatsApp",
        href: "https://wa.me/5585985104972",
      },
    ],
  },
  {
    title: "SOCIAL",
    socials: [
      {
        icon: FaInstagram,
        href: "https://www.instagram.com/nfitwear_/",
        label: "Instagram",
      },
      {
        icon: FaWhatsapp,
        href: "https://wa.me/5585985104972",
        label: "WhatsApp",
      },
    ],
  },
];