// src/types/announcement.ts
export interface AnnouncementMessage {
  id: string;
  text: string;
  /** Link opcional: rota interna ("/sale") ou URL externa ("https://...") */
  link?: string;
}

export type AnnouncementSpeed = "slow" | "normal" | "fast";

export interface AnnouncementSettings {
  enabled: boolean;
  speed: AnnouncementSpeed;
  messages: AnnouncementMessage[];
}

export const DEFAULT_ANNOUNCEMENT: AnnouncementSettings = {
  enabled: false,
  speed: "normal",
  messages: [],
};
