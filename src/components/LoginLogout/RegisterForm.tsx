import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { FormButton } from "../ui/Button/FormButton";
import { FormInput } from "../ui/Form/FormInput";
import { FormPassword } from "./FormPassword";
import { registerUser } from "../../firebase/auth";
import { useToast } from "../ui/Toast/ToastContext";

export function RegisterForm() {
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const navigate = useNavigate();
  const { addToast } = useToast();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (form.password !== form.confirmPassword) {
      addToast("As senhas não coincidem", "error");
      return;
    }

    try {
      await registerUser({
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        password: form.password,
      });

      addToast("Conta criada com sucesso!", "success");

      navigate("/admin/addproduto");
    } catch (error: any) {
      addToast(error.message, "error");
    }
  }

  return (
    <form className="space-y-6" onSubmit={handleSubmit}>
      <FormInput
        label="Nome"
        value={form.firstName}
        onChange={(e) =>
          setForm({ ...form, firstName: e.target.value })
        }
      />

      <FormInput
        label="Sobrenome"
        value={form.lastName}
        onChange={(e) =>
          setForm({ ...form, lastName: e.target.value })
        }
      />

      <FormInput
        label="Email"
        value={form.email}
        onChange={(e) =>
          setForm({ ...form, email: e.target.value })
        }
      />

      <FormPassword
        label="Senha"
        value={form.password}
        onChange={(e) =>
          setForm({ ...form, password: e.target.value })
        }
      />

      <FormPassword
        label="Confirmar Senha"
        value={form.confirmPassword}
        onChange={(e) =>
          setForm({ ...form, confirmPassword: e.target.value })
        }
      />

      <FormButton>Criar Conta</FormButton>

      <p className="text-center">
        Já possui uma conta?{" "}
        <Link to="/admin/login" className="font-semibold text-primary">
          Entrar
        </Link>
      </p>
    </form>
  );
}