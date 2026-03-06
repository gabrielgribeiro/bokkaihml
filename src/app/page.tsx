import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen" style={{ backgroundColor: "#F8FAFE", color: "#1A1A2E" }}>
      {/* Header */}
      <header style={{ backgroundColor: "#1E3A5F" }} className="px-6 py-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <span className="text-2xl font-bold text-white">Bokkai</span>
          <nav className="flex items-center gap-4">
            <Link
              href="/login"
              className="text-sm font-medium text-blue-200 hover:text-white transition-colors"
            >
              Entrar
            </Link>
            <Link
              href="/register"
              className="rounded-md px-4 py-2 text-sm font-medium text-white transition-colors hover:opacity-90"
              style={{ backgroundColor: "#FF6B35" }}
            >
              Comece grátis
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="px-6 py-20 text-center" style={{ backgroundColor: "#1E3A5F" }}>
        <div className="mx-auto max-w-4xl">
          <h1 className="text-4xl font-bold text-white sm:text-5xl lg:text-6xl">
            Bokkai — Agendamento online para seu negócio
          </h1>
          <p className="mt-6 text-xl text-blue-200">
            Seus clientes agendam sozinhos, 24h por dia. Você só confirma e atende.
          </p>
          <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:justify-center">
            <Link
              href="/register"
              className="inline-flex items-center justify-center rounded-md px-8 py-4 text-lg font-semibold text-white shadow-lg transition-opacity hover:opacity-90"
              style={{ backgroundColor: "#FF6B35" }}
            >
              Comece grátis
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center justify-center rounded-md border border-blue-400 px-8 py-4 text-lg font-semibold text-blue-200 hover:bg-blue-800 transition-colors"
            >
              Já tenho conta
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="px-6 py-20">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-center text-3xl font-bold" style={{ color: "#1E3A5F" }}>
            Por que escolher o Bokkai?
          </h2>
          <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-3">
            <div className="rounded-xl border bg-white p-8 text-center shadow-sm">
              <div
                className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full text-2xl"
                style={{ backgroundColor: "#E8F8F5" }}
              >
                ✅
              </div>
              <h3 className="text-xl font-semibold" style={{ color: "#1E3A5F" }}>
                Fácil de usar
              </h3>
              <p className="mt-3 text-gray-600">
                Configure em minutos. Sem complicação, sem treinamento necessário.
              </p>
            </div>
            <div className="rounded-xl border bg-white p-8 text-center shadow-sm">
              <div
                className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full text-2xl"
                style={{ backgroundColor: "#E8F8F5" }}
              >
                🎨
              </div>
              <h3 className="text-xl font-semibold" style={{ color: "#1E3A5F" }}>
                Personalizável
              </h3>
              <p className="mt-3 text-gray-600">
                Adapte o sistema ao seu negócio. Serviços, horários e muito mais.
              </p>
            </div>
            <div className="rounded-xl border bg-white p-8 text-center shadow-sm">
              <div
                className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full text-2xl"
                style={{ backgroundColor: "#E8F8F5" }}
              >
                🎁
              </div>
              <h3 className="text-xl font-semibold" style={{ color: "#1E3A5F" }}>
                Gratuito
              </h3>
              <p className="mt-3 text-gray-600">
                Comece sem pagar nada. Planos premium disponíveis para crescer.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Niches Section */}
      <section className="px-6 py-20" style={{ backgroundColor: "#1E3A5F" }}>
        <div className="mx-auto max-w-6xl">
          <h2 className="text-center text-3xl font-bold text-white">
            Feito para o seu negócio
          </h2>
          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-3">
            <div
              className="rounded-xl p-8 text-center"
              style={{ backgroundColor: "rgba(255,255,255,0.08)" }}
            >
              <div className="text-4xl mb-4">✂️</div>
              <h3 className="text-xl font-semibold text-white">Barbearias</h3>
              <p className="mt-3 text-blue-200">
                Gerencie cortes, barbas e horários de forma simples e eficiente.
              </p>
            </div>
            <div
              className="rounded-xl p-8 text-center"
              style={{ backgroundColor: "rgba(255,255,255,0.08)" }}
            >
              <div className="text-4xl mb-4">🏥</div>
              <h3 className="text-xl font-semibold text-white">Clínicas</h3>
              <p className="mt-3 text-blue-200">
                Consultas e procedimentos organizados, pacientes satisfeitos.
              </p>
            </div>
            <div
              className="rounded-xl p-8 text-center"
              style={{ backgroundColor: "rgba(255,255,255,0.08)" }}
            >
              <div className="text-4xl mb-4">💪</div>
              <h3 className="text-xl font-semibold text-white">Personal Trainers</h3>
              <p className="mt-3 text-blue-200">
                Alunos agendam treinos online, você foca no que importa.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-6 py-20 text-center">
        <div className="mx-auto max-w-2xl">
          <h2 className="text-3xl font-bold" style={{ color: "#1E3A5F" }}>
            Pronto para começar?
          </h2>
          <p className="mt-4 text-lg text-gray-600">
            Crie sua conta grátis em menos de 2 minutos e comece a receber agendamentos hoje.
          </p>
          <Link
            href="/register"
            className="mt-8 inline-flex items-center justify-center rounded-md px-10 py-4 text-lg font-semibold text-white shadow-lg transition-opacity hover:opacity-90"
            style={{ backgroundColor: "#FF6B35" }}
          >
            Comece grátis agora
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ backgroundColor: "#1A1A2E" }} className="px-6 py-8">
        <div className="mx-auto max-w-6xl text-center">
          <p className="text-sm text-gray-400">
            © {new Date().getFullYear()} Bokkai. Todos os direitos reservados.
          </p>
          <p className="mt-2 text-sm text-gray-500">
            Agendamento online para micro empreendedores
          </p>
        </div>
      </footer>
    </div>
  );
}
