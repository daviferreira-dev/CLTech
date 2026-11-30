import { Suspense } from "react";
import { LoginForm } from "./LoginForm";
import { linkedinEnabled } from "@/server/auth/oauth-email";

export const metadata = { title: "Entrar" };

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm linkedInEnabled={linkedinEnabled()} />
    </Suspense>
  );
}
