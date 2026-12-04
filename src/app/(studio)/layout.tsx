import type { Metadata } from "next";
import { ToastProvider } from "@/components/ui/toast";
import { StudioGate } from "@/features/studio/components/studio-gate";

export const metadata: Metadata = {
  title: { default: "Studio", template: "%s | Unicorn Space Media" },
  robots: { index: false, follow: false },
};

export default function StudioLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <ToastProvider>
      <StudioGate>{children}</StudioGate>
    </ToastProvider>
  );
}
