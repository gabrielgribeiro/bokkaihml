import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { NextResponse } from "next/server";
import { sendDeleteStoreVerification } from "@/lib/email";

// POST: Send verification code to owner's email
export async function POST() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }

    const admin = createAdminClient();

    // Verify user is team owner
    const { data: membership } = await admin
      .from("team_members")
      .select("team_id, role")
      .eq("professional_id", user.id)
      .eq("role", "owner")
      .maybeSingle();

    if (!membership) {
      return NextResponse.json(
        { error: "Apenas o proprietário pode excluir a loja." },
        { status: 403 }
      );
    }

    // Generate 6-digit code
    const code = String(Math.floor(100000 + Math.random() * 900000));
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

    // Store code in app_metadata
    const { error: updateError } = await admin.auth.admin.updateUserById(
      user.id,
      {
        app_metadata: {
          ...user.app_metadata,
          delete_store_code: code,
          delete_store_expires_at: expiresAt,
        },
      }
    );

    if (updateError) {
      return NextResponse.json(
        { error: "Erro ao gerar código." },
        { status: 500 }
      );
    }

    await sendDeleteStoreVerification({
      email: user.email!,
      name: user.user_metadata?.name ?? "Proprietário",
      code,
    });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}
