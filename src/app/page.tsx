import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  Smartphone,
  MessageCircle,
  Star,
  Users,
  BarChart3,
  UserPlus,
  Settings,
  Share2,
  CheckCircle,
  Scissors,
  Sparkles,
  PawPrint,
  Stethoscope,
  Dumbbell,
  Palette,
  Brain,
  Camera,
} from "lucide-react";
import { LandingHeader } from "@/components/landing/LandingHeader";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { ViewportFadeIn } from "@/components/ui/animations";

export const metadata: Metadata = {
  title: "Bokkai — Sua agenda no automático",
  description:
    "Plataforma de agendamento online para profissionais. Barbearias, clínicas de estética, pet shops e mais. Seus clientes agendam sozinhos, 24h.",
  keywords: [
    "agendamento online",
    "agenda profissional",
    "bokkai",
    "barbearia",
    "estética",
    "agendamento",
  ],
  openGraph: {
    title: "Bokkai — Sua agenda no automático",
    description: "Seus clientes agendam sozinhos, 24h por dia.",
    type: "website",
    locale: "pt_BR",
  },
};

const features = [
  {
    icon: Calendar,
    title: "Agendamento Online 24h",
    description:
      "Seus clientes agendam a qualquer hora, sem precisar te mandar mensagem.",
    bg: "bg-blue-50",
    color: "text-blue-600",
  },
  {
    icon: Smartphone,
    title: "Página Profissional",
    description:
      "Sua página personalizada com serviços, preços e avaliações.",
    bg: "bg-emerald-50",
    color: "text-emerald-600",
  },
  {
    icon: MessageCircle,
    title: "WhatsApp Integrado",
    description:
      "Confirmações e lembretes automáticos via WhatsApp.",
    bg: "bg-green-50",
    color: "text-green-600",
  },
  {
    icon: Star,
    title: "Avaliações",
    description:
      "Clientes avaliam com estrelas e fotos. Social proof que vende.",
    bg: "bg-yellow-50",
    color: "text-yellow-600",
  },
  {
    icon: Users,
    title: "Gestão de Equipe",
    description:
      "Adicione membros da equipe e gerencie horários.",
    bg: "bg-purple-50",
    color: "text-purple-600",
  },
  {
    icon: BarChart3,
    title: "Dashboard Completo",
    description:
      "Veja agendamentos, clientes e métricas em um só lugar.",
    bg: "bg-orange-50",
    color: "text-orange-600",
  },
];

const steps = [
  {
    icon: UserPlus,
    title: "Crie sua conta",
    description: "Cadastro gratuito em 2 minutos",
  },
  {
    icon: Settings,
    title: "Configure seus serviços",
    description: "Adicione serviços, preços e horários",
  },
  {
    icon: Share2,
    title: "Compartilhe seu link",
    description: "Envie seu link e receba agendamentos",
  },
];

import type { LucideIcon } from "lucide-react";

const segments: { icon: LucideIcon; title: string; desc: string }[] = [
  { icon: Scissors, title: "Barbearias", desc: "Gerencie cortes e agendamentos sem complicação" },
  { icon: Sparkles, title: "Clínicas de Estética", desc: "Procedimentos e consultas organizados" },
  { icon: PawPrint, title: "Pet Shops", desc: "Banho, tosa e veterinário na hora certa" },
  { icon: Stethoscope, title: "Dentistas", desc: "Consultas e retornos sem fila de espera" },
  { icon: Dumbbell, title: "Personal Trainers", desc: "Alunos agendam treinos online" },
  { icon: Palette, title: "Tatuadores", desc: "Sessões organizadas, clientes confirmados" },
  { icon: Brain, title: "Terapeutas", desc: "Agenda tranquila para você e seus pacientes" },
  { icon: Camera, title: "Fotógrafos", desc: "Ensaios e sessões agendados com antecedência" },
];

const testimonials = [
  {
    name: "João Mendes",
    role: "Barbeiro",
    comment:
      "Parei de perder tempo respondendo WhatsApp. Agora meus clientes agendam sozinhos!",
    stars: 5,
    initials: "JM",
    color: "bg-blue-500",
  },
  {
    name: "Ana Clara",
    role: "Esteticista",
    comment:
      "Minha agenda nunca esteve tão organizada. Recomendo demais!",
    stars: 5,
    initials: "AC",
    color: "bg-pink-500",
  },
  {
    name: "Carlos Lima",
    role: "Personal Trainer",
    comment:
      "O sistema de avaliações aumentou minha credibilidade. Nota 5 estrelas!",
    stars: 5,
    initials: "CL",
    color: "bg-green-500",
  },
];

const planIncludes = [
  "Agendamentos ilimitados",
  "Página profissional personalizada",
  "Confirmações via WhatsApp",
  "Sistema de avaliações com fotos",
  "Gestão de equipe",
  "Dashboard completo",
];

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <LandingHeader />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-primary px-6 pt-20 pb-28">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-secondary/10 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 h-80 w-80 rounded-full bg-accent/10 blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[500px] w-[500px] rounded-full bg-secondary/5 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-4xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-secondary/30 bg-secondary/10 px-4 py-1.5 text-sm font-medium text-secondary">
            <Sparkles className="h-4 w-4" /> Grátis para começar
          </div>

          <h1 className="font-heading text-4xl font-extrabold text-white sm:text-5xl lg:text-6xl leading-tight">
            Sua agenda no{" "}
            <span className="text-secondary">automático.</span>
          </h1>
          <p className="mt-6 text-lg text-blue-200 max-w-2xl mx-auto leading-relaxed">
            Seus clientes agendam sozinhos, 24h por dia. Sem WhatsApp, sem
            ligação, sem perder tempo.
          </p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link
              href="/register"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-secondary px-8 py-4 text-base font-bold text-white shadow-lg hover:bg-secondary/90 transition-all hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0"
            >
              Começar grátis
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#como-funciona"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-8 py-4 text-base font-semibold text-white hover:bg-white/20 transition-all"
            >
              Ver demonstração
            </a>
          </div>
          <p className="mt-4 text-xs text-blue-300">
            Sem cartão de crédito • Configure em menos de 2 minutos
          </p>

          {/* App Mockup */}
          <div className="mt-16 mx-auto max-w-2xl">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-8 backdrop-blur-sm">
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: "Agendamentos hoje", value: "12", color: "text-secondary" },
                  { label: "Novos clientes", value: "34", color: "text-accent" },
                  { label: "Avaliação média", value: "4.9 ★", color: "text-yellow-400" },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-xl bg-white/10 p-4 text-center"
                  >
                    <p className={`font-heading text-2xl font-bold ${stat.color}`}>
                      {stat.value}
                    </p>
                    <p className="text-xs text-blue-300 mt-1">{stat.label}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4 space-y-2">
                {["João - Corte + Barba - 14:00", "Maria - Escova - 15:30", "Pedro - Barba - 17:00"].map(
                  (appt) => (
                    <div
                      key={appt}
                      className="flex items-center justify-between rounded-lg bg-white/10 px-4 py-2.5"
                    >
                      <span className="text-sm text-white">{appt}</span>
                      <span className="rounded-full bg-secondary/20 px-2 py-0.5 text-xs text-secondary font-medium">
                        Confirmado
                      </span>
                    </div>
                  )
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Social Proof Strip */}
      <section className="bg-white px-6 py-10 border-b border-gray-100">
        <div className="mx-auto max-w-4xl text-center">
          <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-6">
            Feito para profissionais que vivem de agenda
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            {([
              { icon: Scissors, label: "Barbearias" },
              { icon: Sparkles, label: "Estética" },
              { icon: PawPrint, label: "Pet Shops" },
              { icon: Stethoscope, label: "Dentistas" },
              { icon: Dumbbell, label: "Personal Trainers" },
              { icon: Palette, label: "Tatuadores" },
            ] as { icon: LucideIcon; label: string }[]).map(
              (seg) => (
                <span key={seg.label} className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 bg-gray-50 px-4 py-2 rounded-full border border-gray-100">
                  <seg.icon className="h-3.5 w-3.5" /> {seg.label}
                </span>
              )
            )}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="funcionalidades" className="px-6 py-20 bg-background">
        <div className="mx-auto max-w-6xl">
          <ViewportFadeIn className="text-center mb-14">
            <h2 className="font-heading text-3xl font-bold text-primary sm:text-4xl">
              Tudo que você precisa, sem complicação
            </h2>
            <p className="mt-4 text-gray-500 max-w-xl mx-auto">
              Uma plataforma completa para gerenciar agendamentos de forma profissional
            </p>
          </ViewportFadeIn>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, i) => (
              <ViewportFadeIn key={feature.title} delay={i * 0.07} className="h-full">
                <div className="group rounded-2xl border border-gray-100 bg-white p-8 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-200 h-full">
                  <div
                    className={`mb-5 flex h-12 w-12 items-center justify-center rounded-xl ${feature.bg}`}
                  >
                    <feature.icon className={`h-6 w-6 ${feature.color}`} />
                  </div>
                  <h3 className="font-heading text-lg font-semibold text-primary">
                    {feature.title}
                  </h3>
                  <p className="mt-3 text-sm text-gray-600 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </ViewportFadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section id="como-funciona" className="px-6 py-20 bg-gray-50">
        <div className="mx-auto max-w-5xl">
          <ViewportFadeIn className="text-center mb-14">
            <h2 className="font-heading text-3xl font-bold text-primary sm:text-4xl">
              Como funciona
            </h2>
            <p className="mt-4 text-gray-500">Em 3 passos simples</p>
          </ViewportFadeIn>

          <div className="grid grid-cols-1 gap-8 sm:grid-cols-3 relative">
            {steps.map((step, i) => (
              <ViewportFadeIn key={step.title} delay={i * 0.1}>
                <div className="relative flex flex-col items-center text-center">
                  <div className="relative mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-white border-2 border-secondary/20 shadow-md">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-secondary/10">
                      <step.icon className="h-7 w-7 text-secondary" />
                    </div>
                    <span className="absolute -top-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-secondary text-xs font-bold text-white">
                      {i + 1}
                    </span>
                  </div>
                  <h3 className="font-heading text-lg font-semibold text-primary mb-2">
                    {step.title}
                  </h3>
                  <p className="text-sm text-gray-500">{step.description}</p>
                </div>
              </ViewportFadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* Segments Section */}
      <section id="segmentos" className="px-6 py-20 bg-primary">
        <div className="mx-auto max-w-6xl">
          <ViewportFadeIn className="text-center mb-14">
            <h2 className="font-heading text-3xl font-bold text-white sm:text-4xl">
              Feito para o seu negócio
            </h2>
            <p className="mt-4 text-blue-200">
              Seja qual for o seu segmento, o Bokkai se adapta a você
            </p>
          </ViewportFadeIn>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {segments.map((seg, i) => (
              <ViewportFadeIn key={seg.title} delay={i * 0.05} className="h-full">
                <div className="rounded-2xl bg-white/[0.08] border border-white/10 p-6 text-center hover:bg-white/[0.12] transition-all duration-200 h-full flex flex-col items-center justify-center">
                  <span className="text-3xl"><seg.icon className="h-8 w-8 text-secondary" /></span>
                  <h3 className="font-heading text-sm font-semibold text-white mt-3 mb-1">
                    {seg.title}
                  </h3>
                  <p className="text-xs text-blue-300 leading-relaxed">{seg.desc}</p>
                </div>
              </ViewportFadeIn>
            ))}
          </div>

          <ViewportFadeIn className="mt-8 text-center">
            <p className="text-blue-300 text-sm">E muito mais...</p>
          </ViewportFadeIn>
        </div>
      </section>

      {/* Testimonials */}
      <section id="avaliacoes" className="px-6 py-20 bg-background">
        <div className="mx-auto max-w-5xl">
          <ViewportFadeIn className="text-center mb-14">
            <h2 className="font-heading text-3xl font-bold text-primary sm:text-4xl">
              O que dizem nossos usuários
            </h2>
            <p className="mt-4 text-gray-500">
              Profissionais que transformaram sua agenda com o Bokkai
            </p>
          </ViewportFadeIn>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            {testimonials.map((t, i) => (
              <ViewportFadeIn key={t.name} delay={i * 0.1} className="h-full">
                <div className="rounded-2xl border border-gray-100 bg-white p-8 shadow-sm hover:shadow-md transition-shadow h-full flex flex-col">
                  <div className="flex gap-0.5 mb-4">
                    {Array.from({ length: t.stars }).map((_, j) => (
                      <Star key={j} className="h-4 w-4 text-yellow-400 fill-yellow-400" />
                    ))}
                  </div>
                  <p className="text-gray-700 text-sm leading-relaxed mb-6 flex-1">
                    &ldquo;{t.comment}&rdquo;
                  </p>
                  <div className="flex items-center gap-3 mt-auto">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-full ${t.color} text-white font-bold text-sm`}
                    >
                      {t.initials}
                    </div>
                    <div>
                      <p className="font-semibold text-foreground text-sm">{t.name}</p>
                      <p className="text-xs text-gray-500">{t.role}</p>
                    </div>
                  </div>
                </div>
              </ViewportFadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="precos" className="px-6 py-20 bg-gray-50">
        <div className="mx-auto max-w-md text-center">
          <ViewportFadeIn>
            <h2 className="font-heading text-3xl font-bold text-primary sm:text-4xl mb-4">
              Preços simples e justos
            </h2>
            <p className="text-gray-500 mb-10">Comece agora, sem complicação</p>

            <div className="rounded-2xl border-2 border-secondary bg-white p-10 shadow-xl">
              <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-secondary/10 px-4 py-1.5 text-sm font-semibold text-secondary">
                🆓 Grátis
              </div>
              <div className="mt-4 mb-2">
                <span className="font-heading text-5xl font-extrabold text-primary">R$0</span>
                <span className="text-gray-400 ml-2">/mês</span>
              </div>
              <p className="text-gray-500 text-sm mb-8">
                Comece agora, sem cartão de crédito
              </p>

              <ul className="space-y-3 mb-8 text-left">
                {planIncludes.map((item) => (
                  <li key={item} className="flex items-center gap-3 text-sm text-gray-700">
                    <CheckCircle className="h-4 w-4 shrink-0 text-secondary" />
                    {item}
                  </li>
                ))}
              </ul>

              <Link
                href="/register"
                className="block w-full rounded-xl bg-secondary px-6 py-3.5 text-base font-bold text-white text-center hover:bg-secondary/90 transition-colors shadow-md"
              >
                Começar grátis
              </Link>

              <p className="mt-4 text-xs text-gray-400">
                Planos pagos com funcionalidades extras em breve
              </p>
            </div>
          </ViewportFadeIn>
        </div>
      </section>

      {/* Final CTA */}
      <section className="px-6 py-24 bg-primary text-center">
        <div className="mx-auto max-w-2xl">
          <ViewportFadeIn>
            <h2 className="font-heading text-3xl font-bold text-white sm:text-4xl">
              Pronto para automatizar sua agenda?
            </h2>
            <p className="mt-4 text-lg text-blue-200">
              Leva menos de 2 minutos. Sem cartão de crédito.
            </p>
            <Link
              href="/register"
              className="mt-10 inline-flex items-center justify-center gap-2 rounded-xl bg-secondary px-10 py-4 text-lg font-bold text-white shadow-xl hover:bg-secondary/90 transition-all hover:shadow-2xl hover:-translate-y-0.5 active:translate-y-0"
            >
              Criar minha conta grátis
              <ArrowRight className="h-5 w-5" />
            </Link>
          </ViewportFadeIn>
        </div>
      </section>

      <LandingFooter />
    </div>
  );
}
