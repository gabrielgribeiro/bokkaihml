"use client";

import { useCallback, useEffect, useState } from "react";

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

// ── Toast ─────────────────────────────────────────────────────────────────────

type ToastType = "success" | "error";

interface ToastMessage {
  id: number;
  message: string;
  type: ToastType;
}

function Toast({
  toasts,
  dismiss,
}: {
  toasts: ToastMessage[];
  dismiss: (id: number) => void;
}) {
  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-white shadow-lg ${
            t.type === "success" ? "bg-secondary" : "bg-red-500"
          }`}
        >
          <span>{t.message}</span>
          <button
            onClick={() => dismiss(t.id)}
            className="ml-2 opacity-70 hover:opacity-100"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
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
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${className}`}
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
    <div className="rounded-xl border bg-white p-8 shadow-sm max-w-md mx-auto mt-8">
      <h2 className="text-xl font-semibold text-foreground mb-2">
        Criar Equipe
      </h2>
      <p className="text-sm text-gray-500 mb-6">
        Crie uma equipe para colaborar com outros profissionais.
      </p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Nome da equipe
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => handleNameChange(e.target.value)}
            placeholder="Ex.: Studio Silva"
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Slug (identificador)
          </label>
          <input
            type="text"
            required
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="studio-silva"
            pattern="^[a-z0-9-]+$"
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
          <p className="mt-1 text-xs text-gray-400">
            Apenas letras minúsculas, números e hífens.
          </p>
        </div>
        {error && (
          <p className="text-sm text-red-600">{error}</p>
        )}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
        >
          {loading ? "Criando…" : "Criar Equipe"}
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
      <div className="flex-1 min-w-[200px]">
        <label className="block text-xs font-medium text-gray-500 mb-1">
          E-mail do profissional
        </label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="profissional@email.com"
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
        />
      </div>
      <div>
        <label className="block text-xs font-medium text-gray-500 mb-1">
          Perfil
        </label>
        <select
          value={role}
          onChange={(e) => setRole(e.target.value as "admin" | "member")}
          className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
        >
          <option value="member">Membro</option>
          <option value="admin">Admin</option>
        </select>
      </div>
      <button
        type="submit"
        disabled={loading}
        className="rounded-md bg-secondary px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50"
      >
        {loading ? "Convidando…" : "Convidar"}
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
    <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
      <table className="w-full text-sm">
        <thead className="border-b bg-gray-50 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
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
        <tbody className="divide-y">
          {members.map((member) => {
            const professional = Array.isArray(member.professionals)
              ? member.professionals[0]
              : member.professionals;
            const isOwner = member.professional_id === ownerId;
            const accepted = !!member.accepted_at;

            return (
              <tr key={member.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 font-medium text-foreground">
                  {professional?.name ?? "—"}
                </td>
                <td className="px-6 py-4 text-gray-600">
                  {professional?.email ?? "—"}
                </td>
                <td className="px-6 py-4">
                  <RoleBadge role={member.role} />
                </td>
                <td className="px-6 py-4">
                  {accepted ? (
                    <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
                      Aceito
                    </span>
                  ) : (
                    <span className="inline-flex items-center rounded-full bg-yellow-100 px-2.5 py-0.5 text-xs font-medium text-yellow-800">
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
                        className="rounded px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                      >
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
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  function addToast(message: string, type: ToastType = "success") {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(
      () => setToasts((prev) => prev.filter((t) => t.id !== id)),
      4000
    );
  }

  function dismissToast(id: number) {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }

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
        addToast(json.error ?? "Erro ao remover membro.", "error");
        return;
      }
      addToast("Membro removido com sucesso.");
      await fetchTeam();
    } finally {
      setRemovingId(null);
    }
  }

  if (loading) {
    return (
      <div className="p-6 md:p-8">
        <div className="text-gray-500">Carregando…</div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Equipe</h1>
        <p className="mt-1 text-sm text-gray-500">
          Gerencie sua equipe de profissionais.
        </p>
      </div>

      {!team ? (
        <CreateTeamForm
          onCreated={() => {
            addToast("Equipe criada com sucesso!");
            fetchTeam();
          }}
        />
      ) : (
        <div className="space-y-6">
          {/* Team header */}
          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <h2 className="text-xl font-semibold text-foreground">
                  {team.name}
                </h2>
                <p className="text-sm text-gray-500 mt-0.5">
                  Slug:{" "}
                  <span className="font-mono text-secondary">/{team.slug}</span>
                </p>
              </div>
              <span className="text-sm text-gray-400">
                Criada em{" "}
                {new Date(team.created_at).toLocaleDateString("pt-BR", {
                  timeZone: "America/Sao_Paulo",
                })}
              </span>
            </div>
          </div>

          {/* Members list */}
          <div className="space-y-4">
            <h3 className="text-base font-semibold text-foreground">
              Membros ({members.length})
            </h3>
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
            <div className="rounded-xl border bg-white p-6 shadow-sm space-y-4">
              <h3 className="text-base font-semibold text-foreground">
                Convidar profissional
              </h3>
              <InviteForm
                onInvited={() => {
                  addToast("Convite enviado com sucesso!");
                  fetchTeam();
                }}
              />
            </div>
          )}
        </div>
      )}

      <Toast toasts={toasts} dismiss={dismissToast} />
    </div>
  );
}
