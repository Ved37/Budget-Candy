import { LoginForm } from "@/components/auth/LoginForm";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Login - Budget Candy",
  description: "Sign in to your Budget Candy account",
};

export default function LoginPage() {
  return <LoginForm />;
}
