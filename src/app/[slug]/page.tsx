interface Props {
  params: Promise<{ slug: string }>;
}

export default async function BookingPage({ params }: Props) {
  const { slug } = await params;

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-2xl px-4 py-12">
        <div className="rounded-lg border bg-white p-8 shadow-sm">
          <h1 className="text-2xl font-bold text-primary">{slug}</h1>
          <p className="mt-2 text-gray-600">
            Página de agendamento do profissional.
          </p>
          <div className="mt-8 rounded-md bg-gray-50 p-6 text-center">
            <p className="text-gray-500">
              Selecione um serviço para agendar.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
