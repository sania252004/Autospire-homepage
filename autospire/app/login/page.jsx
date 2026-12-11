import { Suspense } from "react";
import LoginForm from "@/components/Auth/LoginForm";

export const metadata = { title: "Log in — Karevo" };

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}