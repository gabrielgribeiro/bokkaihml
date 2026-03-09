"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import AdminGuard from "@/components/ui/admin-guard";
import { Plus, Pencil, Trash2, AlertCircle, Scissors, Camera, X, Tag } from "lucide-react";
import Image from "next/image";
import { Service } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { uploadImage } from "@/lib/upload";

// ── Switch ────────────────────────────────────────────────────────────────────

function Switch({ checked, onChange, disabled }: { checked: boolean; onChange: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={onChange}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-secondary/30 disabled:opacity-50 ${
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

// ── Service Form Modal ────────────────────────────────────────────────────────

const DURATION_OPTIONS = [15, 30, 45, 60, 90, 120];

interface CategoryOption {
  value: string;
  label: string;
}

interface ServiceFormData {
  name: string;
  duration_minutes: number;
  price_reais: string;
  show_price: boolean;
  active: boolean;
  image_url: string | null;
  photos: string[];
  description: string;
  category: string;
}

function ServiceModal({
  service,
  professionalId,
  categoryOptions,
  onClose,
  onSave,
}: {
  service: Service | null;
  professionalId: string | null;
  categoryOptions: CategoryOption[];
  onClose: () => void;
  onSave: (data: ServiceFormData) => Promise<void>;
}) {
  const [form, setForm] = useState<ServiceFormData>({
    name: service?.name ?? "",
    duration_minutes: service?.duration_minutes ?? 30,
    price_reais: service ? (service.price_cents / 100).toFixed(2) : "",
    show_price: service?.show_price !== false,
    active: service?.active ?? true,
    image_url: service?.image_url ?? null,
    photos: service?.photos ?? [],
    description: service?.description ?? "",
    category: service?.category ?? "geral",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingExtra, setUploadingExtra] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const extraInputRef = useRef<HTMLInputElement>(null);

  async function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const folder = professionalId ? `${professionalId}/services` : "service-images";
      const url = await uploadImage(file, "services", folder);
      setForm((f) => ({ ...f, image_url: url }));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Erro ao fazer upload da imagem.");
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  }

  async function handleExtraPhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (form.photos.length >= 4) {
      setError("Máximo de 4 fotos adicionais.");
      return;
    }
    setUploadingExtra(true);
    try {
      const folder = professionalId ? `${professionalId}/services` : "service-images";
      const url = await uploadImage(file, "services", folder);
      setForm((f) => ({ ...f, photos: [...f.photos, url] }));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Erro ao fazer upload da imagem.");
    } finally {
      setUploadingExtra(false);
      e.target.value = "";
    }
  }

  function handleRemoveExtraPhoto(index: number) {
    setForm((f) => ({ ...f, photos: f.photos.filter((_, i) => i !== index) }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) {
      setError("O nome do serviço é obrigatório.");
      return;
    }
    if (form.show_price && (!form.price_reais || parseFloat(form.price_reais) < 0)) {
      setError("Informe um preço válido (maior ou igual a zero).");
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
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 w-full max-w-md rounded-2xl bg-white shadow-2xl animate-in zoom-in-95 fade-in duration-200 max-h-[90vh] overflow-y-auto">
        <div className="border-b border-gray-100 px-6 py-4 sticky top-0 bg-white z-10">
          <h2 className="font-heading text-lg font-semibold text-foreground">
            {service ? "Editar Serviço" : "Novo Serviço"}
          </h2>
        </div>
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {error && (
            <div className="flex items-center gap-2 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-600">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          {/* Image upload */}
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-foreground">Foto do serviço</label>
            <div
              className="relative h-32 w-32 rounded-xl overflow-hidden cursor-pointer bg-gray-100 border-2 border-dashed border-gray-200 hover:opacity-80 transition-opacity flex items-center justify-center"
              onClick={() => imageInputRef.current?.click()}
            >
              {form.image_url ? (
                <Image
                  src={form.image_url}
                  alt="Foto do serviço"
                  fill
                  className="object-cover"
                  sizes="128px"
                />
              ) : (
                <div className="flex flex-col items-center gap-1 text-gray-400">
                  <Camera className="h-6 w-6" />
                  <span className="text-xs">Adicionar foto</span>
                </div>
              )}
              {uploadingImage && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                  <svg className="h-5 w-5 animate-spin text-white" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                </div>
              )}
            </div>
            {form.image_url && (
              <button
                type="button"
                onClick={() => setForm((f) => ({ ...f, image_url: null }))}
                className="text-xs text-red-500 font-medium hover:underline w-fit"
              >
                Remover foto
              </button>
            )}
            <input
              ref={imageInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={handleImageChange}
            />
          </div>

          {/* Extra photos */}
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-foreground">Fotos adicionais <span className="text-xs font-normal text-gray-400">(até 4)</span></label>
            <div className="flex flex-wrap gap-2">
              {form.photos.map((url, i) => (
                <div key={i} className="relative h-20 w-20 rounded-xl overflow-hidden border border-gray-200">
                  <Image src={url} alt={`Foto ${i + 1}`} fill className="object-cover" sizes="80px" />
                  <button
                    type="button"
                    onClick={() => handleRemoveExtraPhoto(i)}
                    className="absolute top-0.5 right-0.5 rounded-full bg-black/60 p-0.5 text-white hover:bg-black/80 transition-colors"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
              {form.photos.length < 4 && (
                <div
                  className="relative h-20 w-20 rounded-xl overflow-hidden cursor-pointer bg-gray-100 border-2 border-dashed border-gray-200 hover:opacity-80 transition-opacity flex items-center justify-center"
                  onClick={() => extraInputRef.current?.click()}
                >
                  {uploadingExtra ? (
                    <svg className="h-5 w-5 animate-spin text-gray-400" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                  ) : (
                    <Plus className="h-5 w-5 text-gray-400" />
                  )}
                </div>
              )}
            </div>
            <input
              ref={extraInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={handleExtraPhotoChange}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-foreground">
              Nome do serviço <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="h-10 w-full rounded-xl border border-gray-300 px-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
              placeholder="Ex: Corte de cabelo"
            />
          </div>

          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-foreground">Descrição</label>
              <span className="text-xs text-gray-400">{form.description.length}/500</span>
            </div>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value.slice(0, 500) })}
              rows={3}
              className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
              placeholder="Descreva o serviço, o que inclui..."
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-foreground">Categoria</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="h-10 w-full rounded-xl border border-gray-300 px-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 bg-white"
            >
              <option value="geral">Geral / Outros</option>
              {categoryOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-foreground">Duração</label>
            <select
              value={form.duration_minutes}
              onChange={(e) => setForm({ ...form, duration_minutes: Number(e.target.value) })}
              className="h-10 w-full rounded-xl border border-gray-300 px-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 bg-white"
            >
              {DURATION_OPTIONS.map((d) => (
                <option key={d} value={d}>
                  {d} minutos
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center justify-between rounded-xl border border-gray-200 px-4 py-3">
            <div>
              <p className="text-sm font-medium text-foreground">Exibir valor</p>
              <p className="text-xs text-gray-500">
                {form.show_price ? "Preço visível ao cliente" : 'Exibido como "A consultar"'}
              </p>
            </div>
            <Switch
              checked={form.show_price}
              onChange={() => setForm({ ...form, show_price: !form.show_price })}
            />
          </div>
          {form.show_price && (
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-foreground">Preço (R$)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.price_reais}
                onChange={(e) => setForm({ ...form, price_reais: e.target.value })}
                className="h-10 w-full rounded-xl border border-gray-300 px-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                placeholder="0,00"
              />
            </div>
          )}
          <div className="flex items-center justify-between rounded-xl border border-gray-200 px-4 py-3">
            <div>
              <p className="text-sm font-medium text-foreground">Ativo</p>
              <p className="text-xs text-gray-500">Visível para clientes</p>
            </div>
            <Switch
              checked={form.active}
              onChange={() => setForm({ ...form, active: !form.active })}
            />
          </div>
          <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-xl border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving || uploadingImage || uploadingExtra}
              className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90 disabled:opacity-50 transition-colors"
            >
              {saving ? (
                <>
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Salvando…
                </>
              ) : (
                "Salvar"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [professionalId, setProfessionalId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [deletingService, setDeletingService] = useState<Service | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [categoryOptions, setCategoryOptions] = useState<CategoryOption[]>([]);
  const [categoryLabels, setCategoryLabels] = useState<Record<string, string>>({});
  const [categoryIdBySlug, setCategoryIdBySlug] = useState<Record<string, string>>({});
  const [newCategoryName, setNewCategoryName] = useState("");
  const [addingCategory, setAddingCategory] = useState(false);
  const [showCategoryManager, setShowCategoryManager] = useState(false);

  const fetchCategories = useCallback(async () => {
    try {
      const res = await fetch("/api/service-categories");
      if (res.ok) {
        const json = await res.json();
        const rawCats = json.categories ?? [];
        const cats = rawCats.map((c: { slug: string; name: string }) => ({
          value: c.slug,
          label: c.name,
        }));
        setCategoryOptions(cats);
        const labels: Record<string, string> = { geral: "Geral / Outros" };
        const ids: Record<string, string> = {};
        for (const c of rawCats) {
          labels[c.slug] = c.name;
          ids[c.slug] = c.id;
        }
        setCategoryLabels(labels);
        setCategoryIdBySlug(ids);
      }
    } catch {
      // fallback
    }
  }, []);

  const fetchServices = useCallback(async () => {
    setLoading(true);
    try {
      const servicesRes = await fetch("/api/services");
      if (servicesRes.ok) {
        const json = await servicesRes.json();
        const list: Service[] = json.services ?? [];
        setServices(list);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch professional ID once on mount — separate from services to avoid re-fetch loop
  useEffect(() => {
    fetch("/api/professionals")
      .then((r) => r.json())
      .then((d) => { if (d.professional) setProfessionalId(d.professional.id); })
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetchServices();
    fetchCategories();
  }, [fetchServices, fetchCategories]);

  async function handleSave(formData: ServiceFormData) {
    const price_cents = formData.show_price
      ? Math.round(parseFloat(formData.price_reais || "0") * 100)
      : 0;
    const body = {
      name: formData.name,
      duration_minutes: formData.duration_minutes,
      price_cents,
      show_price: formData.show_price,
      active: formData.active,
      image_url: formData.image_url,
      photos: formData.photos.length > 0 ? formData.photos : null,
      description: formData.description || null,
      category: formData.category,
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
    toast.success(isEdit ? "Serviço atualizado com sucesso!" : "Serviço criado com sucesso!");
  }

  async function handleDelete() {
    if (!deletingService) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/services/${deletingService.id}`, { method: "DELETE" });
      if (!res.ok) {
        const json = await res.json();
        toast.error(json.error ?? "Erro ao excluir.");
        return;
      }
      setDeletingService(null);
      await fetchServices();
      toast.success("Serviço excluído com sucesso!");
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
        toast.error(json.error ?? "Erro ao alterar status.");
        return;
      }
      setServices((prev) =>
        prev.map((s) => (s.id === service.id ? json.service : s))
      );
      toast.success(json.service.active ? "Serviço ativado!" : "Serviço desativado!");
    } finally {
      setTogglingId(null);
    }
  }

  function handleNewService() {
    setEditingService(null);
    setModalOpen(true);
  }

  function handleEditService(service: Service) {
    setEditingService(service);
    setModalOpen(true);
  }

  function handleCloseModal() {
    setModalOpen(false);
    setEditingService(null);
  }

  function slugifyCategory(text: string): string {
    return text
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");
  }

  async function handleAddCategory() {
    const name = newCategoryName.trim();
    if (!name) return;
    const slug = slugifyCategory(name);
    if (!slug) return;

    setAddingCategory(true);
    try {
      const res = await fetch("/api/service-categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, slug }),
      });
      if (res.ok) {
        setNewCategoryName("");
        await fetchCategories();
        toast.success("Categoria criada!");
      } else {
        const json = await res.json();
        toast.error(json.error ?? "Erro ao criar categoria.");
      }
    } catch {
      toast.error("Erro ao criar categoria.");
    } finally {
      setAddingCategory(false);
    }
  }

  async function handleDeleteCategory(slug: string) {
    try {
      const catId = categoryIdBySlug[slug];
      if (!catId) return;

      const res = await fetch("/api/service-categories", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: catId }),
      });
      if (res.ok) {
        await fetchCategories();
        toast.success("Categoria excluída!");
      } else {
        const json = await res.json();
        toast.error(json.error ?? "Erro ao excluir categoria.");
      }
    } catch {
      toast.error("Erro ao excluir categoria.");
    }
  }

  return (
    <AdminGuard>
    <div className="p-6 md:p-8 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">Serviços</h1>
          <p className="mt-1 text-sm text-gray-500">
            Gerencie os serviços oferecidos no seu negócio.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowCategoryManager(!showCategoryManager)}
            className="flex items-center gap-2 rounded-xl border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <Tag className="h-4 w-4" />
            Categorias
          </button>
          <button
            onClick={handleNewService}
            className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary/90 transition-colors shadow-sm hover:shadow-md"
          >
            <Plus className="h-4 w-4" />
            Novo Serviço
          </button>
        </div>
      </div>

      {/* Category Manager */}
      {showCategoryManager && (
        <div className="mb-6 rounded-2xl border border-gray-100 bg-white shadow-sm p-5">
          <h3 className="font-heading text-sm font-semibold text-foreground mb-3">
            Categorias de Serviço
          </h3>
          <p className="text-xs text-gray-400 mb-4">
            Gerencie as categorias disponíveis para seus serviços.
          </p>

          <div className="flex flex-wrap gap-2 mb-4">
            {categoryOptions.map((cat) => (
              <div
                key={cat.value}
                className="group flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-600"
              >
                {cat.label}
                <button
                  type="button"
                  onClick={() => handleDeleteCategory(cat.value)}
                  className="text-blue-400 hover:text-red-500 transition-colors sm:opacity-0 sm:group-hover:opacity-100"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
            {categoryOptions.length === 0 && (
              <p className="text-xs text-gray-400">Nenhuma categoria criada ainda.</p>
            )}
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddCategory();
                }
              }}
              placeholder="Nova categoria..."
              className="flex-1 h-9 rounded-xl border border-gray-300 px-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
            <button
              type="button"
              onClick={handleAddCategory}
              disabled={addingCategory || !newCategoryName.trim()}
              className="flex items-center gap-1.5 rounded-xl bg-secondary px-3 py-2 text-xs font-semibold text-white hover:bg-secondary/90 disabled:opacity-50 transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              Adicionar
            </button>
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-gray-100 bg-white shadow-sm">
        {loading ? (
          <div className="space-y-0">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-4 px-6 py-4 border-b border-gray-50 last:border-0">
                <div className="h-10 w-10 rounded-xl bg-gray-200 animate-pulse shrink-0" />
                <div className="h-4 w-48 rounded bg-gray-200 animate-pulse" />
                <div className="h-4 w-16 rounded bg-gray-200 animate-pulse" />
                <div className="h-4 w-16 rounded bg-gray-200 animate-pulse" />
                <div className="ml-auto h-6 w-16 rounded-full bg-gray-200 animate-pulse" />
              </div>
            ))}
          </div>
        ) : services.length === 0 ? (
          <div className="flex flex-col items-center py-16 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 text-gray-400 mb-4">
              <Scissors className="h-7 w-7" />
            </div>
            <p className="font-heading text-base font-semibold text-gray-600 mb-1">Nenhum serviço cadastrado</p>
            <p className="text-sm text-gray-400 mb-5">Adicione seu primeiro serviço para começar a receber agendamentos</p>
            <button
              onClick={handleNewService}
              className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary/90 transition-colors"
            >
              <Plus className="h-4 w-4" />
              Adicionar serviço
            </button>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-gray-100 bg-gray-50/50 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-6 py-3">Serviço</th>
                    <th className="px-6 py-3">Categoria</th>
                    <th className="px-6 py-3">Duração</th>
                    <th className="px-6 py-3">Preço</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {services.map((service) => (
                    <tr key={service.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {service.image_url ? (
                            <div className="relative h-10 w-10 rounded-xl overflow-hidden flex-shrink-0">
                              <Image
                                src={service.image_url}
                                alt={service.name}
                                fill
                                className="object-cover"
                                sizes="40px"
                              />
                            </div>
                          ) : (
                            <div className="h-10 w-10 rounded-xl bg-gray-100 flex items-center justify-center text-gray-400 flex-shrink-0">
                              <Scissors className="h-4 w-4" />
                            </div>
                          )}
                          <div>
                            <p className="font-medium text-foreground">{service.name}</p>
                            {service.description && (
                              <p className="text-xs text-gray-400 line-clamp-1 max-w-xs">{service.description}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">
                          {categoryLabels[service.category ?? "geral"] ?? service.category ?? "Geral"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-500">{service.duration_minutes} min</td>
                      <td className="px-6 py-4 font-medium text-foreground">
                        {service.show_price === false ? (
                          <span className="text-gray-400 italic text-sm">A consultar</span>
                        ) : (
                          formatCurrency(service.price_cents)
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            service.active ? "bg-emerald-100 text-emerald-800" : "bg-gray-100 text-gray-600"
                          }`}>
                            {service.active ? "Ativo" : "Inativo"}
                          </span>
                          <Switch
                            checked={service.active}
                            onChange={() => handleToggle(service)}
                            disabled={togglingId === service.id}
                          />
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleEditService(service)}
                          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary/10 transition-colors mr-1"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Editar
                        </button>
                        <button
                          onClick={() => setDeletingService(service)}
                          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Excluir
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <ul className="divide-y divide-gray-50 md:hidden">
              {services.map((service) => (
                <li key={service.id} className="p-4">
                  <div className="flex items-start gap-3">
                    {service.image_url ? (
                      <div className="relative h-12 w-12 rounded-xl overflow-hidden flex-shrink-0">
                        <Image
                          src={service.image_url}
                          alt={service.name}
                          fill
                          className="object-cover"
                          sizes="48px"
                        />
                      </div>
                    ) : (
                      <div className="h-12 w-12 rounded-xl bg-gray-100 flex items-center justify-center text-gray-400 flex-shrink-0">
                        <Scissors className="h-5 w-5" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-medium text-foreground">{service.name}</p>
                          <p className="text-xs text-gray-400 mt-0.5">
                            {categoryLabels[service.category ?? "geral"] ?? service.category ?? "Geral"} · {service.duration_minutes} min
                          </p>
                        </div>
                        <p className="font-semibold text-foreground text-sm shrink-0">
                          {service.show_price === false ? (
                            <span className="text-gray-400 italic">A consultar</span>
                          ) : (
                            formatCurrency(service.price_cents)
                          )}
                        </p>
                      </div>
                      {service.description && (
                        <p className="text-xs text-gray-400 line-clamp-1 mt-1">{service.description}</p>
                      )}
                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center gap-2">
                          <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            service.active ? "bg-emerald-100 text-emerald-800" : "bg-gray-100 text-gray-600"
                          }`}>
                            {service.active ? "Ativo" : "Inativo"}
                          </span>
                          <Switch
                            checked={service.active}
                            onChange={() => handleToggle(service)}
                            disabled={togglingId === service.id}
                          />
                        </div>
                        <div className="flex gap-1">
                          <button
                            onClick={() => handleEditService(service)}
                            className="rounded-lg p-2 text-primary hover:bg-primary/10 transition-colors"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => setDeletingService(service)}
                            className="rounded-lg p-2 text-red-600 hover:bg-red-50 transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      {modalOpen && (
        <ServiceModal
          service={editingService}
          professionalId={professionalId}
          categoryOptions={categoryOptions}
          onClose={handleCloseModal}
          onSave={handleSave}
        />
      )}

      <ConfirmDialog
        open={!!deletingService}
        onClose={() => setDeletingService(null)}
        onConfirm={handleDelete}
        title="Excluir serviço"
        description={`Tem certeza que deseja excluir "${deletingService?.name}"? Esta ação não pode ser desfeita.`}
        confirmText="Excluir"
        isLoading={deleting}
        variant="danger"
      />
    </div>
    </AdminGuard>
  );
}
