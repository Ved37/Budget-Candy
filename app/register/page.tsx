import { SignUpForm } from "@/components/auth/SignUpForm";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Register - Budget Candy",
  description: "Create your Budget Candy account",
};

export default function RegisterPage() {
  return <SignUpForm />;
}
