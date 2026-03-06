import Link from "next/link";
import LogoutButton from "./LogoutButton";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-background">
      <aside className="w-64 bg-primary text-white flex flex-col">
        <div className="p-6 border-b border-blue-800">
          <h1 className="text-2xl font-bold">Bokkai</h1>
          <p className="text-xs text-blue-300 mt-1">Painel de controle</p>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          <Link
            href="/dashboard"
            className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-blue-100 hover:bg-blue-800 hover:text-white transition-colors"
          >
            Início
          </Link>
          <Link
            href="/dashboard/services"
            className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-blue-100 hover:bg-blue-800 hover:text-white transition-colors"
          >
            Serviços
          </Link>
          <Link
            href="/dashboard/availability"
            className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-blue-100 hover:bg-blue-800 hover:text-white transition-colors"
          >
            Disponibilidade
          </Link>
          <Link
            href="/dashboard/appointments"
            className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-blue-100 hover:bg-blue-800 hover:text-white transition-colors"
          >
            Agendamentos
          </Link>
          <Link
            href="/dashboard/team"
            className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-blue-100 hover:bg-blue-800 hover:text-white transition-colors"
          >
            👥 Equipe
          </Link>
          <Link
            href="/dashboard/settings"
            className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-blue-100 hover:bg-blue-800 hover:text-white transition-colors"
          >
            Configurações
          </Link>
        </nav>
        <div className="p-4 border-t border-blue-800">
          <LogoutButton />
        </div>
      </aside>
      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  );
}
