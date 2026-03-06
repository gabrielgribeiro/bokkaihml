"use client";

import { useCallback, useEffect, useState } from "react";
import { Service } from "@/types";
import { formatCurrency } from "@/lib/utils";

// ── Toast ────────────────────────────────────────────────────────────────────

type ToastType = "success" | "error";

interface ToastMessage {
  id: number;
  message: string;
  type: ToastType;
}

function Toast({ toasts, dismiss }: { toasts: ToastMessage[]; dismiss: (id: number) => void }) {
  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-white shadow-lg transition-all ${
            t.type === "success" ? "bg-secondary" : "bg-red-500"
          }`}
        >
          <span>{t.message}</span>
          <button onClick={() => dismiss(t.id)} className="ml-2 opacity-70 hover:opacity-100">
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}

// ── Switch ────────────────────────────────────────────────────────────────────

function Switch({ checked, onChange, disabled }: { checked: boolean; onChange: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={onChange}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none disabled:opacity-50 ${
        checked ? "bg-secondary" : "bg-gray-300"
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
          checked ? "translate-x-6" : "translate-x-1"
        }`}
      />
    </button>
  );
}

// ── Badge ────────────────────────────────────────────────────────────────────

function Badge({ active }: { active: boolean }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
        active ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-600"
      }`}
    >
      {active ? "Ativo" : "Inativo"}
    </span>
  );
}

// ── Service Form Modal ────────────────────────────────────────────────────────

const DURATION_OPTIONS = [15, 30, 45, 60, 90, 120];

interface ServiceFormData {
  name: string;
  duration_minutes: number;
  price_reais: string;
  active: boolean;
}

function ServiceModal({
  service,
  onClose,
  onSave,
}: {
  service: Service | null;
  onClose: () => void;
  onSave: (data: ServiceFormData) => Promise<void>;
}) {
  const [form, setForm] = useState<ServiceFormData>({
    name: service?.name ?? "",
    duration_minutes: service?.duration_minutes ?? 30,
    price_reais: service ? (service.price_cents / 100).toFixed(2) : "",
    active: service?.active ?? true,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) {
      setError("O nome do serviço é obrigatório.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await onSave(form);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Erro ao salvar serviço.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-xl bg-white shadow-xl">
        <div className="border-b px-6 py-4">
          <h2 className="text-lg font-semibold text-foreground">
            {service ? "Editar Serviço" : "Novo Serviço"}
          </h2>
        </div>
        <form onSubmit={handleSubmit} className="px-6 py-4 space-y-4">
          {error && (
            <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Nome do serviço <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              placeholder="Ex: Corte de cabelo"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Duração</label>
            <select
              value={form.duration_minutes}
              onChange={(e) => setForm({ ...form, duration_minutes: Number(e.target.value) })}
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            >
              {DURATION_OPTIONS.map((d) => (
                <option key={d} value={d}>
                  {d} minutos
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Preço (R$)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.price_reais}
              onChange={(e) => setForm({ ...form, price_reais: e.target.value })}
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              placeholder="0,00"
            />
          </div>
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-gray-700">Ativo</label>
            <Switch
              checked={form.active}
              onChange={() => setForm({ ...form, active: !form.active })}
            />
          </div>
        </form>
        <div className="flex justify-end gap-3 border-t px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="submit"
            form=""
            disabled={saving}
            onClick={(e) => {
              e.preventDefault();
              const form_el = (e.currentTarget as HTMLElement)
                .closest(".fixed")
                ?.querySelector("form");
              form_el?.requestSubmit();
            }}
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-blue-900 disabled:opacity-50"
          >
            {saving ? "Salvando…" : "Salvar"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Delete Alert Dialog ───────────────────────────────────────────────────────

function DeleteDialog({
  onConfirm,
  onCancel,
  deleting,
}: {
  onConfirm: () => void;
  onCancel: () => void;
  deleting: boolean;
}) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-sm rounded-xl bg-white shadow-xl">
        <div className="px-6 py-4">
          <h2 className="text-lg font-semibold text-foreground">Excluir serviço</h2>
          <p className="mt-2 text-sm text-gray-600">
            Tem certeza que deseja excluir este serviço? Esta ação não pode ser desfeita.
          </p>
        </div>
        <div className="flex justify-end gap-3 border-t px-6 py-4">
          <button
            onClick={onCancel}
            disabled={deleting}
            className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            onClick={onConfirm}
            disabled={deleting}
            className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
          >
            {deleting ? "Excluindo…" : "Excluir"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [deletingService, setDeletingService] = useState<Service | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  function addToast(message: string, type: ToastType = "success") {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4000);
  }

  function dismissToast(id: number) {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }

  const fetchServices = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/services");
      const json = await res.json();
      if (res.ok) setServices(json.services ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  async function handleSave(formData: ServiceFormData) {
    const price_cents = Math.round(parseFloat(formData.price_reais || "0") * 100);
    const body = {
      name: formData.name,
      duration_minutes: formData.duration_minutes,
      price_cents,
      active: formData.active,
    };

    const isEdit = !!editingService;
    const url = isEdit ? `/api/services/${editingService!.id}` : "/api/services";
    const method = isEdit ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const json = await res.json();
    if (!res.ok) throw new Error(json.error ?? "Erro ao salvar.");

    setModalOpen(false);
    setEditingService(null);
    await fetchServices();
    addToast(isEdit ? "Serviço atualizado com sucesso!" : "Serviço criado com sucesso!");
  }

  async function handleDelete() {
    if (!deletingService) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/services/${deletingService.id}`, { method: "DELETE" });
      if (!res.ok) {
        const json = await res.json();
        addToast(json.error ?? "Erro ao excluir.", "error");
        return;
      }
      setDeletingService(null);
      await fetchServices();
      addToast("Serviço excluído com sucesso!");
    } finally {
      setDeleting(false);
    }
  }

  async function handleToggle(service: Service) {
    setTogglingId(service.id);
    try {
      const res = await fetch(`/api/services/${service.id}/toggle`, { method: "PATCH" });
      const json = await res.json();
      if (!res.ok) {
        addToast(json.error ?? "Erro ao alterar status.", "error");
        return;
      }
      setServices((prev) =>
        prev.map((s) => (s.id === service.id ? json.service : s))
      );
      addToast(json.service.active ? "Serviço ativado!" : "Serviço desativado!");
    } finally {
      setTogglingId(null);
    }
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Serviços</h1>
          <p className="mt-1 text-sm text-gray-500">
            Gerencie os serviços oferecidos no seu negócio.
          </p>
        </div>
        <button
          onClick={() => { setEditingService(null); setModalOpen(true); }}
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-blue-900"
        >
          + Novo Serviço
        </button>
      </div>

      <div className="mt-8 rounded-xl border bg-white shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-500">Carregando serviços…</div>
        ) : services.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-gray-500">
              Nenhum serviço cadastrado. Adicione seu primeiro serviço!
            </p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b bg-gray-50 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-6 py-3">Nome</th>
                <th className="px-6 py-3">Duração</th>
                <th className="px-6 py-3">Preço</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {services.map((service) => (
                <tr key={service.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-foreground">{service.name}</td>
                  <td className="px-6 py-4 text-gray-600">{service.duration_minutes} min</td>
                  <td className="px-6 py-4 text-gray-600">{formatCurrency(service.price_cents)}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Badge active={service.active} />
                      <Switch
                        checked={service.active}
                        onChange={() => handleToggle(service)}
                        disabled={togglingId === service.id}
                      />
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => { setEditingService(service); setModalOpen(true); }}
                      className="mr-2 rounded px-3 py-1 text-xs font-medium text-primary hover:bg-blue-50"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => setDeletingService(service)}
                      className="rounded px-3 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                    >
                      Excluir
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modalOpen && (
        <ServiceModal
          service={editingService}
          onClose={() => { setModalOpen(false); setEditingService(null); }}
          onSave={handleSave}
        />
      )}

      {deletingService && (
        <DeleteDialog
          onConfirm={handleDelete}
          onCancel={() => setDeletingService(null)}
          deleting={deleting}
        />
      )}

      <Toast toasts={toasts} dismiss={dismissToast} />
    </div>
  );
}
