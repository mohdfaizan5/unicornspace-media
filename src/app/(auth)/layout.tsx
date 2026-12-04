import type { Metadata } from "next";
import { AuthFrame } from "@/features/auth/components/auth-frame";

export const metadata: Metadata = {
  title: { default: "Studio sign in", template: "%s | Unicorn Space Studio" },
  robots: { index: false, follow: false },
};

export default function AuthLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <AuthFrame>{children}</AuthFrame>;
}
