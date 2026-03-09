import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const { code, email: bodyEmail, userId: bodyUserId } = await request.json();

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
    } else {
      // Fallback for post-signUp (no session yet).
      // Prefer userId (from signUp response) over email for direct lookup.
      if (bodyUserId && typeof bodyUserId === "string") {
        const { data: foundUser } = await admin.auth.admin.getUserById(bodyUserId);
        if (!foundUser?.user) {
          return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
        }
        if (foundUser.user.app_metadata?.custom_email_verified) {
          return NextResponse.json({ verified: true });
        }
        userId = foundUser.user.id;
      } else if (bodyEmail) {
        // Secondary fallback: look up via professionals or clients table
        let foundId: string | null = null;
        const { data: prof } = await admin
          .from("professionals")
          .select("id")
          .eq("email", bodyEmail)
          .maybeSingle();
        if (prof) foundId = prof.id;
        if (!foundId) {
          const { data: client } = await admin
            .from("clients")
            .select("auth_id")
            .eq("email", bodyEmail)
            .not("auth_id", "is", null)
            .maybeSingle();
          if (client?.auth_id) foundId = client.auth_id;
        }
        if (!foundId) {
          return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
        }
        const { data: foundUser } = await admin.auth.admin.getUserById(foundId);
        if (!foundUser?.user) {
          return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
        }
        if (foundUser.user.app_metadata?.custom_email_verified) {
          return NextResponse.json({ verified: true });
        }
        userId = foundUser.user.id;
      } else {
        return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
      }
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
