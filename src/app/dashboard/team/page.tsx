"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import AdminGuard from "@/components/ui/admin-guard";
import { Users, UserPlus, Trash2, Mail, Zap } from "lucide-react";

// ── Types ─────────────────────────────────────────────────────────────────────

interface Team {
  id: string;
  name: string;
  slug: string;
  owner_id: string;
  created_at: string;
}

interface Professional {
  id: string;
  name: string;
  email: string;
  business_name: string;
  slug: string;
}

interface TeamMember {
  id: string;
  team_id: string;
  professional_id: string;
  role: "owner" | "admin" | "member";
  invited_at: string;
  accepted_at?: string | null;
  professionals: Professional | Professional[] | null;
}

// ── Role Badge ────────────────────────────────────────────────────────────────

function RoleBadge({ role }: { role: "owner" | "admin" | "member" }) {
  const config: Record<string, { label: string; className: string }> = {
    owner: {
      label: "Proprietário",
      className: "bg-primary/10 text-primary",
    },
    admin: { label: "Admin", className: "bg-blue-100 text-blue-800" },
    member: { label: "Membro", className: "bg-gray-100 text-gray-700" },
  };
  const { label, className } = config[role];
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${className}`}
    >
      {label}
    </span>
  );
}

// ── Create Team Form ──────────────────────────────────────────────────────────

function CreateTeamForm({ onCreated }: { onCreated: () => void }) {
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleNameChange(value: string) {
    setName(value);
    const autoSlug = value
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-");
    setSlug(autoSlug);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/teams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, slug }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Erro ao criar equipe.");
        return;
      }
      onCreated();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-8 shadow-sm max-w-md mx-auto mt-8">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary mb-4">
        <Users className="h-5 w-5" />
      </div>
      <h2 className="font-heading text-xl font-semibold text-foreground mb-2">
        Criar Equipe
      </h2>
      <p className="text-sm text-gray-500 mb-6">
        Crie uma equipe para colaborar com outros profissionais.
      </p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-foreground">
            Nome da equipe
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => handleNameChange(e.target.value)}
            placeholder="Ex.: Studio Silva"
            className="h-10 w-full rounded-xl border border-gray-300 px-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-foreground">
            Slug (identificador)
          </label>
          <input
            type="text"
            required
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="studio-silva"
            pattern="^[a-z0-9-]+$"
            className="h-10 w-full rounded-xl border border-gray-300 px-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
          <p className="text-xs text-gray-400">
            Apenas letras minúsculas, números e hífens.
          </p>
        </div>
        {error && (
          <p className="text-sm text-red-600">{error}</p>
        )}
        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary/90 disabled:opacity-50 transition-colors"
        >
          {loading ? (
            <>
              <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Criando…
            </>
          ) : (
            "Criar Equipe"
          )}
        </button>
      </form>
    </div>
  );
}

// ── Invite Form ───────────────────────────────────────────────────────────────

function InviteForm({ onInvited }: { onInvited: () => void }) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"admin" | "member">("member");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/teams/invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, role }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Erro ao enviar convite.");
        return;
      }
      setEmail("");
      setRole("member");
      onInvited();
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-3">
      <div className="flex-1 min-w-[200px] flex flex-col gap-1">
        <label className="text-xs font-medium text-gray-500">
          E-mail do profissional
        </label>
        <div className="relative">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
            <Mail className="h-4 w-4" />
          </div>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="profissional@email.com"
            className="h-10 w-full rounded-xl border border-gray-300 pl-10 pr-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium text-gray-500">Perfil</label>
        <select
          value={role}
          onChange={(e) => setRole(e.target.value as "admin" | "member")}
          className="h-10 rounded-xl border border-gray-300 px-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 bg-white"
        >
          <option value="member">Membro</option>
          <option value="admin">Admin</option>
        </select>
      </div>
      <button
        type="submit"
        disabled={loading}
        className="flex h-10 items-center gap-2 rounded-xl bg-secondary px-4 text-sm font-semibold text-white hover:bg-secondary/90 disabled:opacity-50 transition-colors"
      >
        {loading ? (
          <>
            <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Convidando…
          </>
        ) : (
          <>
            <UserPlus className="h-4 w-4" />
            Convidar
          </>
        )}
      </button>
      {error && <p className="w-full text-sm text-red-600">{error}</p>}
    </form>
  );
}

// ── Member List ───────────────────────────────────────────────────────────────

function MemberList({
  members,
  ownerId,
  currentUserId,
  onRemove,
  removingId,
}: {
  members: TeamMember[];
  ownerId: string;
  currentUserId: string;
  onRemove: (memberId: string) => void;
  removingId: string | null;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
      <table className="w-full text-sm">
        <thead className="border-b border-gray-100 bg-gray-50/50 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
          <tr>
            <th className="px-6 py-3">Nome</th>
            <th className="px-6 py-3">E-mail</th>
            <th className="px-6 py-3">Perfil</th>
            <th className="px-6 py-3">Status</th>
            {currentUserId === ownerId && (
              <th className="px-6 py-3 text-right">Ações</th>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {members.map((member) => {
            const professional = Array.isArray(member.professionals)
              ? member.professionals[0]
              : member.professionals;
            const isOwner = member.professional_id === ownerId;
            const accepted = !!member.accepted_at;

            return (
              <tr key={member.id} className="hover:bg-gray-50/50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-bold">
                      {(professional?.name ?? "?")[0].toUpperCase()}
                    </div>
                    <span className="font-medium text-foreground">
                      {professional?.name ?? "—"}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 text-gray-500">
                  {professional?.email ?? "—"}
                </td>
                <td className="px-6 py-4">
                  <RoleBadge role={member.role} />
                </td>
                <td className="px-6 py-4">
                  {accepted ? (
                    <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                      Aceito
                    </span>
                  ) : (
                    <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                      Pendente
                    </span>
                  )}
                </td>
                {currentUserId === ownerId && (
                  <td className="px-6 py-4 text-right">
                    {!isOwner && (
                      <button
                        onClick={() => onRemove(member.id)}
                        disabled={removingId === member.id}
                        className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50 transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        {removingId === member.id ? "Removendo…" : "Remover"}
                      </button>
                    )}
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export default function TeamPage() {
  const [team, setTeam] = useState<Team | null>(null);
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState<string | null>(null);

  const fetchTeam = useCallback(async () => {
    setLoading(true);
    try {
      const [teamRes, profileRes] = await Promise.all([
        fetch("/api/teams"),
        fetch("/api/professionals"),
      ]);
      if (teamRes.ok) {
        const json = await teamRes.json();
        setTeam(json.team ?? null);
        setMembers(json.members ?? []);
      }
      if (profileRes.ok) {
        const json = await profileRes.json();
        setCurrentUserId(json.professional?.id ?? "");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTeam();
  }, [fetchTeam]);

  async function handleRemoveMember(memberId: string) {
    setRemovingId(memberId);
    try {
      const res = await fetch(`/api/teams/members/${memberId}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error ?? "Erro ao remover membro.");
        return;
      }
      toast.success("Membro removido com sucesso.");
      await fetchTeam();
    } finally {
      setRemovingId(null);
    }
  }

  if (loading) {
    return (
      <div className="p-6 md:p-8 max-w-4xl mx-auto">
        <div className="mb-8">
          <div className="h-8 w-32 rounded bg-gray-200 animate-pulse mb-2" />
          <div className="h-4 w-64 rounded bg-gray-200 animate-pulse" />
        </div>
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 w-full rounded-xl bg-gray-200 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <AdminGuard>
    <div className="p-6 md:p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="font-heading text-2xl font-bold text-foreground">Equipe</h1>
        <p className="mt-1 text-sm text-gray-500">
          Gerencie sua equipe de profissionais.
        </p>
      </div>

      {!team ? (
        <CreateTeamForm
          onCreated={() => {
            toast.success("Equipe criada com sucesso!");
            fetchTeam();
          }}
        />
      ) : (
        <div className="space-y-6">
          {/* Team header */}
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                  <Zap className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h2 className="font-heading text-lg font-semibold text-foreground">
                    {team.name}
                  </h2>
                  <p className="text-sm text-gray-500">
                    /{team.slug}
                  </p>
                </div>
              </div>
              <span className="text-xs text-gray-400 bg-gray-50 px-3 py-1.5 rounded-lg">
                Criada em{" "}
                {new Date(team.created_at).toLocaleDateString("pt-BR", {
                  timeZone: "America/Sao_Paulo",
                })}
              </span>
            </div>
          </div>

          {/* Members list */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <h3 className="font-heading text-base font-semibold text-foreground">
                Membros
              </h3>
              <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">
                {members.length}
              </span>
            </div>
            <MemberList
              members={members}
              ownerId={team.owner_id}
              currentUserId={currentUserId}
              onRemove={handleRemoveMember}
              removingId={removingId}
            />
          </div>

          {/* Invite form (only for owner/admin) */}
          {members.some(
            (m) =>
              m.professional_id === currentUserId &&
              ["owner", "admin"].includes(m.role)
          ) && (
            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <UserPlus className="h-4 w-4 text-secondary" />
                <h3 className="font-heading text-base font-semibold text-foreground">
                  Convidar profissional
                </h3>
              </div>
              <InviteForm
                onInvited={() => {
                  toast.success("Convite enviado com sucesso!");
                  fetchTeam();
                }}
              />
            </div>
          )}
        </div>
      )}
    </div>
    </AdminGuard>
  );
}

