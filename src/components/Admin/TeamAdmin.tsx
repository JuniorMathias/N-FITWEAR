// src/components/Admin/TeamAdmin.tsx
import { useEffect, useState, type FormEvent } from "react";
import { FirebaseError } from "firebase/app";
import { HiOutlineUserPlus } from "react-icons/hi2";
import { useAuth } from "../../context/AuthContext";
import {
  createTeamMember,
  revokeTeamMember,
  subscribeToTeam,
  type TeamMember,
} from "../../services/teamService";
import { useToast } from "../ui/Toast/ToastContext";

const inputClass =
  "h-11 w-full rounded-lg border border-tertiary bg-white px-3 text-sm outline-none transition focus:border-primary";

function friendlyError(error: unknown) {
  if (error instanceof FirebaseError) {
    if (error.code === "auth/email-already-in-use") return "Já existe uma conta com este e-mail.";
    if (error.code === "auth/invalid-email") return "E-mail inválido.";
    if (error.code === "auth/weak-password") return "A senha precisa ter pelo menos 6 caracteres.";
    if (error.code === "permission-denied") return "Sem permissão. Confira as regras do Firestore.";
  }
  return "Não foi possível criar a conta.";
}

export default function TeamAdmin() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [team, setTeam] = useState<TeamMember[] | null>(null);
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => subscribeToTeam(setTeam), []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.firstName.trim() || !form.email.trim()) {
      addToast("Preencha nome e e-mail.", "error");
      return;
    }
    if (form.password.length < 6) {
      addToast("A senha precisa ter pelo menos 6 caracteres.", "error");
      return;
    }
    setSaving(true);
    try {
      await createTeamMember(form);
      addToast("Conta criada! Envie o e-mail e a senha para a pessoa.", "success");
      setForm({ firstName: "", lastName: "", email: "", password: "" });
    } catch (error) {
      console.error(error);
      addToast(friendlyError(error), "error");
    } finally {
      setSaving(false);
    }
  }

  async function revoke(member: TeamMember) {
    if (
      !window.confirm(
        `Tirar o acesso de ${member.firstName || member.email || "esta pessoa"} ao painel?`
      )
    )
      return;
    try {
      await revokeTeamMember(member.uid);
      addToast("Acesso removido.", "success");
    } catch (error) {
      console.error(error);
      addToast("Não foi possível remover o acesso.", "error");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold">Equipe</h1>
        <p className="mt-1 text-sm text-neutral">
          Só quem está nesta lista consegue entrar no painel. O cadastro pelo site foi fechado.
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <section className="rounded-2xl border border-tertiary bg-white/70 p-5 md:p-6">
          <h2 className="mb-4 font-display text-2xl italic">Pessoas com acesso</h2>
          {team === null ? (
            <p className="text-sm text-neutral">Carregando...</p>
          ) : (
            <ul className="flex flex-col">
              {team.map((member) => {
                // Se o documento não tiver e-mail, usa o da própria conta logada
                const m =
                  member.uid === user?.uid && !member.email
                    ? { ...member, email: user?.email ?? "" }
                    : member;
                return (
                  <li
                    key={m.uid}
                    className="flex items-center justify-between gap-4 border-b border-tertiary/60 py-3 last:border-0"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold uppercase text-secondary">
                        {(m.firstName || m.email || "?").charAt(0)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {[m.firstName, m.lastName].filter(Boolean).join(" ") || "Sem nome"}
                          {m.uid === user?.uid && (
                            <span className="ml-2 rounded-full bg-secondary px-2 py-0.5 text-[11px] text-neutral">
                              você
                            </span>
                          )}
                        </p>
                        <p className="truncate text-xs text-neutral">
                          {m.email || "E-mail não cadastrado"}
                        </p>
                      </div>
                    </div>
                    {m.uid !== user?.uid && (
                      <button
                        type="button"
                        onClick={() => revoke(m)}
                        className="cursor-pointer rounded-lg border border-tertiary px-3 py-1.5 text-xs text-red-700 transition hover:border-red-700"
                      >
                        Remover acesso
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-4 rounded-2xl border border-tertiary bg-white/70 p-5 md:p-6"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-secondary">
              <HiOutlineUserPlus size={18} />
            </span>
            <h2 className="font-display text-2xl italic">Nova conta</h2>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-neutral">Nome</span>
              <input
                className={inputClass}
                value={form.firstName}
                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-neutral">Sobrenome</span>
              <input
                className={inputClass}
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
              />
            </label>
          </div>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-neutral">E-mail</span>
            <input
              type="email"
              className={inputClass}
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              autoComplete="off"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-neutral">Senha provisória</span>
            <input
              type="text"
              className={inputClass}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              autoComplete="new-password"
            />
            <span className="text-xs text-neutral">
              Mínimo de 6 caracteres. Envie para a pessoa por um canal seguro.
            </span>
          </label>
          <button
            type="submit"
            disabled={saving}
            className="h-11 cursor-pointer rounded-lg bg-primary text-sm font-medium text-secondary transition hover:bg-primary/85 disabled:opacity-50"
          >
            {saving ? "Criando..." : "Criar conta"}
          </button>
        </form>
      </div>
    </div>
  );
}
