// src/components/Admin/AnnouncementAdminForm.tsx
import { useEffect, useState } from "react";
import { FiArrowDown, FiArrowUp, FiTrash2 } from "react-icons/fi";
import { useToast } from "../ui/Toast/ToastContext";
import {
  getAnnouncement,
  saveAnnouncement,
} from "../../services/announcementService";
import {
  DEFAULT_ANNOUNCEMENT,
  type AnnouncementMessage,
  type AnnouncementSettings,
  type AnnouncementSpeed,
} from "../../types/announcement";
import { AnnouncementBarView } from "../layout/AnnouncementBar/AnnouncementBar";

function emptyMessage(): AnnouncementMessage {
  return { id: crypto.randomUUID(), text: "", link: "" };
}

const SPEED_OPTIONS: { value: AnnouncementSpeed; label: string }[] = [
  { value: "slow", label: "Lenta" },
  { value: "normal", label: "Normal" },
  { value: "fast", label: "Rápida" },
];

export default function AnnouncementAdminForm() {
  const [settings, setSettings] =
    useState<AnnouncementSettings>(DEFAULT_ANNOUNCEMENT);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { addToast } = useToast();

  useEffect(() => {
    getAnnouncement()
      .then((data) =>
        setSettings({
          ...data,
          messages: data.messages.length ? data.messages : [emptyMessage()],
        })
      )
      .catch((error) => {
        console.error(error);
        addToast("Erro ao carregar a barra de avisos.", "error");
      })
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function updateMessage(
    id: string,
    field: "text" | "link",
    value: string
  ) {
    setSettings((prev) => ({
      ...prev,
      messages: prev.messages.map((m) =>
        m.id === id ? { ...m, [field]: value } : m
      ),
    }));
  }

  function addMessage() {
    setSettings((prev) => ({
      ...prev,
      messages: [...prev.messages, emptyMessage()],
    }));
  }

  function removeMessage(id: string) {
    setSettings((prev) => ({
      ...prev,
      messages: prev.messages.filter((m) => m.id !== id),
    }));
  }

  function moveMessage(index: number, direction: -1 | 1) {
    setSettings((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.messages.length) return prev;
      const messages = [...prev.messages];
      [messages[index], messages[target]] = [messages[target], messages[index]];
      return { ...prev, messages };
    });
  }

  async function handleSave() {
    const hasText = settings.messages.some((m) => m.text.trim());

    if (settings.enabled && !hasText) {
      addToast("Escreva pelo menos uma mensagem para ativar a barra.", "error");
      return;
    }

    setSaving(true);
    try {
      await saveAnnouncement(settings);
      addToast("Barra de avisos salva!", "success");
    } catch (error) {
      console.error(error);
      addToast("Erro ao salvar a barra de avisos.", "error");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p className="p-4">Carregando...</p>;
  }

  return (
    <div className="mx-auto max-w-3xl p-4">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold">Barra de avisos</h2>
          <p className="mt-1 text-sm text-neutral-500">
            Faixa preta que passa no topo do site. Pode ter uma ou várias
            mensagens.
          </p>
        </div>
      </div>

      {/* Ativar / desativar */}
      <label className="mb-6 flex cursor-pointer items-center justify-between gap-4 rounded border p-3">
        <span>
          <span className="block text-sm font-medium">Mostrar no site</span>
          <span className="block text-xs text-neutral-500">
            Desligado, a faixa some e o site fica como antes.
          </span>
        </span>
        <input
          type="checkbox"
          className="h-5 w-5 cursor-pointer accent-black"
          checked={settings.enabled}
          onChange={(e) =>
            setSettings((prev) => ({ ...prev, enabled: e.target.checked }))
          }
        />
      </label>

      {/* Mensagens */}
      <div className="flex flex-col gap-3">
        {settings.messages.map((message, index) => (
          <div
            key={message.id}
            className="flex flex-col gap-2 rounded border p-3 sm:flex-row sm:items-center"
          >
            <input
              className="min-w-0 flex-[2] rounded border px-2 py-1"
              placeholder="Ex: Black Friday com descontos de até 40%"
              value={message.text}
              maxLength={120}
              onChange={(e) => updateMessage(message.id, "text", e.target.value)}
            />
            <input
              className="min-w-0 flex-1 rounded border px-2 py-1"
              placeholder="Link (opcional): /sale"
              value={message.link ?? ""}
              onChange={(e) => updateMessage(message.id, "link", e.target.value)}
            />
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => moveMessage(index, -1)}
                disabled={index === 0}
                aria-label="Mover para cima"
                className="cursor-pointer p-1 disabled:cursor-default disabled:opacity-30"
              >
                <FiArrowUp size={18} />
              </button>
              <button
                type="button"
                onClick={() => moveMessage(index, 1)}
                disabled={index === settings.messages.length - 1}
                aria-label="Mover para baixo"
                className="cursor-pointer p-1 disabled:cursor-default disabled:opacity-30"
              >
                <FiArrowDown size={18} />
              </button>
              <button
                type="button"
                onClick={() => removeMessage(message.id)}
                aria-label="Remover mensagem"
                className="cursor-pointer p-1 text-red-600 hover:text-red-700"
              >
                <FiTrash2 size={18} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Velocidade */}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <span className="text-sm font-medium">Velocidade</span>
        {SPEED_OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() =>
              setSettings((prev) => ({ ...prev, speed: option.value }))
            }
            className={`cursor-pointer rounded border px-3 py-1 text-sm ${
              settings.speed === option.value
                ? "border-black bg-black text-white"
                : "border-neutral-300"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      {/* Pré-visualização */}
      <div className="mt-6">
        <p className="mb-2 text-sm font-medium">Pré-visualização</p>
        <div className="overflow-hidden rounded border">
          {settings.messages.some((m) => m.text.trim()) ? (
            <AnnouncementBarView settings={settings} preview />
          ) : (
            <p className="p-3 text-sm text-neutral-500">
              Escreva uma mensagem para ver a faixa.
            </p>
          )}
        </div>
      </div>

      <div className="mt-6 flex gap-2">
        <button
          type="button"
          onClick={addMessage}
          className="cursor-pointer rounded border px-3 py-1 text-sm"
        >
          + Adicionar mensagem
        </button>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="cursor-pointer rounded bg-primary px-3 py-1 text-sm text-white"
        >
          {saving ? "Salvando..." : "Salvar"}
        </button>
      </div>
    </div>
  );
}
