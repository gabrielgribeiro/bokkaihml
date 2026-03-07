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
      // Fallback: accept email in body (for post-signUp when session isn't set yet)
      const body = await request.json().catch(() => ({}));
      if (!body.email) {
        return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
      }
      const admin = createAdminClient();
      const { data: { users } } = await admin.auth.admin.listUsers();
      const found = users?.find((u) => u.email === body.email);
      if (!found) {
        return NextResponse.json({ error: "Usuário não encontrado." }, { status: 404 });
      }
      user = found;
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
      from: "Bokkai <onboarding@resend.dev>",
      to: user.email!,
      subject: `Código de verificação — ${code}`,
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
