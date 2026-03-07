import { createAdminClient } from "@/lib/supabase/admin";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get("token");

    if (!token) {
      return NextResponse.json(
        { error: "Token é obrigatório." },
        { status: 400 }
      );
    }

    const admin = createAdminClient();

    const { data: invite } = await admin
      .from("team_members")
      .select("id, team_id, invite_email, accepted_at, teams(name)")
      .eq("invite_token", token)
      .maybeSingle();

    if (!invite) {
      return NextResponse.json(
        { error: "Convite não encontrado ou já expirou." },
        { status: 404 }
      );
    }

    if (invite.accepted_at) {
      return NextResponse.json(
        { error: "Este convite já foi aceito." },
        { status: 400 }
      );
    }

    const teamName =
      Array.isArray(invite.teams)
        ? (invite.teams[0] as { name: string })?.name
        : (invite.teams as { name: string } | null)?.name;

    return NextResponse.json({
      invite: {
        id: invite.id,
        email: invite.invite_email,
        teamName: teamName ?? "Equipe",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { token, name, password } = await request.json();

    if (!token || !name || !password) {
      return NextResponse.json(
        { error: "Token, nome e senha são obrigatórios." },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "A senha deve ter pelo menos 6 caracteres." },
        { status: 400 }
      );
    }

    const admin = createAdminClient();

    // Fetch invite
    const { data: invite } = await admin
      .from("team_members")
      .select("id, team_id, invite_email, accepted_at, professional_id")
      .eq("invite_token", token)
      .maybeSingle();

    if (!invite) {
      return NextResponse.json(
        { error: "Convite não encontrado ou já expirou." },
        { status: 404 }
      );
    }

    if (invite.accepted_at) {
      return NextResponse.json(
        { error: "Este convite já foi aceito." },
        { status: 400 }
      );
    }

    const email = invite.invite_email;
    if (!email) {
      return NextResponse.json(
        { error: "E-mail do convite não encontrado." },
        { status: 400 }
      );
    }

    // Check if the user already exists in auth
    const {
      data: { users },
    } = await admin.auth.admin.listUsers();
    const existingAuthUser = users?.find((u) => u.email === email);

    let userId: string;

    if (existingAuthUser) {
      // User exists in auth — update password and mark verified
      userId = existingAuthUser.id;
      await admin.auth.admin.updateUserById(userId, {
        password,
        app_metadata: { custom_email_verified: true },
      });
    } else {
      // Create new auth user
      const { data: newUser, error: signUpError } =
        await admin.auth.admin.createUser({
          email,
          password,
          email_confirm: true,
          user_metadata: { name, business_type: "other" },
          app_metadata: { custom_email_verified: true },
        });

      if (signUpError || !newUser?.user) {
        return NextResponse.json(
          { error: signUpError?.message ?? "Erro ao criar conta." },
          { status: 500 }
        );
      }

      userId = newUser.user.id;
    }

    // Check if professional profile exists
    const { data: existingProfessional } = await admin
      .from("professionals")
      .select("id")
      .eq("id", userId)
      .maybeSingle();

    if (!existingProfessional) {
      // Create professional profile
      const slug =
        name
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/[^a-z0-9\s-]/g, "")
          .trim()
          .replace(/\s+/g, "-") +
        "-" +
        Math.random().toString(36).slice(2, 6);

      const { error: profError } = await admin.from("professionals").insert({
        id: userId,
        email,
        name,
        business_name: name,
        slug,
        business_type: "other",
      });

      if (profError) {
        return NextResponse.json(
          { error: profError.message },
          { status: 500 }
        );
      }
    }

    // Update team_members: set real professional_id + accepted_at
    const { error: updateError } = await admin
      .from("team_members")
      .update({
        professional_id: userId,
        accepted_at: new Date().toISOString(),
        invite_token: null,
      })
      .eq("id", invite.id);

    if (updateError) {
      return NextResponse.json(
        { error: updateError.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}
