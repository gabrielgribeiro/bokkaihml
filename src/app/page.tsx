import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  Smartphone,
  Mail,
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
  Clock,
  Shield,
  TrendingUp,
  Bell,
  ChevronDown,
} from "lucide-react";
import { LandingHeader } from "@/components/landing/LandingHeader";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { ProfessionalCtaLink } from "@/components/landing/ProfessionalCtaLink";
import { ViewportFadeIn } from "@/components/ui/animations";
import type { LucideIcon } from "lucide-react";

export const metadata: Metadata = {
  title: "Bokkai — Sua agenda no automático",
  description:
    "Plataforma de agendamento online para profissionais. Barbearias, clínicas de estética, pet shops e mais. Seus clientes agendam sozinhos, 24h por dia.",
  keywords: [
    "agendamento online",
    "agenda profissional",
    "bokkai",
    "barbearia",
    "estética",
    "agendamento",
    "pet shop",
    "dentista",
    "personal trainer",
  ],
  openGraph: {
    title: "Bokkai — Sua agenda no automático",
    description: "Seus clientes agendam sozinhos, 24h por dia. Grátis para começar.",
    type: "website",
    locale: "pt_BR",
  },
};

const features = [
  {
    icon: Calendar,
    title: "Agendamento Online 24h",
    description:
      "Seus clientes agendam a qualquer hora, sem precisar te chamar. Sua agenda trabalha enquanto você descansa.",
    bg: "bg-blue-50",
    color: "text-blue-600",
  },
  {
    icon: Smartphone,
    title: "Página Profissional",
    description:
      "Uma página personalizada com seus serviços, preços, fotos e avaliações. Compartilhe no Instagram, WhatsApp ou onde quiser.",
    bg: "bg-emerald-50",
    color: "text-emerald-600",
  },
  {
    icon: Mail,
    title: "Confirmações por E-mail",
    description:
      "Confirmações e lembretes automáticos enviados por e-mail. Seu cliente nunca mais esquece o agendamento.",
    bg: "bg-sky-50",
    color: "text-sky-600",
  },
  {
    icon: Star,
    title: "Sistema de Avaliações",
    description:
      "Clientes avaliam com estrelas e fotos. Construa credibilidade e atraia novos clientes com prova social real.",
    bg: "bg-yellow-50",
    color: "text-yellow-600",
  },
  {
    icon: Users,
    title: "Gestão de Equipe",
    description:
      "Adicione membros da sua equipe com horários independentes. Cada profissional gerencia os próprios atendimentos.",
    bg: "bg-purple-50",
    color: "text-purple-600",
  },
  {
    icon: BarChart3,
    title: "Dashboard Completo",
    description:
      "Visualize agendamentos, histórico de clientes, receita e métricas de desempenho em um só lugar.",
    bg: "bg-orange-50",
    color: "text-orange-600",
  },
  {
    icon: Clock,
    title: "Horários Flexíveis",
    description:
      "Configure dias úteis, fins de semana, feriados e intervalos. Bloqueie horários com facilidade quando precisar.",
    bg: "bg-rose-50",
    color: "text-rose-600",
  },
  {
    icon: Shield,
    title: "Dados Seguros",
    description:
      "Informações dos seus clientes protegidas com autenticação segura e armazenamento criptografado.",
    bg: "bg-teal-50",
    color: "text-teal-600",
  },
  {
    icon: TrendingUp,
    title: "Relatórios e Métricas",
    description:
      "Acompanhe o crescimento do seu negócio com relatórios de agendamentos, serviços mais vendidos e muito mais.",
    bg: "bg-indigo-50",
    color: "text-indigo-600",
  },
];

const steps = [
  {
    icon: UserPlus,
    title: "Crie sua conta",
    description:
      "Cadastro 100% gratuito. Nenhum cartão de crédito necessário. Comece em menos de 2 minutos.",
  },
  {
    icon: Settings,
    title: "Configure seus serviços",
    description:
      "Adicione seus serviços, defina preços, horários de atendimento e personalize sua página.",
  },
  {
    icon: Share2,
    title: "Compartilhe e receba",
    description:
      "Compartilhe seu link nos stories, bio e onde quiser. Os agendamentos chegam automaticamente.",
  },
];

const segments: { icon: LucideIcon; title: string; desc: string }[] = [
  { icon: Scissors, title: "Barbearias", desc: "Cortes, barba e combos organizados sem complicação" },
  { icon: Sparkles, title: "Clínicas de Estética", desc: "Procedimentos, limpeza de pele e muito mais" },
  { icon: PawPrint, title: "Pet Shops", desc: "Banho, tosa e veterinário no horário certo" },
  { icon: Stethoscope, title: "Dentistas", desc: "Consultas e retornos sem fila de espera" },
  { icon: Dumbbell, title: "Personal Trainers", desc: "Alunos agendam treinos de forma simples" },
  { icon: Palette, title: "Tatuadores", desc: "Sessões organizadas, clientes confirmados" },
  { icon: Brain, title: "Terapeutas", desc: "Agenda tranquila para você e seus pacientes" },
  { icon: Camera, title: "Fotógrafos", desc: "Ensaios e sessões com antecedência garantida" },
];

const testimonials = [
  {
    name: "João Mendes",
    role: "Barbeiro — São Paulo, SP",
    comment:
      "Antes eu ficava no trabalho respondendo mensagem no celular pra confirmar horário. Agora os clientes agendam sozinhos e eu recebo a notificação no e-mail. Economizo pelo menos 1 hora por dia.",
    stars: 5,
    initials: "JM",
    color: "bg-blue-500",
  },
  {
    name: "Ana Clara",
    role: "Esteticista — Rio de Janeiro, RJ",
    comment:
      "Minha página ficou super profissional. As avaliações com fotos dos resultados ajudaram demais a atrair novas clientes. Recomendo demais para quem trabalha com beleza!",
    stars: 5,
    initials: "AC",
    color: "bg-pink-500",
  },
  {
    name: "Carlos Lima",
    role: "Personal Trainer — Curitiba, PR",
    comment:
      "A gestão de equipe é incrível. Tenho 3 estagiários e cada um tem seus horários separados. O dashboard me mostra tudo de uma vez. Nota 10!",
    stars: 5,
    initials: "CL",
    color: "bg-green-500",
  },
  {
    name: "Fernanda Costa",
    role: "Tatuadora — Belo Horizonte, MG",
    comment:
      "Finalmente parei de perder cliente por falta de organização. O lembrete automático por e-mail reduziu o no-show em quase 80%. Adorei!",
    stars: 5,
    initials: "FC",
    color: "bg-purple-500",
  },
];

const planIncludes = [
  "Agendamentos ilimitados",
  "Página profissional personalizada",
  "Confirmações e lembretes via e-mail",
  "Sistema de avaliações com fotos",
  "Gestão de equipe com múltiplos membros",
  "Dashboard com métricas e relatórios",
  "Suporte via e-mail",
];

const faqs = [
  {
    q: "Preciso instalar algum aplicativo?",
    a: "Não. O Bokkai funciona 100% no navegador, tanto para você quanto para seus clientes. Acesse de qualquer dispositivo, a qualquer hora.",
  },
  {
    q: "Meus clientes precisam criar uma conta?",
    a: "Seus clientes podem criar uma conta rápida para acompanhar os próprios agendamentos. O registro é simples e gratuito para eles.",
  },
  {
    q: "Como funciona o sistema de lembretes?",
    a: "Automaticamente. Seu cliente recebe um e-mail de confirmação ao agendar e um lembrete antes do horário marcado, sem você precisar fazer nada.",
  },
  {
    q: "Posso ter mais de um profissional na conta?",
    a: "Sim. Você pode adicionar membros da sua equipe com horários e serviços independentes. Cada um tem seu próprio acesso.",
  },
  {
    q: "O Bokkai é realmente gratuito?",
    a: "Sim. Todas as funcionalidades estão disponíveis gratuitamente. Futuramente lançaremos planos com recursos adicionais para negócios maiores.",
  },
  {
    q: "Posso cancelar ou alterar agendamentos?",
    a: "Sim. Você consegue cancelar, reagendar ou marcar como concluído qualquer agendamento direto pelo seu painel.",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <LandingHeader />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-primary px-6 pt-20 pb-28">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 h-96 w-96 rounded-full bg-secondary/10 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 h-80 w-80 rounded-full bg-accent/10 blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[500px] w-[500px] rounded-full bg-secondary/5 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-4xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-secondary/30 bg-secondary/10 px-4 py-1.5 text-sm font-medium text-secondary">
            <Sparkles className="h-4 w-4" /> 100% gratuito para começar
          </div>

          <h1 className="font-heading text-4xl font-extrabold text-white sm:text-5xl lg:text-6xl leading-tight">
            Sua agenda no{" "}
            <span className="text-secondary">automático.</span>
          </h1>
          <p className="mt-6 text-lg text-blue-200 max-w-2xl mx-auto leading-relaxed">
            Seus clientes agendam sozinhos, 24h por dia. Confirmações automáticas por e-mail, sem mensagens no celular, sem perder tempo.
          </p>

          <div className="mt-10">
            <p className="text-sm font-medium text-blue-300 mb-4">
              Como você quer continuar?
            </p>
            <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
              <ProfessionalCtaLink
                href="/register"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-secondary px-8 py-4 text-base font-bold text-white shadow-lg hover:bg-secondary/90 transition-all hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0"
              >
                Sou profissional / tenho uma loja
                <ArrowRight className="h-4 w-4" />
              </ProfessionalCtaLink>
              <Link
                href="/client/login"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-8 py-4 text-base font-semibold text-white hover:bg-white/20 transition-all"
              >
                Quero fazer um agendamento
              </Link>
            </div>
          </div>

          {/* Dashboard Mockup */}
          <div className="mt-16 mx-auto max-w-2xl">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
              <div className="flex items-center justify-between mb-5">
                <span className="text-sm font-semibold text-white">Painel de hoje</span>
                <span className="text-xs text-blue-300">Terça, 08 de Mar</span>
              </div>
              <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {[
                  { label: "Agendamentos hoje", value: "12", color: "text-secondary" },
                  { label: "Novos clientes", value: "34", color: "text-accent" },
                  { label: "Avaliação média", value: "4.9★", color: "text-yellow-400" },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-xl bg-white/10 p-4 text-center">
                    <p className={`font-heading text-2xl font-bold ${stat.color}`}>
                      {stat.value}
                    </p>
                    <p className="mt-1 text-xs leading-tight text-blue-300 break-words">{stat.label}</p>
                  </div>
                ))}
              </div>
              <div className="space-y-2">
                {[
                  { name: "João — Corte + Barba", time: "14:00" },
                  { name: "Maria — Escova", time: "15:30" },
                  { name: "Pedro — Barba", time: "17:00" },
                ].map((appt) => (
                  <div
                    key={appt.name}
                    className="flex items-center justify-between rounded-lg bg-white/10 px-4 py-2.5"
                  >
                    <div className="min-w-0 flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-secondary" />
                      <span className="truncate text-sm text-white">{appt.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-blue-300">{appt.time}</span>
                      <span className="rounded-full bg-secondary/20 px-2 py-0.5 text-xs text-secondary font-medium">
                        Confirmado
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Social Proof Strip */}
      <section className="bg-white px-6 py-10 border-b border-gray-100">
        <div className="mx-auto max-w-5xl text-center">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-6">
            Feito para profissionais que vivem de agenda
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {([
              { icon: Scissors, label: "Barbearias" },
              { icon: Sparkles, label: "Estética" },
              { icon: PawPrint, label: "Pet Shops" },
              { icon: Stethoscope, label: "Dentistas" },
              { icon: Dumbbell, label: "Personal" },
              { icon: Palette, label: "Tatuadores" },
              { icon: Brain, label: "Terapeutas" },
              { icon: Camera, label: "Fotógrafos" },
            ] as { icon: LucideIcon; label: string }[]).map((seg) => (
              <span
                key={seg.label}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 bg-gray-50 px-4 py-2 rounded-full border border-gray-100"
              >
                <seg.icon className="h-3.5 w-3.5 text-gray-400" /> {seg.label}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-white px-6 py-16 border-b border-gray-100">
        <div className="mx-auto max-w-4xl">
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 text-center">
            {[
              { value: "24h", label: "Agendamentos disponíveis" },
              { value: "< 2min", label: "Para configurar sua conta" },
              { value: "0%", label: "Taxa de comissão" },
              { value: "100%", label: "Gratuito para começar" },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="font-heading text-3xl font-extrabold text-secondary">
                  {stat.value}
                </p>
                <p className="mt-1 text-sm text-gray-500">{stat.label}</p>
              </div>
            ))}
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
              Uma plataforma completa para gerenciar agendamentos de forma profissional,
              do agendamento ao pagamento.
            </p>
          </ViewportFadeIn>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, i) => (
              <ViewportFadeIn key={feature.title} delay={i * 0.06} className="h-full">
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
            <p className="mt-4 text-gray-500">
              Comece a receber agendamentos em 3 passos simples
            </p>
          </ViewportFadeIn>

          <div className="grid grid-cols-1 gap-10 sm:grid-cols-3">
            {steps.map((step, i) => (
              <ViewportFadeIn key={step.title} delay={i * 0.1}>
                <div className="relative flex flex-col items-center text-center">
                  {i < steps.length - 1 && (
                    <div className="hidden sm:block absolute top-10 left-[calc(50%+3rem)] w-[calc(100%-6rem)] h-px border-t-2 border-dashed border-secondary/25" />
                  )}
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
                  <p className="text-sm text-gray-500 max-w-xs">{step.description}</p>
                </div>
              </ViewportFadeIn>
            ))}
          </div>

          <ViewportFadeIn className="mt-14 text-center">
            <ProfessionalCtaLink
              href="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-secondary px-8 py-3.5 text-sm font-bold text-white shadow-md hover:bg-secondary/90 transition-all hover:-translate-y-0.5"
            >
              Criar minha conta grátis <ArrowRight className="h-4 w-4" />
            </ProfessionalCtaLink>
          </ViewportFadeIn>
        </div>
      </section>

      {/* Notification highlight */}
      <section className="px-6 py-16 bg-white border-y border-gray-100">
        <div className="mx-auto max-w-4xl">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 items-center">
            <ViewportFadeIn>
              <div className="rounded-2xl bg-primary p-8">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-secondary/20">
                  <Bell className="h-6 w-6 text-secondary" />
                </div>
                <h3 className="font-heading text-xl font-bold text-white mb-3">
                  Lembretes automáticos
                </h3>
                <p className="text-blue-200 text-sm leading-relaxed">
                  Seu cliente recebe um e-mail de confirmação no momento do agendamento
                  e um lembrete automático antes do horário marcado. Zero faltas, zero preocupação.
                </p>
                <div className="mt-6 space-y-2">
                  {[
                    "✅ Confirmação imediata por e-mail",
                    "🔔 Lembrete automático antes do horário",
                    "📅 Arquivo .ics para adicionar ao calendário",
                  ].map((item) => (
                    <p key={item} className="text-sm text-blue-100">{item}</p>
                  ))}
                </div>
              </div>
            </ViewportFadeIn>

            <ViewportFadeIn delay={0.1}>
              <div className="space-y-4">
                <h3 className="font-heading text-2xl font-bold text-primary">
                  Por que o Bokkai é diferente?
                </h3>
                <p className="text-gray-500 text-sm leading-relaxed">
                  Enquanto outras ferramentas cobram por agendamento ou limitam funcionalidades,
                  o Bokkai oferece tudo gratuitamente — sem taxas, sem comissões, sem surpresas.
                </p>
                <ul className="space-y-3">
                  {[
                    "Sem taxas por agendamento",
                    "Sem comissão sobre seus serviços",
                    "Sem limite de agendamentos",
                    "Sem contrato ou fidelidade",
                    "Suporte em português",
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-2.5 text-sm text-gray-700">
                      <CheckCircle className="h-4 w-4 text-secondary shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </ViewportFadeIn>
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
              Seja qual for o seu segmento, o Bokkai se adapta à sua rotina
            </p>
          </ViewportFadeIn>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {segments.map((seg, i) => (
              <ViewportFadeIn key={seg.title} delay={i * 0.05} className="h-full">
                <div className="rounded-2xl bg-white/[0.07] border border-white/10 p-6 text-center hover:bg-white/[0.12] transition-all duration-200 h-full flex flex-col items-center justify-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-secondary/15">
                    <seg.icon className="h-6 w-6 text-secondary" />
                  </div>
                  <h3 className="font-heading text-sm font-semibold text-white">
                    {seg.title}
                  </h3>
                  <p className="text-xs text-blue-300 leading-relaxed">{seg.desc}</p>
                </div>
              </ViewportFadeIn>
            ))}
          </div>

          <ViewportFadeIn className="mt-10 text-center">
            <p className="text-blue-300 text-sm">
              E muito mais — qualquer profissional que trabalhe com horários marcados.
            </p>
          </ViewportFadeIn>
        </div>
      </section>

      {/* Testimonials */}
      <section id="avaliacoes" className="px-6 py-20 bg-background">
        <div className="mx-auto max-w-6xl">
          <ViewportFadeIn className="text-center mb-14">
            <h2 className="font-heading text-3xl font-bold text-primary sm:text-4xl">
              O que dizem nossos usuários
            </h2>
            <p className="mt-4 text-gray-500">
              Profissionais reais que transformaram sua agenda com o Bokkai
            </p>
          </ViewportFadeIn>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {testimonials.map((t, i) => (
              <ViewportFadeIn key={t.name} delay={i * 0.08} className="h-full">
                <div className="rounded-2xl border border-gray-100 bg-white p-7 shadow-sm hover:shadow-md transition-shadow h-full flex flex-col">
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
                      className={`flex h-10 w-10 items-center justify-center rounded-full ${t.color} text-white font-bold text-sm shrink-0`}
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
        <div className="mx-auto max-w-4xl">
          <ViewportFadeIn className="text-center mb-14">
            <h2 className="font-heading text-3xl font-bold text-primary sm:text-4xl">
              Preços simples e transparentes
            </h2>
            <p className="mt-4 text-gray-500">
              Sem surpresas, sem letras miúdas
            </p>
          </ViewportFadeIn>

          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 items-start max-w-3xl mx-auto">
            {/* Free Plan */}
            <ViewportFadeIn>
              <div className="rounded-2xl border-2 border-secondary bg-white p-10 shadow-xl relative">
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="rounded-full bg-secondary px-4 py-1 text-xs font-bold text-white shadow-sm">
                    PLANO ATUAL
                  </span>
                </div>
                <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-secondary/10 px-4 py-1.5 text-sm font-semibold text-secondary">
                  🆓 Grátis para sempre
                </div>
                <div className="mt-4 mb-2">
                  <span className="font-heading text-5xl font-extrabold text-primary">
                    R$0
                  </span>
                  <span className="text-gray-400 ml-2">/mês</span>
                </div>
                <p className="text-gray-500 text-sm mb-8">
                  Sem cartão de crédito. Sem contrato.
                </p>

                <ul className="space-y-3 mb-8 text-left">
                  {planIncludes.map((item) => (
                    <li key={item} className="flex items-center gap-3 text-sm text-gray-700">
                      <CheckCircle className="h-4 w-4 shrink-0 text-secondary" />
                      {item}
                    </li>
                  ))}
                </ul>

                <ProfessionalCtaLink
                  href="/register"
                  className="block w-full rounded-xl bg-secondary px-6 py-3.5 text-base font-bold text-white text-center hover:bg-secondary/90 transition-colors shadow-md"
                >
                  Começar grátis agora
                </ProfessionalCtaLink>
              </div>
            </ViewportFadeIn>

            {/* Coming Soon */}
            <ViewportFadeIn delay={0.1}>
              <div className="rounded-2xl border border-gray-200 bg-white p-10">
                <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-gray-100 px-4 py-1.5 text-sm font-semibold text-gray-500">
                  🚀 Em breve
                </div>
                <div className="mt-4 mb-2">
                  <span className="font-heading text-3xl font-extrabold text-gray-400">
                    Pro
                  </span>
                </div>
                <p className="text-gray-400 text-sm mb-8">
                  Recursos avançados para negócios em crescimento
                </p>

                <ul className="space-y-3 mb-8 text-left">
                  {[
                    "Tudo do plano gratuito",
                    "Relatórios avançados",
                    "Personalização completa",
                    "Integrações externas",
                    "Suporte prioritário",
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-3 text-sm text-gray-400">
                      <CheckCircle className="h-4 w-4 shrink-0 text-gray-300" />
                      {item}
                    </li>
                  ))}
                </ul>

                <div className="block w-full rounded-xl border border-gray-200 px-6 py-3.5 text-base font-semibold text-gray-400 text-center cursor-default">
                  Em breve
                </div>
              </div>
            </ViewportFadeIn>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="px-6 py-20 bg-white">
        <div className="mx-auto max-w-2xl">
          <ViewportFadeIn className="text-center mb-14">
            <h2 className="font-heading text-3xl font-bold text-primary sm:text-4xl">
              Perguntas frequentes
            </h2>
            <p className="mt-4 text-gray-500">
              Tire suas dúvidas antes de começar
            </p>
          </ViewportFadeIn>

          <ViewportFadeIn>
            <div className="divide-y divide-gray-100 rounded-2xl border border-gray-100 bg-white shadow-sm overflow-hidden">
              {faqs.map((faq, i) => (
                <details key={i} className="group">
                  <summary className="flex cursor-pointer list-none items-center justify-between px-6 py-5 text-sm font-semibold text-primary hover:bg-gray-50 transition-colors [&::-webkit-details-marker]:hidden">
                    {faq.q}
                    <ChevronDown className="h-4 w-4 text-gray-400 transition-transform group-open:rotate-180 shrink-0 ml-4" />
                  </summary>
                  <div className="px-6 pb-5 text-sm text-gray-600 leading-relaxed">
                    {faq.a}
                  </div>
                </details>
              ))}
            </div>
          </ViewportFadeIn>
        </div>
      </section>

      {/* Final CTA */}
      <section className="px-6 py-24 bg-primary text-center">
        <div className="mx-auto max-w-2xl">
          <ViewportFadeIn>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-secondary/30 bg-secondary/10 px-4 py-1.5 text-sm font-medium text-secondary">
              <Sparkles className="h-4 w-4" /> Comece hoje, é grátis
            </div>
            <h2 className="font-heading text-3xl font-bold text-white sm:text-4xl">
              Pronto para automatizar sua agenda?
            </h2>
            <p className="mt-4 text-lg text-blue-200 max-w-lg mx-auto">
              Mais de uma hora economizada por dia. Sem mensagens, sem ligações, sem confusão.
              Seus clientes agendam sozinhos.
            </p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <ProfessionalCtaLink
                href="/register"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-secondary px-10 py-4 text-lg font-bold text-white shadow-xl hover:bg-secondary/90 transition-all hover:shadow-2xl hover:-translate-y-0.5 active:translate-y-0"
              >
                Criar minha conta grátis
                <ArrowRight className="h-5 w-5" />
              </ProfessionalCtaLink>
              <Link
                href="/client/login"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-10 py-4 text-lg font-semibold text-white hover:bg-white/20 transition-all"
              >
                Acessar meus agendamentos
              </Link>
            </div>
            <p className="mt-6 text-xs text-blue-300">
              Profissional: sem cartão de crédito · configure em menos de 2 minutos
            </p>
          </ViewportFadeIn>
        </div>
      </section>

      <LandingFooter />
    </div>
  );
}
