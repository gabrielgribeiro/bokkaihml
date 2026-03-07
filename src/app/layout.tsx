import type { Metadata } from "next";
import { Toaster } from "sonner";
import { NavigationProgress } from "@/components/ui/navigation-progress";
import "./globals.css";

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://bokkai.com.br";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "Bokkai — Agendamento online para seu negócio",
    template: "%s | Bokkai",
  },
  description: "Seus clientes agendam sozinhos, 24h por dia. Você só confirma e atende.",
  keywords: "agendamento online, barbearia, clínica, personal trainer, micro empreendedor",
  authors: [{ name: "Bokkai" }],
  creator: "Bokkai",
  openGraph: {
    title: "Bokkai — Agendamento online para seu negócio",
    description: "Seus clientes agendam sozinhos, 24h por dia. Você só confirma e atende.",
    type: "website",
    locale: "pt_BR",
    siteName: "Bokkai",
  },
  twitter: {
    card: "summary_large_image",
    title: "Bokkai — Agendamento online para seu negócio",
    description: "Seus clientes agendam sozinhos, 24h por dia. Você só confirma e atende.",
  },
  robots: {
    index: true,
    follow: true,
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
