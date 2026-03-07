"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import AdminGuard from "@/components/ui/admin-guard";
import {
  Camera,
  Globe,
  Instagram,
  Facebook,
  ExternalLink,
  X,
  Store,
} from "lucide-react";
import Image from "next/image";
import { FadeIn } from "@/components/ui/animations";
import { uploadImage } from "@/lib/upload";
import { Professional } from "@/types";
import { SERVICE_MODES, SERVICE_MODE_ICONS } from "@/lib/constants";

// ── Image Upload Area ─────────────────────────────────────────────────────────

function ImageUploadArea({
  imageUrl,
  onUpload,
  onRemove,
  shape,
  label,
  uploading,
}: {
  imageUrl: string | null;
  onUpload: (file: File) => Promise<void>;
  onRemove: () => void;
  shape: "circle" | "banner";
  label: string;
  uploading: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    await onUpload(file);
    e.target.value = "";
  }

  if (shape === "circle") {
    return (
      <div className="flex flex-col items-center gap-3">
        <div
          className="relative h-24 w-24 rounded-full border-4 border-white shadow-md cursor-pointer overflow-hidden bg-gray-100 hover:opacity-90 transition-opacity"
          onClick={() => inputRef.current?.click()}
        >
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={label}
              fill
              className="object-cover"
              sizes="96px"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-gray-400">
              <Camera className="h-8 w-8" />
            </div>
          )}
          {uploading && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/40">
              <svg className="h-5 w-5 animate-spin text-white" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            </div>
          )}
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="text-xs text-primary font-medium hover:underline disabled:opacity-50"
          >
            {imageUrl ? "Alterar foto" : "Adicionar logo"}
          </button>
          {imageUrl && (
            <button
              type="button"
              onClick={onRemove}
              disabled={uploading}
              className="text-xs text-red-500 font-medium hover:underline disabled:opacity-50"
            >
              Remover
            </button>
          )}
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={handleChange}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <div
        className="relative w-full h-40 rounded-2xl overflow-hidden cursor-pointer bg-gray-100 hover:opacity-90 transition-opacity border-2 border-dashed border-gray-200"
        onClick={() => inputRef.current?.click()}
      >
        {imageUrl ? (
          <>
            <Image
              src={imageUrl}
              alt={label}
              fill
              className="object-cover"
              sizes="100vw"
            />
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onRemove();
              }}
              className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </>
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-gray-400">
            <Camera className="h-7 w-7" />
            <span className="text-sm">Adicionar capa (16:9)</span>
          </div>
        )}
        {uploading && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/30">
            <svg className="h-6 w-6 animate-spin text-white" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          </div>
        )}
      </div>
      {!imageUrl && (
        <p className="text-xs text-gray-400">JPG, PNG ou WebP · máx. 5 MB</p>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={handleChange}
      />
    </div>
  );
}

// ── Store Preview Card ────────────────────────────────────────────────────────

function StorePreview({
  businessName,
  logoUrl,
  bannerUrl,
  about,
  themeColor,
}: {
  businessName: string;
  logoUrl: string | null;
  bannerUrl: string | null;
  about: string;
  themeColor: string;
}) {
  const initials = (businessName || "B")
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  return (
    <div className="rounded-2xl overflow-hidden border border-gray-100 shadow-sm bg-white max-w-sm mx-auto">
      {/* Banner */}
      <div
        className="relative h-24 w-full"
        style={{
          background: bannerUrl
            ? undefined
            : `linear-gradient(135deg, ${themeColor}, ${themeColor}cc)`,
        }}
      >
        {bannerUrl && (
          <Image
            src={bannerUrl}
            alt="Banner"
            fill
            className="object-cover"
            sizes="384px"
          />
        )}
        {bannerUrl && (
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
        )}
      </div>

      {/* Logo + info */}
      <div className="px-4 pb-4">
        <div className="-mt-8 flex items-end gap-3 mb-3">
          <div
            className="h-16 w-16 rounded-full border-4 border-white shadow-md overflow-hidden flex-shrink-0"
            style={{ background: themeColor }}
          >
            {logoUrl ? (
              <Image
                src={logoUrl}
                alt="Logo"
                width={64}
                height={64}
                className="object-cover w-full h-full"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-white font-bold text-lg">
                {initials}
              </div>
            )}
          </div>
        </div>
        <p className="font-heading font-bold text-foreground text-base">
          {businessName || "Nome da Loja"}
        </p>
        {about && (
          <p className="mt-1 text-xs text-gray-500 line-clamp-2">{about}</p>
        )}
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────

interface StoreFormData {
  logo_url: string | null;
  banner_url: string | null;
  about: string;
  theme_color: string;
  instagram: string;
  facebook: string;
  website: string;
  service_mode: string;
}

export default function StorePage() {
  const [professional, setProfessional] = useState<Professional | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);

  const [form, setForm] = useState<StoreFormData>({
    logo_url: null,
    banner_url: null,
    about: "",
    theme_color: "#1E3A5F",
    instagram: "",
    facebook: "",
    website: "",
    service_mode: "presencial",
  });

  const fetchProfessional = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/professionals");
      const json = await res.json();
      if (res.ok && json.professional) {
        const p: Professional = json.professional;
        setProfessional(p);
        setForm({
          logo_url: p.logo_url ?? null,
          banner_url: p.banner_url ?? null,
          about: p.about ?? "",
          theme_color: p.theme_color ?? "#1E3A5F",
          instagram: p.instagram ?? "",
          facebook: p.facebook ?? "",
          website: p.website ?? "",
          service_mode: p.service_mode ?? "presencial",
        });
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfessional();
  }, [fetchProfessional]);

  async function autoSave(patch: Partial<StoreFormData>) {
    const updated = { ...form, ...patch };
    try {
      const res = await fetch("/api/professionals", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated),
      });
      if (res.ok) {
        setForm(updated);
      } else {
        const json = await res.json();
        toast.error(json.error ?? "Erro ao salvar alterações.");
      }
    } catch {
      toast.error("Erro ao salvar alterações.");
    }
  }

  async function handleLogoUpload(file: File) {
    if (!professional?.id) return;
    setUploadingLogo(true);
    try {
      const url = await uploadImage(file, "logos", professional.id);
      await autoSave({ logo_url: url });
      toast.success("Logo atualizada com sucesso!");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Erro ao fazer upload da logo.");
    } finally {
      setUploadingLogo(false);
    }
  }

  async function handleBannerUpload(file: File) {
    if (!professional?.id) return;
    setUploadingBanner(true);
    try {
      const url = await uploadImage(file, "banners", professional.id);
      await autoSave({ banner_url: url });
      toast.success("Capa atualizada com sucesso!");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Erro ao fazer upload da capa.");
    } finally {
      setUploadingBanner(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/professionals", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Erro ao salvar.");
      toast.success("Configurações salvas com sucesso!");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Erro ao salvar.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="p-6 md:p-8 max-w-4xl mx-auto space-y-6">
        <div className="h-8 w-48 rounded-xl bg-gray-200 animate-pulse" />
        <div className="h-4 w-64 rounded-xl bg-gray-100 animate-pulse" />
        <div className="h-56 rounded-2xl bg-gray-100 animate-pulse" />
        <div className="h-40 rounded-2xl bg-gray-100 animate-pulse" />
        <div className="h-40 rounded-2xl bg-gray-100 animate-pulse" />
      </div>
    );
  }

  const publicUrl = professional?.slug
    ? `${typeof window !== "undefined" ? window.location.origin : ""}/${professional.slug}`
    : null;

  return (
    <AdminGuard>
    <div className="p-6 md:p-8 max-w-4xl mx-auto">
      {/* Header */}
      <FadeIn>
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Store className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-heading text-2xl font-bold text-foreground">Minha Loja</h1>
              <p className="text-sm text-gray-500">Personalize sua página pública</p>
            </div>
          </div>
          {publicUrl && (
            <a
              href={publicUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-sm text-primary font-medium hover:underline"
            >
              Ver página pública
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </FadeIn>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Section 1: Visual Identity */}
        <FadeIn delay={0.05}>
          <div className="rounded-2xl border border-gray-100 bg-white shadow-sm p-6">
            <h2 className="font-heading text-base font-semibold text-foreground mb-5">
              Identidade Visual
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <p className="text-sm font-medium text-foreground mb-3">Logo da loja</p>
                <ImageUploadArea
                  imageUrl={form.logo_url}
                  onUpload={handleLogoUpload}
                  onRemove={() => autoSave({ logo_url: null })}
                  shape="circle"
                  label="Logo"
                  uploading={uploadingLogo}
                />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground mb-3">Capa / Banner</p>
                <ImageUploadArea
                  imageUrl={form.banner_url}
                  onUpload={handleBannerUpload}
                  onRemove={() => autoSave({ banner_url: null })}
                  shape="banner"
                  label="Banner"
                  uploading={uploadingBanner}
                />
              </div>
            </div>

            <div className="mt-6">
              <label className="text-sm font-medium text-foreground block mb-2">
                Cor tema
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={form.theme_color}
                  onChange={(e) => setForm({ ...form, theme_color: e.target.value })}
                  className="h-10 w-14 rounded-lg cursor-pointer border border-gray-200"
                />
                <input
                  type="text"
                  value={form.theme_color}
                  onChange={(e) => setForm({ ...form, theme_color: e.target.value })}
                  className="h-10 w-32 rounded-xl border border-gray-300 px-3 text-sm font-mono focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                  placeholder="#1E3A5F"
                />
                <span className="text-xs text-gray-500">Cor principal da sua loja</span>
              </div>
            </div>
          </div>
        </FadeIn>

        {/* Section 2: About */}
        <FadeIn delay={0.1}>
          <div className="rounded-2xl border border-gray-100 bg-white shadow-sm p-6">
            <h2 className="font-heading text-base font-semibold text-foreground mb-5">
              Sobre o Negócio
            </h2>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm font-medium text-foreground">Descrição</label>
                <span className="text-xs text-gray-400">{form.about.length}/1000</span>
              </div>
              <textarea
                value={form.about}
                onChange={(e) => setForm({ ...form, about: e.target.value.slice(0, 1000) })}
                rows={5}
                className="w-full rounded-xl border border-gray-300 px-3 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
                placeholder="Conte sobre seu negócio, especialidades, diferenciais..."
              />
              <p className="mt-1 text-xs text-gray-400">Aparece na sua página pública</p>
            </div>
          </div>
        </FadeIn>

        {/* Section 3: Service Mode */}
        <FadeIn delay={0.15}>
          <div className="rounded-2xl border border-gray-100 bg-white shadow-sm p-6">
            <h2 className="font-heading text-base font-semibold text-foreground mb-2">
              Modo de Atendimento
            </h2>
            <p className="text-sm text-gray-500 mb-4">
              Como você realiza seus atendimentos?
            </p>
            <div className="grid grid-cols-3 gap-3">
              {(Object.entries(SERVICE_MODES) as [string, string][]).map(
                ([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setForm({ ...form, service_mode: value })}
                    className={`flex flex-col items-center gap-2 rounded-xl border-2 p-4 text-center transition-all focus:outline-none focus:ring-2 focus:ring-secondary/30 ${
                      form.service_mode === value
                        ? "border-secondary bg-secondary/5"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    {(() => { const MI = SERVICE_MODE_ICONS[value]; return MI ? <MI className="h-6 w-6" /> : null; })()}
                    <span className={`text-sm font-medium ${
                      form.service_mode === value ? "text-secondary" : "text-gray-600"
                    }`}>
                      {label}
                    </span>
                  </button>
                )
              )}
            </div>
            <p className="mt-3 text-xs text-gray-400">
              {form.service_mode === "presencial" && "O cliente vai até o seu local de atendimento."}
              {form.service_mode === "domicilio" && "Você se desloca até o endereço do cliente."}
              {form.service_mode === "hibrido" && "O cliente pode escolher entre presencial ou a domicílio."}
            </p>
          </div>
        </FadeIn>

        {/* Section 4: Social Media */}
        <FadeIn delay={0.2}>
          <div className="rounded-2xl border border-gray-100 bg-white shadow-sm p-6">
            <h2 className="font-heading text-base font-semibold text-foreground mb-5">
              Redes Sociais
            </h2>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-foreground block mb-1.5">
                  Instagram
                </label>
                <div className="relative">
                  <Instagram className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    value={form.instagram}
                    onChange={(e) => setForm({ ...form, instagram: e.target.value })}
                    className="h-10 w-full rounded-xl border border-gray-300 pl-9 pr-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                    placeholder="@usuario ou URL"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-foreground block mb-1.5">
                  Facebook
                </label>
                <div className="relative">
                  <Facebook className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    value={form.facebook}
                    onChange={(e) => setForm({ ...form, facebook: e.target.value })}
                    className="h-10 w-full rounded-xl border border-gray-300 pl-9 pr-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                    placeholder="@pagina ou URL"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-foreground block mb-1.5">
                  Website
                </label>
                <div className="relative">
                  <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="url"
                    value={form.website}
                    onChange={(e) => setForm({ ...form, website: e.target.value })}
                    className="h-10 w-full rounded-xl border border-gray-300 pl-9 pr-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                    placeholder="https://seunegocio.com.br"
                  />
                </div>
              </div>
            </div>
          </div>
        </FadeIn>

        {/* Section 5: Preview */}
        <FadeIn delay={0.25}>
          <div className="rounded-2xl border border-gray-100 bg-white shadow-sm p-6">
            <h2 className="font-heading text-base font-semibold text-foreground mb-5">
              Pré-visualização
            </h2>
            <StorePreview
              businessName={professional?.business_name ?? ""}
              logoUrl={form.logo_url}
              bannerUrl={form.banner_url}
              about={form.about}
              themeColor={form.theme_color}
            />
          </div>
        </FadeIn>

        {/* Save Button */}
        <FadeIn delay={0.3}>
          <div className="flex justify-end gap-3">
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary/90 disabled:opacity-50 transition-colors shadow-sm"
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
                "Salvar alterações"
              )}
            </button>
          </div>
        </FadeIn>
      </form>
    </div>
    </AdminGuard>
  );
}
