import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { render } from "@react-email/components";
import EmailVerification from "@/emails/email-verification";

export async function POST(request: NextRequest) {
  try {
    let user;

    // Try session-based auth first
    const supabase = await createClient();
    const { data: { user: sessionUser } } = await supabase.auth.getUser();

    if (sessionUser) {
      user = sessionUser;
    } else {
      // Fallback: for post-signUp when session isn't set yet.
      // Accept userId (preferred, from signUp response) or email as fallback.
      const body = await request.json().catch(() => ({}));
      const admin = createAdminClient();

      if (body.userId && typeof body.userId === "string") {
        // Direct lookup by ID — safe, no enumeration risk
        const { data: foundUser } = await admin.auth.admin.getUserById(body.userId);
        if (!foundUser?.user) {
          return NextResponse.json({ sent: true });
        }
        user = foundUser.user;
      } else if (body.email) {
        // Fallback: look up via professionals or clients table
        const { data: prof } = await admin
          .from("professionals")
          .select("id")
          .eq("email", body.email)
          .maybeSingle();
        if (prof) {
          const { data: foundUser } = await admin.auth.admin.getUserById(prof.id);
          if (foundUser?.user) user = foundUser.user;
        }
        if (!user) {
          const { data: client } = await admin
            .from("clients")
            .select("auth_id")
            .eq("email", body.email)
            .not("auth_id", "is", null)
            .maybeSingle();
          if (client?.auth_id) {
            const { data: foundUser } = await admin.auth.admin.getUserById(client.auth_id);
            if (foundUser?.user) user = foundUser.user;
          }
        }
        if (!user) {
          // Avoid leaking whether account exists
          return NextResponse.json({ sent: true });
        }
      } else {
        return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
      }
    }

    if (user.app_metadata?.custom_email_verified) {
      return NextResponse.json({ error: "E-mail já verificado." }, { status: 400 });
    }

    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "Serviço de e-mail não configurado." },
        { status: 503 }
      );
    }

    // Generate 6-digit code
    const code = String(Math.floor(100000 + Math.random() * 900000));
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

    // Store code in user app_metadata via admin client
    const adminForUpdate = createAdminClient();
    const { error: updateError } = await adminForUpdate.auth.admin.updateUserById(
      user.id,
      {
        app_metadata: {
          verification_code: code,
          verification_expires_at: expiresAt,
          custom_email_verified: false,
        },
      }
    );

    if (updateError) {
      return NextResponse.json(
        { error: "Erro ao gerar código de verificação." },
        { status: 500 }
      );
    }

    // Send email via Resend
    const resend = new Resend(apiKey);
    const name = user.user_metadata?.name || "Usuário";

    const html = await render(EmailVerification({ name, code }));

    await resend.emails.send({
      from: "Bokkai <noreply@bokkai.com.br>",
      to: user.email!,
      subject: "Seu código de verificação — Bokkai",
      html,
    });

    return NextResponse.json({ sent: true });
  } catch {
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}
