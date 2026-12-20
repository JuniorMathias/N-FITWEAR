// src/services/announcementService.ts
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../firebase/config";
import {
  DEFAULT_ANNOUNCEMENT,
  type AnnouncementSettings,
} from "../types/announcement";

// Mesmo padrão do documento de descontos: coleção "settings"
const ANNOUNCEMENT_DOC_REF = doc(db, "settings", "announcement");

export async function getAnnouncement(): Promise<AnnouncementSettings> {
  const snapshot = await getDoc(ANNOUNCEMENT_DOC_REF);

  if (!snapshot.exists()) {
    return DEFAULT_ANNOUNCEMENT;
  }

  const data = snapshot.data() as Partial<AnnouncementSettings>;

  return {
    enabled: data.enabled ?? false,
    speed: data.speed ?? "normal",
    messages: data.messages ?? [],
  };
}

export async function saveAnnouncement(
  settings: AnnouncementSettings
): Promise<void> {
  // Remove mensagens vazias e espaços extras antes de salvar
  const messages = settings.messages
    .map((m) => ({
      id: m.id,
      text: m.text.trim(),
      link: m.link?.trim() ?? "",
    }))
    .filter((m) => m.text.length > 0);

  await setDoc(ANNOUNCEMENT_DOC_REF, { ...settings, messages });
}
