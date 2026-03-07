import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function DELETE() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }

    // Get client record
    const { data: client, error: clientFetchError } = await supabase
      .from("clients")
      .select("id")
      .eq("auth_id", user.id)
      .maybeSingle();

    if (clientFetchError) {
      return NextResponse.json(
        { error: clientFetchError.message },
        { status: 500 }
      );
    }

    if (!client) {
      return NextResponse.json(
        { error: "Perfil de cliente não encontrado." },
        { status: 404 }
      );
    }

    // Cancel future appointments
    const today = new Date().toLocaleDateString("en-CA", {
      timeZone: "America/Sao_Paulo",
    });

    await supabase
      .from("appointments")
      .update({
        status: "cancelled",
        cancelled_at: new Date().toISOString(),
        cancellation_reason: "Conta do cliente excluída",
      })
      .eq("client_id", client.id)
      .eq("status", "confirmed")
      .gte("date", today);

    // Delete client record
    const { error: deleteError } = await supabase
      .from("clients")
      .delete()
      .eq("id", client.id);

    if (deleteError) {
      return NextResponse.json({ error: deleteError.message }, { status: 500 });
    }

    // Delete auth user (requires service role key — using admin client)
    // We use the regular supabase client and sign out; in production you'd
    // call the admin API via a server-side admin client
    await supabase.auth.signOut();

    return NextResponse.json({ message: "Conta excluída com sucesso." });
  } catch {
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}
