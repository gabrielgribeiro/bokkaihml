export default function ServicesPage() {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-foreground">Serviços</h1>
      <p className="mt-2 text-gray-600">
        Gerencie os serviços oferecidos no seu negócio.
      </p>
      <div className="mt-8 rounded-lg border bg-white p-8 text-center shadow-sm">
        <p className="text-gray-500">Nenhum serviço cadastrado ainda.</p>
        <button className="mt-4 rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-orange-600">
          Adicionar serviço
        </button>
      </div>
    </div>
  );
}
