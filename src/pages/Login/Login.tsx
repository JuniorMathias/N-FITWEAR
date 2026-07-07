import { AuthLayout } from "../../auth/AuthLayout";
import { LoginForm } from "../../components/LoginLogout/LoginForm";

export function Login() {
  return (
    <AuthLayout title="Bem Vindo" >
      <LoginForm />
    </AuthLayout>
  );
}