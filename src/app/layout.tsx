import type { Metadata } from "next";
import { Toaster } from "sonner";
import { NavigationProgress } from "@/components/ui/navigation-progress";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bokkai — Agendamento online para seu negócio",
  description: "Seus clientes agendam sozinhos, 24h por dia. Você só confirma e atende.",
  keywords: "agendamento online, barbearia, clínica, personal trainer, micro empreendedor",
  openGraph: {
    title: "Bokkai — Agendamento online para seu negócio",
    description: "Seus clientes agendam sozinhos, 24h por dia. Você só confirma e atende.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className="font-sans">
        <NavigationProgress />
        {children}
        <Toaster
          position="bottom-right"
          toastOptions={{
            duration: 4000,
            style: {
              fontFamily: "var(--font-inter)",
            },
          }}
          richColors
          closeButton
        />
      </body>
    </html>
  );
}
