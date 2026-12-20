// src/components/layout/AnnouncementBar/AnnouncementBar.tsx
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAnnouncement } from "../../../services/announcementService";
import type {
  AnnouncementMessage,
  AnnouncementSettings,
  AnnouncementSpeed,
} from "../../../types/announcement";

// segundos que cada mensagem leva para atravessar
const SECONDS_PER_ITEM: Record<AnnouncementSpeed, number> = {
  slow: 9,
  normal: 6,
  fast: 4,
};

// mínimo de itens em cada metade da faixa para cobrir telas largas
const MIN_ITEMS_PER_HALF = 6;

interface AnnouncementBarViewProps {
  settings: AnnouncementSettings;
  /** desativa os links (usado no preview do admin) */
  preview?: boolean;
}

function MessageItem({
  message,
  preview,
  hidden,
}: {
  message: AnnouncementMessage;
  preview?: boolean;
  hidden?: boolean;
}) {
  const className =
    "whitespace-nowrap px-8 md:px-12 transition-opacity hover:opacity-70";
  const link = message.link?.trim();
  const tabIndex = hidden ? -1 : undefined;

  if (!link || preview) {
    return <span className={className}>{message.text}</span>;
  }

  if (/^https?:\/\//i.test(link)) {
    return (
      <a
        href={link}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
        tabIndex={tabIndex}
      >
        {message.text}
      </a>
    );
  }

  return (
    <Link to={link} className={className} tabIndex={tabIndex}>
      {message.text}
    </Link>
  );
}

/** Faixa preta com mensagens passando. Só a parte visual (reutilizada no admin). */
export function AnnouncementBarView({
  settings,
  preview,
}: AnnouncementBarViewProps) {
  const messages = settings.messages.filter((m) => m.text.trim());

  if (messages.length === 0) return null;

  const repeat = Math.ceil(MIN_ITEMS_PER_HALF / messages.length);
  const half = Array.from({ length: repeat }, () => messages).flat();
  const duration = half.length * SECONDS_PER_ITEM[settings.speed ?? "normal"];

  return (
    <div
      role="region"
      aria-label="Avisos da loja"
      className="announcement-bar relative overflow-hidden bg-primary text-secondary"
    >
      {/* Texto para leitores de tela (a faixa animada é decorativa) */}
      <p className="sr-only">{messages.map((m) => m.text).join(". ")}</p>

      <div
        className="announcement-track flex w-max py-2.5 text-[11px] font-medium uppercase tracking-[2px] md:text-[13px]"
        style={{ animationDuration: `${duration}s` }}
        aria-hidden="true"
      >
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0">
            {half.map((message, i) => (
              <MessageItem
                key={`${copy}-${message.id}-${i}`}
                message={message}
                preview={preview}
                hidden
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Busca a configuração no Firestore e mostra a faixa se estiver ativa. */
export function AnnouncementBar() {
  const [settings, setSettings] = useState<AnnouncementSettings | null>(null);

  useEffect(() => {
    getAnnouncement()
      .then(setSettings)
      .catch((error) => console.error("Erro ao buscar avisos:", error));
  }, []);

  if (!settings?.enabled) return null;

  return <AnnouncementBarView settings={settings} />;
}
