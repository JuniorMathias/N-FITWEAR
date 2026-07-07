import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { FormButton } from "../ui/Button/FormButton";
import { FormInput } from "../ui/Form/FormInput";
import { FormPassword } from "./FormPassword";
import { loginUser } from "../../firebase/auth";
import { useToast } from "../ui/Toast/ToastContext";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate();
  const { addToast } = useToast();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    try {
      await loginUser(email, password);

      addToast("Login realizado com sucesso!", "success");

      navigate("/admin/addproduto");
    } catch (error: any) {
      addToast(error.message, "error");
    }
  }

  return (
    <form className="space-y-6" onSubmit={handleSubmit}>
      <FormInput
        label="Email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <FormPassword
        label="Senha"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      <FormButton>Entrar</FormButton>

      <p className="text-center">
        Não tem cadastro?{" "}
        <Link
          to="/admin/cadastro"
          className="font-semibold text-primary"
        >
          Criar Conta
        </Link>
      </p>
    </form>
  );
}