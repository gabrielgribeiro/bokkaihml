import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const { code, email: bodyEmail } = await request.json();

    if (!code || typeof code !== "string" || code.length !== 6) {
      return NextResponse.json(
        { error: "Código inválido." },
        { status: 400 }
      );
    }

    const admin = createAdminClient();
    let userId: string;

    // Try session-based auth first
    const supabase = await createClient();
    const { data: { user: sessionUser } } = await supabase.auth.getUser();

    if (sessionUser) {
      if (sessionUser.app_metadata?.custom_email_verified) {
        return NextResponse.json({ verified: true });
      }
      userId = sessionUser.id;
    } else if (bodyEmail) {
      // Fallback: look up user by email (for post-signUp when session isn't set)
      const { data: { users } } = await admin.auth.admin.listUsers();
      const found = users?.find((u) => u.email === bodyEmail);
      if (!found) {
        return NextResponse.json({ error: "Usuário não encontrado." }, { status: 404 });
      }
      if (found.app_metadata?.custom_email_verified) {
        return NextResponse.json({ verified: true });
      }
      userId = found.id;
    } else {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }

    // Fetch fresh user data with app_metadata
    const { data: freshUser, error: fetchError } =
      await admin.auth.admin.getUserById(userId);

    if (fetchError || !freshUser?.user) {
      return NextResponse.json(
        { error: "Erro ao verificar código." },
        { status: 500 }
      );
    }

    const storedCode = freshUser.user.app_metadata?.verification_code;
    const expiresAt = freshUser.user.app_metadata?.verification_expires_at;

    if (!storedCode || !expiresAt) {
      return NextResponse.json(
        { error: "Nenhum código pendente. Solicite um novo código." },
        { status: 400 }
      );
    }

    if (new Date(expiresAt) < new Date()) {
      return NextResponse.json(
        { error: "Código expirado. Solicite um novo código." },
        { status: 400 }
      );
    }

    if (code !== storedCode) {
      return NextResponse.json(
        { error: "Código incorreto." },
        { status: 400 }
      );
    }

    // Confirm email and clear verification data
    const { error: confirmError } = await admin.auth.admin.updateUserById(
      userId,
      {
        email_confirm: true,
        app_metadata: {
          verification_code: null,
          verification_expires_at: null,
          custom_email_verified: true,
        },
      }
    );

    if (confirmError) {
      return NextResponse.json(
        { error: "Erro ao confirmar e-mail." },
        { status: 500 }
      );
    }

    return NextResponse.json({ verified: true });
  } catch {
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}
