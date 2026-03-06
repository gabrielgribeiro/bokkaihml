export default function DashboardPage() {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
      <p className="mt-2 text-gray-600">
        Bem-vindo ao seu painel de controle. Em breve você verá seus
        agendamentos aqui.
      </p>
      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-lg border bg-white p-6 shadow-sm">
          <h3 className="text-sm font-medium text-gray-500">
            Agendamentos hoje
          </h3>
          <p className="mt-2 text-3xl font-bold text-primary">0</p>
        </div>
        <div className="rounded-lg border bg-white p-6 shadow-sm">
          <h3 className="text-sm font-medium text-gray-500">
            Agendamentos esta semana
          </h3>
          <p className="mt-2 text-3xl font-bold text-primary">0</p>
        </div>
        <div className="rounded-lg border bg-white p-6 shadow-sm">
          <h3 className="text-sm font-medium text-gray-500">
            Total de serviços
          </h3>
          <p className="mt-2 text-3xl font-bold text-primary">0</p>
        </div>
      </div>
    </div>
  );
}
