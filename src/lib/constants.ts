export const COLORS = {
  primary: "#1E3A5F",
  secondary: "#00C9A7",
  background: "#F8FAFE",
  text: "#1A1A2E",
  accent: "#FF6B35",
} as const;

export const APP_NAME = "Bokkai";
export const APP_DESCRIPTION =
  "Agendamento online para micro empreendedores";
export const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://bokkai.com.br";

export const TIMEZONE = "America/Sao_Paulo";
export const CURRENCY = "BRL";

export const BUSINESS_TYPES = {
  barbershop: "Barbearia",
  clinic: "Clínica",
  personal_trainer: "Personal Trainer",
  other: "Outro",
} as const;

export const SLOT_INTERVALS = [15, 30, 45, 60] as const;
