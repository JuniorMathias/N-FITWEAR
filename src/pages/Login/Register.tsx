import { AuthLayout } from "../../auth/AuthLayout";
import { RegisterForm } from "../../components/LoginLogout/RegisterForm";

export function Register() {
  return (
    <AuthLayout title="Bem Vindo" >
      <RegisterForm />
    </AuthLayout>
  );
}