import Link from "next/link";
import {
  CheckCircle,
  Palette,
  Gift,
  Scissors,
  HeartPulse,
  Dumbbell,
  ArrowRight,
  Zap,
  Star,
  Shield,
} from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-primary/95 backdrop-blur-sm border-b border-white/10 px-6 py-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-secondary/20">
              <Zap className="h-3.5 w-3.5 text-secondary" />
            </div>
            <span className="font-heading text-xl font-bold text-white">Bokkai</span>
          </div>
          <nav className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-sm font-medium text-blue-200 hover:text-white transition-colors"
            >
              Entrar
            </Link>
            <Link
              href="/register"
              className="rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent/90 transition-colors shadow-sm"
            >
              Comece grátis
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-primary px-6 pt-20 pb-28">
        {/* Background gradients */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-secondary/10 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 h-80 w-80 rounded-full bg-accent/10 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-4xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-secondary/30 bg-secondary/10 px-4 py-1.5 text-sm font-medium text-secondary">
            <Star className="h-3.5 w-3.5" />
            Agendamento online simples e gratuito
          </div>
          <h1 className="font-heading text-4xl font-extrabold text-white sm:text-5xl lg:text-6xl leading-tight">
            Seu negócio nunca <br className="hidden sm:block" />
            <span className="text-secondary">perde um cliente</span>
          </h1>
          <p className="mt-6 text-lg text-blue-200 max-w-2xl mx-auto">
            Seus clientes agendam sozinhos, 24h por dia. Você só confirma e atende.
            Sem complicação, sem mensalidade.
          </p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link
              href="/register"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-8 py-4 text-base font-bold text-white shadow-lg hover:bg-accent/90 transition-all hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0"
            >
              Comece grátis agora
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-8 py-4 text-base font-semibold text-white hover:bg-white/20 transition-all"
            >
              Já tenho conta
            </Link>
          </div>
          <p className="mt-4 text-xs text-blue-300">
            Sem cartão de crédito • Configure em menos de 2 minutos
          </p>
        </div>
      </section>

      {/* Features Section */}
      <section className="px-6 py-20">
        <div className="mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <h2 className="font-heading text-3xl font-bold text-primary">
              Por que escolher o Bokkai?
            </h2>
            <p className="mt-3 text-gray-500 max-w-xl mx-auto">
              Tudo que você precisa para gerenciar seus agendamentos de forma profissional
            </p>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            {[
              {
                icon: CheckCircle,
                iconBg: "bg-emerald-100 text-emerald-600",
                title: "Fácil de usar",
                desc: "Configure em minutos. Sem complicação, sem treinamento necessário.",
              },
              {
                icon: Palette,
                iconBg: "bg-purple-100 text-purple-600",
                title: "Personalizável",
                desc: "Adapte o sistema ao seu negócio. Serviços, horários e muito mais.",
              },
              {
                icon: Gift,
                iconBg: "bg-orange-100 text-orange-600",
                title: "Gratuito",
                desc: "Comece sem pagar nada. Planos premium disponíveis para crescer.",
              },
            ].map((feature) => (
              <div
                key={feature.title}
                className="group rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-200"
              >
                <div
                  className={`mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl ${feature.iconBg}`}
                >
                  <feature.icon className="h-6 w-6" />
                </div>
                <h3 className="font-heading text-lg font-semibold text-primary">
                  {feature.title}
                </h3>
                <p className="mt-3 text-sm text-gray-600 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="px-6 py-20 bg-gray-50">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="font-heading text-3xl font-bold text-primary mb-4">
            Como funciona
          </h2>
          <p className="text-gray-500 mb-12">Em 3 passos simples</p>
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
            {[
              {
                step: "1",
                title: "Crie sua conta",
                desc: "Cadastre-se grátis e configure seus serviços e horários disponíveis",
              },
              {
                step: "2",
                title: "Compartilhe seu link",
                desc: "Envie seu link personalizado para seus clientes via WhatsApp ou Instagram",
              },
              {
                step: "3",
                title: "Receba agendamentos",
                desc: "Seus clientes agendam online, você recebe notificações em tempo real",
              },
            ].map((step) => (
              <div key={step.step} className="relative">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-white font-heading font-bold text-lg">
                  {step.step}
                </div>
                <h3 className="font-heading font-semibold text-foreground mb-2">{step.title}</h3>
                <p className="text-sm text-gray-500">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Niches Section */}
      <section className="px-6 py-20 bg-primary">
        <div className="mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <h2 className="font-heading text-3xl font-bold text-white">
              Feito para o seu negócio
            </h2>
            <p className="mt-3 text-blue-200">
              Seja qual for o seu segmento, o Bokkai se adapta a você
            </p>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            {[
              {
                icon: Scissors,
                title: "Barbearias",
                desc: "Gerencie cortes, barbas e horários de forma simples e eficiente.",
                color: "text-secondary",
                bg: "bg-secondary/10",
              },
              {
                icon: HeartPulse,
                title: "Clínicas",
                desc: "Consultas e procedimentos organizados, pacientes satisfeitos.",
                color: "text-secondary",
                bg: "bg-secondary/10",
              },
              {
                icon: Dumbbell,
                title: "Personal Trainers",
                desc: "Alunos agendam treinos online, você foca no que importa.",
                color: "text-secondary",
                bg: "bg-secondary/10",
              },
            ].map((niche) => (
              <div
                key={niche.title}
                className="group rounded-2xl bg-white/8 border border-white/10 p-8 text-center hover:bg-white/12 transition-all duration-200"
              >
                <div
                  className={`mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl ${niche.bg}`}
                >
                  <niche.icon className={`h-6 w-6 ${niche.color}`} />
                </div>
                <h3 className="font-heading text-lg font-semibold text-white">{niche.title}</h3>
                <p className="mt-3 text-sm text-blue-200 leading-relaxed">{niche.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust section */}
      <section className="px-6 py-16 bg-white">
        <div className="mx-auto max-w-4xl">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            {[
              { icon: Shield, title: "100% Seguro", desc: "Dados protegidos com criptografia SSL" },
              { icon: Zap, title: "Rápido", desc: "Seus clientes agendam em menos de 2 minutos" },
              { icon: CheckCircle, title: "Sem mensalidade", desc: "Comece sem pagar nada, sem cartão" },
            ].map((trust) => (
              <div key={trust.title} className="flex items-center gap-4 p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                  <trust.icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-semibold text-foreground text-sm">{trust.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{trust.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-6 py-20 bg-gradient-to-br from-primary via-primary to-[#152d4a] text-center">
        <div className="mx-auto max-w-2xl">
          <h2 className="font-heading text-3xl font-bold text-white">
            Pronto para começar?
          </h2>
          <p className="mt-4 text-lg text-blue-200">
            Crie sua conta grátis em menos de 2 minutos e comece a receber agendamentos hoje.
          </p>
          <Link
            href="/register"
            className="mt-8 inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-10 py-4 text-lg font-bold text-white shadow-xl hover:bg-accent/90 transition-all hover:shadow-2xl hover:-translate-y-0.5 active:translate-y-0"
          >
            Comece grátis agora
            <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-foreground px-6 py-10">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-secondary" />
              <span className="font-heading font-bold text-white">Bokkai</span>
            </div>
            <p className="text-sm text-gray-400">
              © {new Date().getFullYear()} Bokkai. Todos os direitos reservados.
            </p>
            <p className="text-sm text-gray-500">
              Agendamento online para micro empreendedores
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
