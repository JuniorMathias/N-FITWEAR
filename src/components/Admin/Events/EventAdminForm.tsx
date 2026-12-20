// src/components/Admin/Events/EventAdminForm.tsx
import { useRef, useState, type ReactNode } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { HiOutlineArrowTopRightOnSquare, HiOutlinePhoto, HiOutlineTrash } from "react-icons/hi2";
import { useEvent } from "../../../hooks/useEvents";
import {
  createEvent,
  deleteEvent,
  updateEvent,
  uploadEventImage,
} from "../../../services/eventService";
import { EMPTY_EVENT, type EventInput, type EventStatus, type StoreEvent } from "../../../types/event";
import { formatHour, slugify, toDate } from "../../../utils/eventFormat";
import { useToast } from "../../ui/Toast/ToastContext";
import { Toggle } from "./Toggle";
import logo from "../../../assets/logo/logo-nfitwear.png";

const inputClass =
  "h-11 w-full rounded-lg border border-tertiary bg-white px-3 text-sm outline-none transition focus:border-primary";

function Card({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-tertiary bg-white/70 p-5 md:p-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 className="font-display text-2xl italic">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

function Label({ text, children, className = "" }: { text: string; children: ReactNode; className?: string }) {
  return (
    <label className={`flex flex-col gap-1.5 ${className}`}>
      <span className="text-xs font-medium text-neutral">{text}</span>
      {children}
    </label>
  );
}

function SwitchRow({
  title,
  sub,
  checked,
  onChange,
  locked,
}: {
  title: string;
  sub: string;
  checked?: boolean;
  onChange?: (v: boolean) => void;
  locked?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-tertiary/60 py-3 last:border-0">
      <div>
        <p className="text-sm font-medium">{title}</p>
        <p className="text-xs text-neutral">{sub}</p>
      </div>
      {locked ? (
        <span className="text-xs text-neutral">sempre</span>
      ) : (
        <Toggle checked={Boolean(checked)} onChange={(v) => onChange?.(v)} label={title} />
      )}
    </div>
  );
}

function toInput(event: StoreEvent): EventInput {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { id, registeredCount, startAt, endAt, createdAt, slug, ...rest } = event;
  return { ...EMPTY_EVENT, ...rest, fields: { ...EMPTY_EVENT.fields, ...rest.fields } };
}

export default function EventAdminForm() {
  const { id } = useParams();
  const { event, loading } = useEvent(id);

  if (id && loading) return <p className="p-4 text-sm text-neutral">Carregando...</p>;
  if (id && !event) return <p className="p-4 text-sm text-neutral">Evento não encontrado.</p>;

  // key: recomeça o formulário se trocar de evento
  return <EventFormScreen key={id ?? "novo"} event={event} />;
}

function EventFormScreen({ event }: { event: StoreEvent | null }) {
  const id = event?.id;
  const isNew = !event;
  const navigate = useNavigate();
  const { addToast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState<EventInput>(() => (event ? toInput(event) : EMPTY_EVENT));
  const [saving, setSaving] = useState<EventStatus | null>(null);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    if (!event) return;
    const n = event.registeredCount;
    const ok = window.confirm(
      `Excluir o evento "${event.title}"?\n\n` +
        (n > 0 ? `As ${n} inscrições também serão apagadas. ` : "") +
        "Isso não pode ser desfeito."
    );
    if (!ok) return;
    setDeleting(true);
    try {
      await deleteEvent(event.id);
      addToast("Evento excluído.", "success");
      navigate("/admin/eventos");
    } catch (error) {
      console.error(error);
      addToast("Erro ao excluir o evento.", "error");
      setDeleting(false);
    }
  }

  function set<K extends keyof EventInput>(key: K, value: EventInput[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleImage(file: File) {
    setUploading(true);
    try {
      set("imageUrl", await uploadEventImage(file));
    } catch (error) {
      console.error(error);
      addToast("Erro ao enviar a imagem.", "error");
    } finally {
      setUploading(false);
    }
  }

  function validate(status: EventStatus): string | null {
    if (!form.title.trim()) return "Dê um nome ao evento.";
    if (status === "draft") return null;
    if (!form.date || !form.startTime) return "Informe a data e o horário de início.";
    if (!form.place.trim()) return "Informe o local do evento.";
    if (form.endTime && toDate(form.date, form.endTime) <= toDate(form.date, form.startTime)) {
      return "O término precisa ser depois do início.";
    }
    if (form.capacity != null && form.capacity < (event?.registeredCount ?? 0)) {
      return `O limite não pode ser menor que os ${event?.registeredCount} inscritos.`;
    }
    if (!form.imageUrl) return "Envie uma imagem para o evento.";
    return null;
  }

  async function save(status: EventStatus) {
    const error = validate(status);
    if (error) {
      addToast(error, "error");
      return;
    }
    // Rascunho precisa de data para ordenar a lista
    const data: EventInput = {
      ...form,
      status,
      date: form.date || new Date().toISOString().slice(0, 10),
      startTime: form.startTime || "09:00",
    };
    setSaving(status);
    try {
      if (isNew) {
        await createEvent(data);
      } else {
        await updateEvent(id!, data);
      }
      addToast(status === "published" ? "Evento publicado!" : "Rascunho salvo.", "success");
      navigate("/admin/eventos");
    } catch (err) {
      console.error(err);
      addToast("Erro ao salvar o evento.", "error");
    } finally {
      setSaving(null);
    }
  }

  const endText =
    form.date && (form.endTime || form.startTime)
      ? `${form.date.split("-").reverse().slice(0, 2).join("/")}, ${formatHour(form.endTime || form.startTime)}`
      : "";
  const slugPreview = event?.slug ?? (slugify(form.title) || "nome-do-evento");
  const isPublished = event?.status === "published";

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-neutral">
            <Link to="/admin/eventos" className="hover:underline">Eventos</Link> /
          </p>
          <h1 className="text-xl font-semibold">{isNew ? "Novo evento" : "Editar evento"}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {!isNew && event && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting || saving !== null}
              className="flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-tertiary bg-white/70 px-4 text-sm text-red-700 transition hover:border-red-700 hover:bg-red-50 disabled:opacity-50"
            >
              <HiOutlineTrash size={16} /> {deleting ? "Excluindo..." : "Excluir"}
            </button>
          )}
          {!isNew && event && (
            <a
              href={`/evento/${event.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-10 items-center gap-2 rounded-lg border border-tertiary bg-white/70 px-4 text-sm transition hover:border-primary"
            >
              <HiOutlineArrowTopRightOnSquare size={16} /> Ver página
            </a>
          )}
          <button
            type="button"
            onClick={() => save("draft")}
            disabled={saving !== null || uploading}
            className="flex h-10 cursor-pointer items-center rounded-lg border border-tertiary bg-white/70 px-4 text-sm transition hover:border-primary disabled:opacity-50"
          >
            {saving === "draft" ? "Salvando..." : isPublished ? "Mover para rascunho" : "Salvar rascunho"}
          </button>
          <button
            type="button"
            onClick={() => save("published")}
            disabled={saving !== null || uploading}
            className="flex h-10 cursor-pointer items-center rounded-lg bg-primary px-5 text-sm font-medium text-secondary transition hover:bg-primary/85 disabled:opacity-50"
          >
            {saving === "published" ? "Publicando..." : isPublished ? "Salvar alterações" : "Publicar evento"}
          </button>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <div className="flex min-w-0 flex-col gap-6">
          <Card title="Informações">
            <div className="flex flex-col gap-4">
              <Label text="Nome do evento">
                <input className={inputClass} value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="Ex: Aulão de Verão N·Fitwear" />
              </Label>
              <Label text="Descrição">
                <textarea
                  className="min-h-24 w-full rounded-lg border border-tertiary bg-white p-3 text-sm leading-relaxed outline-none transition focus:border-primary"
                  value={form.description}
                  onChange={(e) => set("description", e.target.value)}
                  placeholder="Conte como vai ser o evento"
                />
              </Label>
              <div className="grid gap-4 sm:grid-cols-3">
                <Label text="Data">
                  <input type="date" className={inputClass} value={form.date} onChange={(e) => set("date", e.target.value)} />
                </Label>
                <Label text="Início">
                  <input type="time" className={inputClass} value={form.startTime} onChange={(e) => set("startTime", e.target.value)} />
                </Label>
                <Label text="Término">
                  <input type="time" className={inputClass} value={form.endTime} onChange={(e) => set("endTime", e.target.value)} />
                </Label>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Label text="Local">
                  <input className={inputClass} value={form.place} onChange={(e) => set("place", e.target.value)} placeholder="Ex: Espaço Beira-Mar" />
                </Label>
                <Label text="Endereço / link do mapa">
                  <input className={inputClass} value={form.address} onChange={(e) => set("address", e.target.value)} placeholder="Endereço ou link do Google Maps" />
                </Label>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Label text="Limite de vagas (vazio = sem limite)">
                  <input
                    type="number"
                    min={1}
                    className={inputClass}
                    value={form.capacity ?? ""}
                    onChange={(e) => set("capacity", e.target.value ? Math.max(1, Number(e.target.value)) : null)}
                  />
                </Label>
                <Label text="Inscrições até (opcional)">
                  <input
                    type="datetime-local"
                    className={inputClass}
                    value={form.registrationDeadline}
                    onChange={(e) => set("registrationDeadline", e.target.value)}
                  />
                </Label>
              </div>
            </div>
          </Card>

          <Card
            title="Programação"
            aside={<span className="text-xs text-neutral">opcional · aparece na página</span>}
          >
            <div className="flex flex-col gap-3">
              {form.program.map((item, index) => (
                <div key={item.id} className="grid gap-2 sm:grid-cols-[140px_1fr_1fr_auto]">
                  <input
                    type="time"
                    aria-label="Horário"
                    className={inputClass}
                    value={item.time}
                    onChange={(e) =>
                      set("program", form.program.map((p, i) => (i === index ? { ...p, time: e.target.value } : p)))
                    }
                  />
                  <input
                    aria-label="Atividade"
                    placeholder="Atividade (ex: Treino funcional)"
                    className={inputClass}
                    value={item.title}
                    onChange={(e) =>
                      set("program", form.program.map((p, i) => (i === index ? { ...p, title: e.target.value } : p)))
                    }
                  />
                  <input
                    aria-label="Detalhe"
                    placeholder="Detalhe (opcional)"
                    className={inputClass}
                    value={item.description ?? ""}
                    onChange={(e) =>
                      set("program", form.program.map((p, i) => (i === index ? { ...p, description: e.target.value } : p)))
                    }
                  />
                  <button
                    type="button"
                    onClick={() => set("program", form.program.filter((_, i) => i !== index))}
                    aria-label="Remover item"
                    className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg text-red-600 hover:bg-red-50"
                  >
                    <HiOutlineTrash size={18} />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  set("program", [
                    ...form.program,
                    { id: crypto.randomUUID(), time: "", title: "", description: "" },
                  ])
                }
                className="self-start cursor-pointer rounded-lg border border-dashed border-tertiary px-4 py-2 text-sm transition hover:border-primary"
              >
                + Adicionar horário
              </button>
            </div>
          </Card>

          <Card
            title="Formulário de inscrição"
            aside={<span className="text-xs text-neutral">o que o participante preenche</span>}
          >
            <SwitchRow title="Nome completo" sub="Obrigatório" locked />
            <SwitchRow title="WhatsApp" sub="Obrigatório" locked />
            <SwitchRow title="E-mail" sub="Obrigatório (recebe a confirmação)" locked />
            <SwitchRow
              title="Instagram"
              sub="Opcional"
              checked={form.fields.instagram}
              onChange={(v) => set("fields", { ...form.fields, instagram: v })}
            />
            <SwitchRow
              title="Tamanho que usa"
              sub="Opcional"
              checked={form.fields.size}
              onChange={(v) => set("fields", { ...form.fields, size: v })}
            />
            <SwitchRow
              title="Como conheceu a marca"
              sub="Opcional"
              checked={form.fields.howFound}
              onChange={(v) => set("fields", { ...form.fields, howFound: v })}
            />
          </Card>

          <Card title="E-mail de confirmação">
            <Label text="Mensagem extra (opcional)">
              <textarea
                className="min-h-16 w-full rounded-lg border border-tertiary bg-white p-3 text-sm outline-none transition focus:border-primary"
                value={form.emailMessage}
                onChange={(e) => set("emailMessage", e.target.value)}
                placeholder="Ex: Traga sua garrafinha de água e chegue 15 minutos antes."
              />
            </Label>
            <p className="mt-3 text-xs text-neutral">
              O e-mail já inclui nome, nº de inscrição, data, local e os best sellers da loja.
            </p>
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <Card title="Imagem">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleImage(file);
                e.target.value = "";
              }}
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="relative block h-56 w-full cursor-pointer overflow-hidden rounded-xl bg-tertiary/30"
            >
              {form.imageUrl ? (
                <img src={form.imageUrl} alt="" className="h-full w-full object-cover object-[center_28%]" />
              ) : (
                <span className="flex h-full flex-col items-center justify-center gap-2 text-sm text-neutral">
                  <HiOutlinePhoto size={26} /> Enviar imagem
                </span>
              )}
              {form.imageUrl && (
                <span className="absolute bottom-3 right-3 rounded-lg bg-white/90 px-3 py-1.5 text-xs font-medium">
                  Trocar imagem
                </span>
              )}
              {uploading && (
                <span className="absolute inset-0 flex items-center justify-center bg-white/70 text-sm">
                  Enviando...
                </span>
              )}
            </button>
            <p className="mt-3 text-xs text-neutral">Recomendado 1600 × 1200 px</p>
          </Card>

          <Card title="Publicação">
            <SwitchRow
              title="Visível no site"
              sub="mostra “Evento” no menu"
              checked={form.visible}
              onChange={(v) => set("visible", v)}
            />
            <SwitchRow
              title="Mostrar best sellers"
              sub="na página e no e-mail"
              checked={form.showBestSellers}
              onChange={(v) => set("showBestSellers", v)}
            />
            <div className="mt-4 rounded-xl bg-secondary p-4">
              <p className="mb-2 text-[11px] uppercase tracking-[2px] text-neutral">Prévia do menu</p>
              <div className="flex items-center justify-between gap-3 rounded-lg bg-white px-4 py-3 text-xs font-medium">
                <img src={logo} alt="" className="h-4" />
                <span className="flex items-center gap-2">
                  SALE · SHOP NOW
                  {form.visible && (
                    <>
                      {" · "}
                      <span className="flex items-center gap-1.5 font-semibold">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#722F37]" />
                        EVENTO
                      </span>
                    </>
                  )}
                </span>
              </div>
              <p className="mt-3 text-xs text-neutral">
                {!form.visible
                  ? "O evento não aparece no site enquanto estiver oculto."
                  : endText
                    ? `Some do menu automaticamente depois de ${endText}.`
                    : "Some do menu automaticamente quando o evento terminar."}
              </p>
            </div>
          </Card>

          <section className="rounded-2xl border border-tertiary bg-white/70 p-5 md:p-6">
            <p className="text-xs uppercase tracking-[2px] text-neutral">Link da página</p>
            <p className="mt-1 truncate font-mono text-sm">nfitwear.com.br/evento/{slugPreview}</p>
            {isNew && <p className="mt-1 text-xs text-neutral">definido ao salvar</p>}
          </section>
        </div>
      </div>
    </div>
  );
}
