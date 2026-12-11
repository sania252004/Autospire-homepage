import { Suspense } from "react";
import RegisterForm from "@/components/Auth/RegisterForm";

export const metadata = { title: "Create account — Karevo" };

export default function RegisterPage() {
  return (
    <Suspense fallback={null}>
      <RegisterForm />
    </Suspense>
  );
}