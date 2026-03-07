import type { LucideIcon } from "lucide-react";
import {
  Scissors,
  Sparkles,
  PawPrint,
  Stethoscope,
  Dumbbell,
  Palette,
  Brain,
  Camera,
  Building2,
  MapPin,
  Car,
  ArrowLeftRight,
} from "lucide-react";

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
  aesthetics: "Clínica de Estética",
  petshop: "Pet Shop",
  dentist: "Dentista",
  personal_trainer: "Personal Trainer",
  tattoo: "Tatuador(a)",
  therapist: "Terapeuta",
  photographer: "Fotógrafo(a)",
  other: "Outro",
} as const;

export const BUSINESS_TYPE_ICONS: Record<string, LucideIcon> = {
  barbershop: Scissors,
  aesthetics: Sparkles,
  petshop: PawPrint,
  dentist: Stethoscope,
  personal_trainer: Dumbbell,
  tattoo: Palette,
  therapist: Brain,
  photographer: Camera,
  other: Building2,
};

export const SERVICE_MODES = {
  presencial: "Presencial",
  domicilio: "A domicílio",
  hibrido: "Híbrido",
} as const;

export const SERVICE_MODE_ICONS: Record<string, LucideIcon> = {
  presencial: MapPin,
  domicilio: Car,
  hibrido: ArrowLeftRight,
};

export const DEFAULT_CATEGORIES_BY_TYPE: Record<string, { name: string; slug: string }[]> = {
  barbershop: [
    { name: "Corte", slug: "corte" },
    { name: "Barba", slug: "barba" },
    { name: "Combo", slug: "combo" },
    { name: "Coloração", slug: "coloracao" },
    { name: "Tratamento", slug: "tratamento" },
    { name: "Infantil", slug: "infantil" },
  ],
  aesthetics: [
    { name: "Limpeza de Pele", slug: "limpeza-de-pele" },
    { name: "Depilação", slug: "depilacao" },
    { name: "Massagem", slug: "massagem" },
    { name: "Procedimento Facial", slug: "procedimento-facial" },
    { name: "Procedimento Corporal", slug: "procedimento-corporal" },
  ],
  petshop: [
    { name: "Banho", slug: "banho" },
    { name: "Tosa", slug: "tosa" },
    { name: "Banho e Tosa", slug: "banho-e-tosa" },
    { name: "Veterinário", slug: "veterinario" },
    { name: "Hidratação", slug: "hidratacao" },
  ],
  dentist: [
    { name: "Consulta", slug: "consulta" },
    { name: "Limpeza", slug: "limpeza" },
    { name: "Clareamento", slug: "clareamento" },
    { name: "Ortodontia", slug: "ortodontia" },
    { name: "Restauração", slug: "restauracao" },
  ],
  personal_trainer: [
    { name: "Treino Individual", slug: "treino-individual" },
    { name: "Avaliação Física", slug: "avaliacao-fisica" },
    { name: "Treino em Grupo", slug: "treino-em-grupo" },
    { name: "Consultoria Online", slug: "consultoria-online" },
  ],
  tattoo: [
    { name: "Tatuagem Pequena", slug: "tatuagem-pequena" },
    { name: "Tatuagem Média", slug: "tatuagem-media" },
    { name: "Tatuagem Grande", slug: "tatuagem-grande" },
    { name: "Cobertura", slug: "cobertura" },
    { name: "Piercing", slug: "piercing" },
  ],
  therapist: [
    { name: "Sessão Individual", slug: "sessao-individual" },
    { name: "Sessão de Casal", slug: "sessao-de-casal" },
    { name: "Sessão Online", slug: "sessao-online" },
    { name: "Avaliação", slug: "avaliacao" },
  ],
  photographer: [
    { name: "Ensaio Individual", slug: "ensaio-individual" },
    { name: "Ensaio de Casal", slug: "ensaio-de-casal" },
    { name: "Ensaio Família", slug: "ensaio-familia" },
    { name: "Evento", slug: "evento" },
    { name: "Corporativo", slug: "corporativo" },
  ],
  other: [
    { name: "Consulta", slug: "consulta" },
    { name: "Serviço", slug: "servico" },
  ],
};

export const SLOT_INTERVALS = [15, 30, 45, 60] as const;

/** How many months ahead clients can book. */
export const MAX_BOOKING_MONTHS_AHEAD = 2;

/** Buffer in minutes added to the current time when filtering same-day slots. */
export const SAME_DAY_BOOKING_MARGIN_MINUTES = 30;

/** Maximum number of upcoming appointments shown on the dashboard. */
export const UPCOMING_APPOINTMENTS_LIMIT = 5;
