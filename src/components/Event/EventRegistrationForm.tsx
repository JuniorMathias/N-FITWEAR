// src/components/Event/EventRegistrationForm.tsx
import { useState, type FormEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { HiOutlineArrowRight, HiCheck } from "react-icons/hi2";
import {
  HOW_FOUND_OPTIONS,
  SIZE_OPTIONS,
  type RegistrationInput,
  type StoreEvent,
} from "../../types/event";
import { maskPhone } from "../../utils/eventFormat";

interface Props {
  event: StoreEvent;
  onSubmit: (input: RegistrationInput) => Promise<void>;
}

const inputClass =
  "h-12 w-full rounded-lg border border-tertiary bg-white px-4 text-[15px] outline-none transition placeholder:text-neutral/60 focus:border-primary";

function Field({
  label,
  required,
  hint,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-[11px] font-semibold uppercase tracking-[2px]">
        {label}{" "}
        {required ? (
          <span className="text-[#722F37]">*</span>
        ) : (
          <span className="normal-case tracking-normal text-neutral">(opcional)</span>
        )}
      </span>
      {children}
      {error ? (
        <span className="text-xs text-red-700">{error}</span>
      ) : (
        hint && <span className="text-xs text-neutral">{hint}</span>
      )}
    </label>
  );
}

function Checkbox({
  checked,
  onChange,
  children,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  children: ReactNode;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3 text-sm text-neutral">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="peer sr-only"
      />
      <span
        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition peer-focus-visible:ring-2 peer-focus-visible:ring-primary/40 ${
          checked ? "border-primary bg-primary text-white" : "border-tertiary bg-white"
        }`}
      >
        {checked && <HiCheck size={14} />}
      </span>
      <span>{children}</span>
    </label>
  );
}

export function EventRegistrationForm({ event, onSubmit }: Props) {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    instagram: "",
    size: "",
    howFound: "",
    privacy: false,
    marketingOptIn: false,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const remaining =
    event.capacity != null ? Math.max(0, event.capacity - event.registeredCount) : null;

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: "" }));
  }

  function validate() {
    const next: Record<string, string> = {};
    if (form.name.trim().split(/\s+/).length < 2) next.name = "Informe nome e sobrenome.";
    if (form.phone.replace(/\D/g, "").length < 10) next.phone = "Informe um WhatsApp válido com DDD.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = "Informe um e-mail válido.";
    if (!form.privacy) next.privacy = "Para se inscrever, aceite a política de privacidade.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError("");
    if (!validate()) return;

    setSubmitting(true);
    try {
      const instagram = form.instagram.trim();
      await onSubmit({
        name: form.name,
        phone: form.phone,
        email: form.email,
        instagram: event.fields.instagram && instagram
          ? `@${instagram.replace(/^@+/, "")}`
          : "",
        size: event.fields.size ? form.size : "",
        howFound: event.fields.howFound ? form.howFound : "",
        marketingOptIn: form.marketingOptIn,
      });
    } catch (error) {
      setFormError(
        error instanceof Error && error.message
          ? error.message
          : "Não foi possível concluir sua inscrição. Tente novamente."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-2xl border border-tertiary bg-white/80 p-6 shadow-[0_20px_60px_-30px_rgba(0,0,0,.35)] backdrop-blur md:p-8"
    >
      <div className="mb-6 flex items-center justify-between gap-4">
        <h2 className="font-display text-3xl italic">Garanta sua vaga</h2>
        <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium">Gratuito</span>
      </div>

      <div className="flex flex-col gap-5">
        <Field label="Nome completo" required error={errors.name}>
          <input
            className={inputClass}
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
            placeholder="Como podemos te chamar?"
            autoComplete="name"
          />
        </Field>

        <div className={`grid gap-4 ${event.fields.instagram ? "sm:grid-cols-2" : ""}`}>
          <Field label="WhatsApp" required error={errors.phone}>
            <input
              className={inputClass}
              value={form.phone}
              onChange={(e) => set("phone", maskPhone(e.target.value))}
              placeholder="(85) 9 9999-9999"
              inputMode="tel"
              autoComplete="tel"
            />
          </Field>
          {event.fields.instagram && (
            <Field label="Instagram">
              <input
                className={inputClass}
                value={form.instagram}
                onChange={(e) => set("instagram", e.target.value)}
                placeholder="@seuperfil"
                autoCapitalize="none"
              />
            </Field>
          )}
        </div>

        <Field
          label="E-mail"
          required
          error={errors.email}
          hint="Enviamos a confirmação da inscrição para este e-mail."
        >
          <input
            className={inputClass}
            type="email"
            value={form.email}
            onChange={(e) => set("email", e.target.value)}
            placeholder="voce@email.com"
            autoComplete="email"
          />
        </Field>

        {event.fields.size && (
          <div className="flex flex-col gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[2px]">
              Tamanho que você usa{" "}
              <span className="normal-case tracking-normal text-neutral">(opcional)</span>
            </span>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Tamanho">
              {SIZE_OPTIONS.map((size) => (
                <button
                  key={size}
                  type="button"
                  aria-pressed={form.size === size}
                  onClick={() => set("size", form.size === size ? "" : size)}
                  className={`flex h-11 w-12 cursor-pointer items-center justify-center rounded-lg border text-sm font-medium transition ${
                    form.size === size
                      ? "border-primary bg-primary text-secondary"
                      : "border-tertiary bg-white hover:border-primary"
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>
        )}

        {event.fields.howFound && (
          <Field label="Como conheceu a N·Fitwear?">
            <select
              className={`${inputClass} cursor-pointer`}
              value={form.howFound}
              onChange={(e) => set("howFound", e.target.value)}
            >
              <option value="">Selecione</option>
              {HOW_FOUND_OPTIONS.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </Field>
        )}

        <div className="flex flex-col gap-3">
          <Checkbox checked={form.privacy} onChange={(v) => set("privacy", v)}>
            Li e aceito a{" "}
            <Link to="/privacidade" target="_blank" className="underline">
              política de privacidade
            </Link>{" "}
            e autorizo o contato sobre o evento.
          </Checkbox>
          {errors.privacy && <span className="text-xs text-red-700">{errors.privacy}</span>}
          <Checkbox checked={form.marketingOptIn} onChange={(v) => set("marketingOptIn", v)}>
            Quero receber novidades e ofertas da N·Fitwear.
          </Checkbox>
        </div>

        {formError && (
          <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">
            {formError}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="btn-shine mt-1 flex h-14 cursor-pointer items-center justify-center gap-3 bg-primary text-xs font-bold uppercase tracking-[3px] text-white transition disabled:cursor-wait disabled:opacity-70"
        >
          {submitting ? "Confirmando..." : "Confirmar inscrição"}
          {!submitting && <HiOutlineArrowRight size={16} />}
        </button>

        <p className="text-center text-xs text-neutral">
          {remaining != null
            ? `${remaining} ${remaining === 1 ? "vaga restante" : "vagas restantes"} · `
            : ""}
          leva menos de 1 minuto
        </p>
      </div>
    </form>
  );
}
