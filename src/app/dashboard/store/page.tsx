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

const UPLOAD_MAX_BYTES = { logo: 3 * 1024 * 1024 } as const;
const UPLOAD_ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

// ── Image Crop Modal ──────────────────────────────────────────────────────────

function ImageCropperModal({
  file, aspectRatio, outputWidth, outputHeight, onConfirm, onCancel,
}: {
  file: File; aspectRatio: number;
  outputWidth: number; outputHeight: number;
  onConfirm: (blob: Blob) => void; onCancel: () => void;
}) {
  const CW = aspectRatio >= 1.5 ? 400 : 260;
  const CH = Math.round(CW / aspectRatio);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const minScaleRef = useRef(1);
  const dragRef = useRef<{ sx: number; sy: number; ox: number; oy: number } | null>(null);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const url = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      imgRef.current = img;
      minScaleRef.current = Math.max(CW / img.naturalWidth, CH / img.naturalHeight);
      setImgLoaded(true);
    };
    img.src = url;
    return () => URL.revokeObjectURL(url);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [file]);

  useEffect(() => {
    if (!imgLoaded) return;
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const s = minScaleRef.current * zoom;
    const iLeft = CW / 2 - img.naturalWidth * s / 2 + offset.x;
    const iTop  = CH / 2 - img.naturalHeight * s / 2 + offset.y;
    ctx.clearRect(0, 0, CW, CH);
    ctx.drawImage(img, iLeft, iTop, img.naturalWidth * s, img.naturalHeight * s);
    const r = Math.min(CW, CH) / 2 - 2;
    ctx.fillStyle = "rgba(0,0,0,0.5)";
    ctx.beginPath(); ctx.rect(0, 0, CW, CH);
    ctx.arc(CW / 2, CH / 2, r, 0, Math.PI * 2, true);
    ctx.fill("evenodd");
    ctx.strokeStyle = "rgba(255,255,255,0.8)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(CW / 2, CH / 2, r, 0, Math.PI * 2); ctx.stroke();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imgLoaded, zoom, offset]);

  function clampOff(ox: number, oy: number, z: number) {
    const img = imgRef.current;
    if (!img) return { x: 0, y: 0 };
    const s = minScaleRef.current * z;
    const maxX = Math.max(0, (img.naturalWidth * s - CW) / 2);
    const maxY = Math.max(0, (img.naturalHeight * s - CH) / 2);
    return { x: Math.max(-maxX, Math.min(maxX, ox)), y: Math.max(-maxY, Math.min(maxY, oy)) };
  }
  function onPointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { sx: e.clientX, sy: e.clientY, ox: offset.x, oy: offset.y };
  }
  function onPointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!dragRef.current) return;
    const { sx, sy, ox, oy } = dragRef.current;
    setOffset(clampOff(ox + e.clientX - sx, oy + e.clientY - sy, zoom));
  }
  function onPointerUp() { dragRef.current = null; }
  function handleZoom(e: React.ChangeEvent<HTMLInputElement>) {
    const z = parseFloat(e.target.value);
    setZoom(z);
    setOffset((prev) => clampOff(prev.x, prev.y, z));
  }
  function handleConfirm() {
    const img = imgRef.current;
    if (!img) return;
    const s = minScaleRef.current * zoom;
    const iLeft = CW / 2 - img.naturalWidth * s / 2 + offset.x;
    const iTop  = CH / 2 - img.naturalHeight * s / 2 + offset.y;
    const out = document.createElement("canvas");
    out.width = outputWidth; out.height = outputHeight;
    const ctx = out.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(img, -iLeft / s, -iTop / s, CW / s, CH / s, 0, 0, outputWidth, outputHeight);
    out.toBlob((blob) => { if (blob) onConfirm(blob); }, "image/jpeg", 0.92);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-xl rounded-2xl bg-white shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between border-b px-6 py-4">
          <div>
            <h3 className="font-heading text-base font-semibold text-foreground">
              Recortar logo
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">Arraste para reposicionar · deslize para zoom</p>
          </div>
          <button type="button" onClick={onCancel} className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 transition-colors">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex flex-col items-center gap-4 px-6 py-5">
          {!imgLoaded ? (
            <div className="flex h-48 w-full items-center justify-center">
              <svg className="h-8 w-8 animate-spin text-gray-300" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            </div>
          ) : (
            <>
              <div style={{ width: CW }} className="shadow-inner rounded-2xl overflow-hidden border border-gray-200">
                <div className="bg-gray-900" style={{ height: CH }}>
                  <canvas
                    ref={canvasRef} width={CW} height={CH}
                    className="cursor-grab active:cursor-grabbing touch-none block"
                    onPointerDown={onPointerDown} onPointerMove={onPointerMove}
                    onPointerUp={onPointerUp} onPointerCancel={onPointerUp}
                  />
                </div>
              </div>
              <div className="flex w-full items-center gap-3">
                <span className="select-none text-xs text-gray-400">−</span>
                <input type="range" min="1" max="3" step="0.01" value={zoom} onChange={handleZoom} className="flex-1 accent-secondary" />
                <span className="select-none text-xs text-gray-400">+</span>
              </div>
            </>
          )}
        </div>
        <div className="flex justify-end gap-3 border-t px-6 py-4">
          <button type="button" onClick={onCancel} className="rounded-xl border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">Cancelar</button>
          <button type="button" onClick={handleConfirm} disabled={!imgLoaded} className="rounded-xl bg-secondary px-5 py-2 text-sm font-semibold text-white hover:bg-secondary/90 disabled:opacity-50 transition-colors">Aplicar</button>
        </div>
      </div>
    </div>
  );
}

// ── Image Upload Area ─────────────────────────────────────────────────────────

function ImageUploadArea({
  imageUrl,
  onFileSelected,
  onRemove,
  shape,
  label,
  uploading,
  hint,
}: {
  imageUrl: string | null;
  onFileSelected: (file: File) => void;
  onRemove: () => void;
  shape: "circle";
  label: string;
  uploading: boolean;
  hint?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    onFileSelected(file);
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
}

// ── Store Preview Card ────────────────────────────────────────────────────────

function StorePreview({
  businessName,
  logoUrl,
  about,
  themeColor,
}: {
  businessName: string;
  logoUrl: string | null;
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
      {/* Profile area */}
      <div className="relative px-4 pt-6 pb-4" style={{ background: themeColor }}>
        <div className="mb-3 flex items-end gap-3">
          <div
            className="h-20 w-20 rounded-full border-4 border-white shadow-lg overflow-hidden flex-shrink-0"
            style={{ background: themeColor }}
          >
            {logoUrl ? (
              <Image
                src={logoUrl}
                alt="Logo"
                width={80}
                height={80}
                className="object-cover w-full h-full"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-white font-bold text-xl">
                {initials}
              </div>
            )}
          </div>
        </div>
        <p className="font-heading font-bold text-white text-base leading-tight">
          {businessName || "Nome da Loja"}
        </p>
        {about && (
          <p className="mt-1 text-xs text-white/70 line-clamp-2">{about}</p>
        )}
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────

interface StoreFormData {
  logo_url: string | null;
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
  const [cropState, setCropState] = useState<{ file: File; type: "logo" } | null>(null);

  const [form, setForm] = useState<StoreFormData>({
    logo_url: null,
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

  function validateAndCrop(file: File, type: "logo") {
    if (!UPLOAD_ALLOWED_TYPES.includes(file.type)) {
      toast.error("Formato inválido. Use JPG, PNG ou WebP.");
      return;
    }
    const maxMB = UPLOAD_MAX_BYTES["logo"] / (1024 * 1024);
    if (file.size > UPLOAD_MAX_BYTES[type]) {
      toast.error(`A imagem deve ter no máximo ${maxMB} MB.`);
      return;
    }
    setCropState({ file, type });
  }

  async function handleCropConfirm(blob: Blob) {
    if (!cropState || !professional?.id) return;
    const { type } = cropState;
    setCropState(null);
    const file = new File([blob], `${type}.jpg`, { type: "image/jpeg" });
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
            <div>
              <p className="text-sm font-medium text-foreground mb-3">Logo da loja</p>
              <ImageUploadArea
                imageUrl={form.logo_url}
                onFileSelected={(f) => validateAndCrop(f, "logo")}
                onRemove={() => autoSave({ logo_url: null })}
                shape="circle"
                label="Logo"
                uploading={uploadingLogo}
                hint="JPG, PNG ou WebP · máx. 3 MB"
              />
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
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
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
                    <span className={`text-center text-sm font-medium break-words ${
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

    {cropState && (
      <ImageCropperModal
        file={cropState.file}
        aspectRatio={1}
        outputWidth={400}
        outputHeight={400}
        onConfirm={handleCropConfirm}
        onCancel={() => setCropState(null)}
      />
    )}
    </AdminGuard>
  );
}
