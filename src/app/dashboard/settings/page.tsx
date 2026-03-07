import { requireAdmin } from "@/lib/auth-guard";

export default async function SettingsPage() {
  await requireAdmin();

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-foreground">Configurações</h1>
      <p className="mt-2 text-gray-600">
        Gerencie as configurações do seu negócio.
      </p>
      <div className="mt-8 rounded-2xl border border-gray-100 bg-white p-8 shadow-sm">
        <p className="text-gray-500">Em breve: configurações do perfil, notificações e muito mais.</p>
      </div>
    </div>
  );
}
