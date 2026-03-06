import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: "Bokkai — Agendamento online para seu negócio",
  description:
    "Seus clientes agendam sozinhos, 24h por dia. Você só confirma e atende.",
  keywords: "agendamento online, barbearia, clínica, personal trainer, micro empreendedor",
  openGraph: {
    title: "Bokkai — Agendamento online para seu negócio",
    description:
      "Seus clientes agendam sozinhos, 24h por dia. Você só confirma e atende.",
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
      <body className={geistSans.className}>{children}</body>
    </html>
  );
}
