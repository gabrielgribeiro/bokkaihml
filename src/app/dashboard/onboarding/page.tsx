"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect, useCallback, useRef } from "react";
import { SLOT_INTERVALS, SERVICE_MODES, SERVICE_MODE_ICONS, DEFAULT_CATEGORIES_BY_TYPE, BUSINESS_TYPES, BUSINESS_TYPE_ICONS } from "@/lib/constants";
import {
  Button,
  Input,
  Card,
  CardContent,
  FadeIn,
  StaggerContainer,
  StaggerItem,
} from "@/components/ui";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import {
  Store,
  Settings,
  Clock,
  Users,
  ClipboardList,
  Check,
  User,
  UsersRound,
  Trash2,
  Plus,
  MapPin,
} from "lucide-react";

interface ServiceDraft {
  name: string;
  duration_minutes: number;
  price_brl: string;
}

interface AvailabilityDay {
  day_of_week: number;
  active: boolean;
  start_time: string;
  end_time: string;
  break_start: string;
  break_end: string;
}

type TeamOption = "solo" | "with_team" | "only_others";
type Step = 1 | 2 | 3 | 4 | 5;

const INITIAL_SERVICE: ServiceDraft = {
  name: "",
  duration_minutes: 30,
  price_brl: "",
};

const CANCELLATION_SUGGESTIONS = [
  { label: "30 minutos", value: 30 },
  { label: "1 hora", value: 60 },
  { label: "2 horas", value: 120 },
  { label: "24 horas", value: 1440 },
];

const DAY_NAMES = [
  "Domingo",
  "Segunda",
  "Terça",
  "Quarta",
  "Quinta",
  "Sexta",
  "Sábado",
];

const DEFAULT_AVAILABILITY: AvailabilityDay[] = [
  { day_of_week: 0, active: false, start_time: "08:00", end_time: "18:00", break_start: "", break_end: "" },
  { day_of_week: 1, active: true, start_time: "08:00", end_time: "18:00", break_start: "12:00", break_end: "13:00" },
  { day_of_week: 2, active: true, start_time: "08:00", end_time: "18:00", break_start: "12:00", break_end: "13:00" },
  { day_of_week: 3, active: true, start_time: "08:00", end_time: "18:00", break_start: "12:00", break_end: "13:00" },
  { day_of_week: 4, active: true, start_time: "08:00", end_time: "18:00", break_start: "12:00", break_end: "13:00" },
  { day_of_week: 5, active: true, start_time: "08:00", end_time: "18:00", break_start: "12:00", break_end: "13:00" },
  { day_of_week: 6, active: true, start_time: "08:00", end_time: "13:00", break_start: "", break_end: "" },
];

function generateTimeOptions(): string[] {
  const options: string[] = [];
  for (let h = 6; h <= 22; h++) {
    options.push(`${String(h).padStart(2, "0")}:00`);
    if (h < 22) options.push(`${String(h).padStart(2, "0")}:30`);
  }
  return options;
}

const TIME_OPTIONS = generateTimeOptions();

const STEP_CONFIG = [
  { label: "Negócio", icon: Store },
  { label: "Agendamento", icon: Settings },
  { label: "Horários", icon: Clock },
  { label: "Equipe", icon: Users },
  { label: "Serviços", icon: ClipboardList },
];

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

interface CepResult {
  logradouro: string;
  bairro: string;
  localidade: string;
  uf: string;
}

async function fetchAddressByCep(rawCep: string): Promise<CepResult | null> {
  const cep = rawCep.replace(/\D/g, "");
  if (cep.length !== 8) return null;
  try {
    const res = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
    const data = await res.json();
    if (data.erro) return null;
    return {
      logradouro: data.logradouro ?? "",
      bairro: data.bairro ?? "",
      localidade: data.localidade ?? "",
      uf: data.uf ?? "",
    };
  } catch {
    return null;
  }
}

function formatCep(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 8);
  if (digits.length > 5) return `${digits.slice(0, 5)}-${digits.slice(5)}`;
  return digits;
}

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [businessType, setBusinessType] = useState<keyof typeof BUSINESS_TYPES | "">("");
  const [businessName, setBusinessName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [slugAvailable, setSlugAvailable] = useState<boolean | null>(null);
  const [slugChecking, setSlugChecking] = useState(false);
  const [description, setDescription] = useState("");
  const [street, setStreet] = useState("");
  const [addressNumber, setAddressNumber] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  const [city, setCity] = useState("");
  const [addressState, setAddressState] = useState("");
  const [cep, setCep] = useState("");
  const [cepLoading, setCepLoading] = useState(false);
  const [cepError, setCepError] = useState("");
  const [phone, setPhone] = useState("");

  const [slotInterval, setSlotInterval] = useState<15 | 30 | 45 | 60>(30);
  const [cancellationMinutes, setCancellationMinutes] = useState(60);
  const [serviceMode, setServiceMode] = useState<"presencial" | "domicilio" | "hibrido">("presencial");

  const [availabilityDays, setAvailabilityDays] = useState<AvailabilityDay[]>(
    DEFAULT_AVAILABILITY.map((d) => ({ ...d }))
  );
  const [availabilitySkipped, setAvailabilitySkipped] = useState(false);

  const [teamOption, setTeamOption] = useState<TeamOption | null>(null);
  const [teamName, setTeamName] = useState("");
  const [teamSlug, setTeamSlug] = useState("");
  const [teamSlugManuallyEdited, setTeamSlugManuallyEdited] = useState(false);
  const [teamSlugAvailable, setTeamSlugAvailable] = useState<boolean | null>(null);
  const [teamSlugChecking, setTeamSlugChecking] = useState(false);
  const [memberEmails, setMemberEmails] = useState<string[]>([]);
  const [memberEmailInput, setMemberEmailInput] = useState("");

  const [services, setServices] = useState<ServiceDraft[]>([{ ...INITIAL_SERVICE }]);

  const slugDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const teamSlugDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Pre-fill business_type from user metadata (set during email registration)
  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user?.user_metadata?.business_type) {
        setBusinessType(user.user_metadata.business_type as keyof typeof BUSINESS_TYPES);
      }
    });
  }, []);

  const checkSlug = useCallback(async (value: string) => {
    if (!value) { setSlugAvailable(null); return; }
    setSlugChecking(true);
    try {
      const res = await fetch(`/api/professionals/check-slug?slug=${encodeURIComponent(value)}`);
      const data = await res.json();
      setSlugAvailable(data.available);
    } catch {
      setSlugAvailable(null);
    } finally {
      setSlugChecking(false);
    }
  }, []);

  function handleBusinessNameChange(value: string) {
    setBusinessName(value);
    if (!slugManuallyEdited) {
      const newSlug = slugify(value);
      setSlug(newSlug);
      setSlugAvailable(null);
    }
  }

  function handleSlugChange(value: string) {
    const cleaned = slugify(value);
    setSlug(cleaned);
    setSlugManuallyEdited(true);
    setSlugAvailable(null);
    if (slugDebounceRef.current) clearTimeout(slugDebounceRef.current);
    slugDebounceRef.current = setTimeout(() => checkSlug(cleaned), 600);
  }

  function handleSlugBlur() {
    if (slug) checkSlug(slug);
  }

  async function handleCepChange(value: string) {
    const formatted = formatCep(value);
    setCep(formatted);
    const digits = formatted.replace(/\D/g, "");
    if (digits.length === 8) {
      setCepLoading(true);
      setCepError("");
      const result = await fetchAddressByCep(digits);
      if (result) {
        setStreet(result.logradouro);
        setNeighborhood(result.bairro);
        setCity(result.localidade);
        setAddressState(result.uf);
      } else {
        setCepError("CEP não encontrado.");
      }
      setCepLoading(false);
    }
  }

  const checkTeamSlug = useCallback(async (value: string) => {
    if (!value) { setTeamSlugAvailable(null); return; }
    setTeamSlugChecking(true);
    try {
      const res = await fetch(`/api/teams/check-slug?slug=${encodeURIComponent(value)}`);
      const data = await res.json();
      setTeamSlugAvailable(data.available);
    } catch {
      setTeamSlugAvailable(null);
    } finally {
      setTeamSlugChecking(false);
    }
  }, []);

  function handleTeamNameChange(value: string) {
    setTeamName(value);
    if (!teamSlugManuallyEdited) {
      const newSlug = slugify(value);
      setTeamSlug(newSlug);
      setTeamSlugAvailable(null);
    }
  }

  function handleTeamSlugChange(value: string) {
    const cleaned = slugify(value);
    setTeamSlug(cleaned);
    setTeamSlugManuallyEdited(true);
    setTeamSlugAvailable(null);
    if (teamSlugDebounceRef.current) clearTimeout(teamSlugDebounceRef.current);
    teamSlugDebounceRef.current = setTimeout(() => checkTeamSlug(cleaned), 600);
  }

  function handleTeamSlugBlur() {
    if (teamSlug) checkTeamSlug(teamSlug);
  }

  function addMemberEmail() {
    const email = memberEmailInput.trim().toLowerCase();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailPattern.test(email)) {
      toast.error("Informe um e-mail válido.");
      return;
    }
    if (memberEmails.includes(email)) {
      toast.error("Este e-mail já foi adicionado.");
      return;
    }
    setMemberEmails((prev) => [...prev, email]);
    setMemberEmailInput("");
  }

  function removeMemberEmail(email: string) {
    setMemberEmails((prev) => prev.filter((e) => e !== email));
  }

  function updateAvailabilityDay(
    dayOfWeek: number,
    field: keyof AvailabilityDay,
    value: string | boolean
  ) {
    setAvailabilityDays((prev) =>
      prev.map((d) =>
        d.day_of_week === dayOfWeek ? { ...d, [field]: value } : d
      )
    );
  }

  function updateService(index: number, field: keyof ServiceDraft, value: string | number) {
    setServices((prev) =>
      prev.map((s, i) => (i === index ? { ...s, [field]: value } : s))
    );
  }

  function addService() {
    setServices((prev) => [...prev, { ...INITIAL_SERVICE }]);
  }

  function removeService(index: number) {
    setServices((prev) => prev.filter((_, i) => i !== index));
  }

  function validateStep1(): string {
    if (!businessType) return "Selecione o tipo de negócio.";
    if (!businessName.trim()) return "Informe o nome do negócio.";
    if (!slug) return "Defina um slug para o seu negócio.";
    if (slugAvailable === null && slug) return "Aguarde a verificação do slug.";
    if (slugAvailable === false) return "Este slug já está em uso. Escolha outro.";
    return "";
  }

  function validateStep2(): string {
    if (cancellationMinutes < 0) return "A política de cancelamento deve ser um valor positivo.";
    return "";
  }

  function validateStep4(): string {
    if (teamOption === null) return "Selecione uma opção de equipe.";
    if (teamOption !== "solo") {
      if (!teamName.trim()) return "Informe o nome da equipe.";
      if (!teamSlug) return "Defina um slug para a equipe.";
      if (teamSlugAvailable === null && teamSlug) return "Aguarde a verificação do slug da equipe.";
      if (teamSlugAvailable === false) return "Este slug de equipe já está em uso. Escolha outro.";
    }
    return "";
  }

  function validateStep5(): string {
    for (const svc of services) {
      if (!svc.name.trim()) return "Informe o nome do serviço.";
      if (svc.duration_minutes <= 0) return "A duração do serviço deve ser maior que zero.";
      const price = parseFloat(svc.price_brl.replace(",", "."));
      if (isNaN(price) || price < 0) return "Informe um preço válido para o serviço.";
    }
    return "";
  }

  function goNext() {
    setError("");
    if (step === 1) {
      const err = validateStep1();
      if (err) { setError(err); return; }
      setStep(2);
    } else if (step === 2) {
      const err = validateStep2();
      if (err) { setError(err); return; }
      setStep(3);
    } else if (step === 3) {
      setStep(4);
    } else if (step === 4) {
      const err = validateStep4();
      if (err) { setError(err); return; }
      setStep(5);
    }
  }

  function goBack() {
    setError("");
    if (step === 2) setStep(1);
    else if (step === 3) setStep(2);
    else if (step === 4) setStep(3);
    else if (step === 5) setStep(4);
  }

  async function handleFinish(skipServices = false) {
    if (!skipServices) {
      const err = validateStep5();
      if (err) { setError(err); return; }
    }

    setLoading(true);
    setError("");

    try {
      const addressParts = [
        street && addressNumber ? `${street}, ${addressNumber}` : street,
        neighborhood,
        city && addressState ? `${city} - ${addressState}` : city,
      ].filter(Boolean);
      const fullAddress = addressParts.length > 0 ? addressParts.join(", ") : null;

      const profRes = await fetch("/api/professionals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          business_name: businessName,
          business_type: businessType,
          slug,
          description: description || null,
          address: fullAddress,
          phone: phone || null,
          slot_interval_minutes: slotInterval,
          cancellation_policy_minutes: cancellationMinutes,
          service_mode: serviceMode,
        }),
      });

      if (!profRes.ok) {
        const data = await profRes.json();
        setError(data.error || "Erro ao salvar os dados do negócio.");
        setLoading(false);
        return;
      }

      // Auto-create default service categories based on business type
      try {
        const defaultCats = DEFAULT_CATEGORIES_BY_TYPE[businessType] || DEFAULT_CATEGORIES_BY_TYPE.other;
        if (defaultCats && defaultCats.length > 0) {
          await fetch("/api/service-categories/batch", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ categories: defaultCats }),
          });
        }
      } catch {
        // Non-blocking — categories can be created later
      }

      if (!availabilitySkipped) {
        const availRes = await fetch("/api/availability", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            availability: availabilityDays.map((d) => ({
              day_of_week: d.day_of_week,
              active: d.active,
              start_time: d.start_time,
              end_time: d.end_time,
              break_start: d.break_start || null,
              break_end: d.break_end || null,
            })),
          }),
        });

        if (!availRes.ok) {
          toast.error("Não foi possível salvar os horários. Você pode configurá-los depois.");
        }
      }

      if (teamOption && teamOption !== "solo" && teamName && teamSlug) {
        const teamRes = await fetch("/api/teams", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: teamName, slug: teamSlug }),
        });

        if (!teamRes.ok) {
          const teamData = await teamRes.json();
          toast.error(teamData.error || "Não foi possível criar a equipe. Você pode configurá-la depois.");
        } else if (memberEmails.length > 0) {
          const failedInvites: string[] = [];
          for (const email of memberEmails) {
            try {
              const invRes = await fetch("/api/teams/invite", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, role: "member" }),
              });
              if (!invRes.ok) failedInvites.push(email);
            } catch {
              failedInvites.push(email);
            }
          }
          if (failedInvites.length > 0) {
            toast.error(
              `Não foi possível convidar: ${failedInvites.join(", ")}. Tente novamente nas configurações da equipe.`
            );
          }
        }
      }

      if (!skipServices && services.length > 0) {
        const createdServiceIds: string[] = [];
        for (const svc of services) {
          const priceNum = parseFloat(svc.price_brl.replace(",", "."));
          const priceCents = isNaN(priceNum) ? 0 : Math.round(priceNum * 100);

          const svcRes = await fetch("/api/services", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              name: svc.name.trim(),
              duration_minutes: svc.duration_minutes,
              price_cents: priceCents,
            }),
          });

          if (!svcRes.ok) {
            // Rollback: delete any services already created in this loop
            await Promise.allSettled(
              createdServiceIds.map((id) =>
                fetch(`/api/services/${id}`, { method: "DELETE" })
              )
            );
            const data = await svcRes.json();
            setError(data.error || "Erro ao criar serviço.");
            setLoading(false);
            return;
          }

          const svcData = await svcRes.json();
          if (svcData.service?.id) createdServiceIds.push(svcData.service.id);
        }
      }

      toast.success("Configuração concluída! Bem-vindo ao Bokkai 🎉");
      router.push("/dashboard");
    } catch {
      setError("Ocorreu um erro inesperado. Tente novamente.");
      setLoading(false);
    }
  }

  const showTeamForm = teamOption === "with_team" || teamOption === "only_others";

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-xl">
        <div className="mb-8 text-center">
          <h1 className="font-heading text-3xl font-bold text-primary">
            Configurar meu negócio
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Leva menos de 2 minutos para começar
          </p>
        </div>

        <div className="mb-6 hidden sm:flex items-center gap-1">
          {STEP_CONFIG.map((cfg, i) => {
            const s = (i + 1) as Step;
            const isActive = s === step;
            const isDone = s < step;
            const Icon = cfg.icon;
            return (
              <div key={s} className="flex flex-1 flex-col items-center gap-1">
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
                    isDone
                      ? "bg-primary text-white"
                      : isActive
                      ? "bg-secondary text-white"
                      : "bg-gray-200 text-gray-400"
                  }`}
                >
                  {isDone ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Icon className="h-4 w-4" />
                  )}
                </div>
                <span
                  className={`text-[10px] font-medium text-center ${
                    isActive ? "text-secondary" : isDone ? "text-primary" : "text-gray-400"
                  }`}
                >
                  {cfg.label}
                </span>
              </div>
            );
          })}
        </div>

        <div className="mb-4 flex sm:hidden items-center justify-between">
          <span className="text-sm font-medium text-gray-500">
            Etapa {step} de 5
          </span>
          <span className="text-sm font-semibold text-secondary">
            {STEP_CONFIG[step - 1].label}
          </span>
        </div>

        <div className="mb-6 h-2 w-full rounded-full bg-gray-200">
          <div
            className="h-2 rounded-full bg-secondary transition-all duration-300"
            style={{ width: `${((step - 1) / 4) * 100}%` }}
          />
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {step === 1 && (
          <FadeIn>
            <Card>
              <CardContent className="pt-6 space-y-4">
                <h2 className="font-heading text-lg font-semibold text-foreground">
                  Dados do Negócio
                </h2>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Tipo de negócio *
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(Object.entries(BUSINESS_TYPES) as [keyof typeof BUSINESS_TYPES, string][]).map(
                      ([value, label]) => {
                        const Icon = BUSINESS_TYPE_ICONS[value];
                        return (
                          <button
                            key={value}
                            type="button"
                            onClick={() => setBusinessType(value)}
                            className={`flex flex-col items-center gap-1 rounded-xl border-2 p-3 text-center transition-all focus:outline-none focus:ring-2 focus:ring-secondary/30 ${
                              businessType === value
                                ? "border-secondary bg-secondary/5"
                                : "border-gray-200 hover:border-gray-300"
                            }`}
                          >
                            {Icon && (
                              <Icon
                                className={`h-5 w-5 ${
                                  businessType === value ? "text-secondary" : "text-gray-400"
                                }`}
                              />
                            )}
                            <span
                              className={`text-xs font-medium leading-tight ${
                                businessType === value ? "text-secondary" : "text-gray-600"
                              }`}
                            >
                              {label}
                            </span>
                          </button>
                        );
                      }
                    )}
                  </div>
                </div>

                <Input
                  label="Nome do negócio *"
                  type="text"
                  value={businessName}
                  onChange={(e) => handleBusinessNameChange(e.target.value)}
                  placeholder="Ex: Barbearia do João"
                />

                <div>
                  <label className="text-sm font-medium text-foreground">
                    URL personalizada (slug) *
                  </label>
                  <div className="mt-1 flex rounded-xl border border-gray-300 overflow-hidden focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/30">
                    <span className="inline-flex items-center bg-gray-50 px-3 text-xs text-gray-500 border-r border-gray-300 whitespace-nowrap">
                      bokkai.com/
                    </span>
                    <input
                      type="text"
                      value={slug}
                      onChange={(e) => handleSlugChange(e.target.value)}
                      onBlur={handleSlugBlur}
                      placeholder="meu-negocio"
                      className="flex-1 px-3 py-2 text-sm outline-none bg-white"
                    />
                  </div>
                  {slugChecking && (
                    <p className="mt-1 text-xs text-gray-400">Verificando disponibilidade...</p>
                  )}
                  {!slugChecking && slugAvailable === true && slug && (
                    <p className="mt-1 text-xs text-green-600">✓ Slug disponível</p>
                  )}
                  {!slugChecking && slugAvailable === false && (
                    <p className="mt-1 text-xs text-red-600">✗ Este slug já está em uso</p>
                  )}
                </div>

                <div>
                  <label className="text-sm font-medium text-foreground">
                    Descrição{" "}
                    <span className="text-gray-400 font-normal">(opcional)</span>
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={2}
                    placeholder="Descreva seu negócio em poucas palavras..."
                    className="mt-1 block w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-foreground">
                    CEP{" "}
                    <span className="text-gray-400 font-normal">(opcional)</span>
                  </label>
                  <div className="mt-1 flex gap-2 items-center">
                    <input
                      type="text"
                      inputMode="numeric"
                      value={cep}
                      onChange={(e) => handleCepChange(e.target.value)}
                      placeholder="00000-000"
                      className="h-10 w-36 rounded-xl border border-gray-300 px-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                    />
                    {cepLoading && (
                      <span className="text-xs text-gray-400">Buscando...</span>
                    )}
                    {cepError && !cepLoading && (
                      <span className="text-xs text-red-500">{cepError}</span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2">
                    <label className="text-sm font-medium text-foreground">
                      Rua{" "}
                      <span className="text-gray-400 font-normal">(opcional)</span>
                    </label>
                    <input
                      type="text"
                      value={street}
                      onChange={(e) => setStreet(e.target.value)}
                      placeholder="Rua / Avenida"
                      className="mt-1 h-10 w-full rounded-xl border border-gray-300 px-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-foreground">
                      Número
                    </label>
                    <input
                      type="text"
                      value={addressNumber}
                      onChange={(e) => setAddressNumber(e.target.value)}
                      placeholder="Nº"
                      className="mt-1 h-10 w-full rounded-xl border border-gray-300 px-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="text-sm font-medium text-foreground">Bairro</label>
                    <input
                      type="text"
                      value={neighborhood}
                      onChange={(e) => setNeighborhood(e.target.value)}
                      placeholder="Bairro"
                      className="mt-1 h-10 w-full rounded-xl border border-gray-300 px-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-foreground">Cidade</label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Cidade"
                      className="mt-1 h-10 w-full rounded-xl border border-gray-300 px-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-foreground">Estado</label>
                    <input
                      type="text"
                      value={addressState}
                      onChange={(e) => setAddressState(e.target.value)}
                      placeholder="UF"
                      maxLength={2}
                      className="mt-1 h-10 w-full rounded-xl border border-gray-300 px-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 uppercase"
                    />
                  </div>
                </div>

                <Input
                  label="Telefone (opcional)"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(11) 99999-9999"
                />
              </CardContent>
            </Card>
          </FadeIn>
        )}

        {step === 2 && (
          <FadeIn>
            <Card>
              <CardContent className="pt-6 space-y-6">
                <h2 className="font-heading text-lg font-semibold text-foreground">
                  Configurações de Agendamento
                </h2>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Intervalo entre horários
                  </label>
                  <select
                    value={slotInterval}
                    onChange={(e) =>
                      setSlotInterval(Number(e.target.value) as 15 | 30 | 45 | 60)
                    }
                    className="block w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                  >
                    {SLOT_INTERVALS.map((v) => (
                      <option key={v} value={v}>
                        {v} minutos
                      </option>
                    ))}
                  </select>
                  <p className="mt-1 text-xs text-gray-400">
                    Tempo entre cada horário disponível para agendamento.
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Cancelamento mínimo (minutos de antecedência)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={cancellationMinutes}
                    onChange={(e) => setCancellationMinutes(Number(e.target.value))}
                    className="block w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                  <div className="mt-2 flex flex-wrap gap-2">
                    {CANCELLATION_SUGGESTIONS.map(({ label, value }) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setCancellationMinutes(value)}
                        className={`rounded-lg border px-3 py-1 text-xs font-medium transition-colors ${
                          cancellationMinutes === value
                            ? "border-secondary bg-secondary text-white"
                            : "border-gray-300 text-gray-600 hover:border-secondary hover:text-secondary"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  <p className="mt-1 text-xs text-gray-400">
                    Tempo mínimo de antecedência para cancelar um agendamento.
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Modo de atendimento
                  </label>
                  <p className="text-xs text-gray-400 mb-3">
                    Como você realiza seus atendimentos?
                  </p>
                  <div className="grid grid-cols-3 gap-3">
                    {(Object.entries(SERVICE_MODES) as [keyof typeof SERVICE_MODES, string][]).map(
                      ([value, label]) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() => setServiceMode(value as "presencial" | "domicilio" | "hibrido")}
                          className={`flex flex-col items-center gap-1.5 rounded-xl border-2 p-3 text-center transition-all focus:outline-none focus:ring-2 focus:ring-secondary/30 ${
                            serviceMode === value
                              ? "border-secondary bg-secondary/5"
                              : "border-gray-200 hover:border-gray-300"
                          }`}
                        >
                          <span className="text-xl">{(() => { const MI = SERVICE_MODE_ICONS[value]; return MI ? <MI className="h-5 w-5" /> : null; })()}</span>
                          <span className={`text-xs font-medium ${
                            serviceMode === value ? "text-secondary" : "text-gray-600"
                          }`}>
                            {label}
                          </span>
                        </button>
                      )
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </FadeIn>
        )}

        {step === 3 && (
          <FadeIn>
            <Card>
              <CardContent className="pt-6 space-y-4">
                <div>
                  <h2 className="font-heading text-lg font-semibold text-foreground">
                    Horários de Funcionamento
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Configure os dias e horários em que você atende.
                  </p>
                </div>

                <div className="space-y-3">
                  {availabilityDays.map((day) => (
                    <div
                      key={day.day_of_week}
                      className={`rounded-xl border p-4 transition-colors ${
                        day.active
                          ? "border-gray-200 bg-white"
                          : "border-gray-100 bg-gray-50"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <span
                          className={`text-sm font-semibold ${
                            day.active ? "text-foreground" : "text-gray-400"
                          }`}
                        >
                          {DAY_NAMES[day.day_of_week]}
                        </span>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={day.active}
                          onClick={() =>
                            updateAvailabilityDay(day.day_of_week, "active", !day.active)
                          }
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-secondary/40 ${
                            day.active ? "bg-secondary" : "bg-gray-300"
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                              day.active ? "translate-x-6" : "translate-x-1"
                            }`}
                          />
                        </button>
                      </div>

                      <div
                        className={`space-y-3 transition-opacity ${
                          day.active ? "opacity-100" : "opacity-40 pointer-events-none"
                        }`}
                      >
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-medium text-gray-500 mb-1">
                              Início
                            </label>
                            <select
                              value={day.start_time}
                              onChange={(e) =>
                                updateAvailabilityDay(day.day_of_week, "start_time", e.target.value)
                              }
                              disabled={!day.active}
                              className="block w-full rounded-lg border border-gray-300 bg-white px-2 py-1.5 text-sm focus:border-primary focus:outline-none disabled:opacity-50"
                            >
                              {TIME_OPTIONS.map((t) => (
                                <option key={t} value={t}>{t}</option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-gray-500 mb-1">
                              Fim
                            </label>
                            <select
                              value={day.end_time}
                              onChange={(e) =>
                                updateAvailabilityDay(day.day_of_week, "end_time", e.target.value)
                              }
                              disabled={!day.active}
                              className="block w-full rounded-lg border border-gray-300 bg-white px-2 py-1.5 text-sm focus:border-primary focus:outline-none disabled:opacity-50"
                            >
                              {TIME_OPTIONS.map((t) => (
                                <option key={t} value={t}>{t}</option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div>
                          <p className="text-xs text-gray-400 mb-2">
                            Intervalo/almoço{" "}
                            <span className="text-gray-300">(opcional)</span>
                          </p>
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="block text-xs font-medium text-gray-500 mb-1">
                                Início do intervalo
                              </label>
                              <select
                                value={day.break_start}
                                onChange={(e) => {
                                  updateAvailabilityDay(
                                    day.day_of_week,
                                    "break_start",
                                    e.target.value
                                  );
                                  // Clear break_end when break_start is cleared
                                  if (!e.target.value) {
                                    updateAvailabilityDay(day.day_of_week, "break_end", "");
                                  }
                                }}
                                disabled={!day.active}
                                className="block w-full rounded-lg border border-gray-300 bg-white px-2 py-1.5 text-sm focus:border-primary focus:outline-none disabled:opacity-50"
                              >
                                <option value="">— Sem intervalo —</option>
                                {TIME_OPTIONS.map((t) => (
                                  <option key={t} value={t}>{t}</option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-gray-500 mb-1">
                                Fim do intervalo
                              </label>
                              <select
                                value={day.break_end}
                                onChange={(e) =>
                                  updateAvailabilityDay(
                                    day.day_of_week,
                                    "break_end",
                                    e.target.value
                                  )
                                }
                                disabled={!day.active || !day.break_start}
                                className="block w-full rounded-lg border border-gray-300 bg-white px-2 py-1.5 text-sm focus:border-primary focus:outline-none disabled:opacity-50"
                              >
                                <option value="">— Sem intervalo —</option>
                                {TIME_OPTIONS.map((t) => (
                                  <option key={t} value={t}>{t}</option>
                                ))}
                              </select>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </FadeIn>
        )}

        {step === 4 && (
          <FadeIn>
            <Card>
              <CardContent className="pt-6 space-y-4">
                <div>
                  <h2 className="font-heading text-lg font-semibold text-foreground">
                    Equipe de Atendimento
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Quem vai realizar os atendimentos?
                  </p>
                </div>

                <StaggerContainer className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <StaggerItem>
                    <button
                      type="button"
                      onClick={() => setTeamOption("solo")}
                      className={`w-full rounded-xl border-2 p-4 text-left transition-all focus:outline-none focus:ring-2 focus:ring-secondary/30 ${
                        teamOption === "solo"
                          ? "border-secondary bg-secondary/5"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <User
                        className={`h-6 w-6 mb-2 ${
                          teamOption === "solo" ? "text-secondary" : "text-gray-400"
                        }`}
                      />
                      <p className="text-sm font-semibold text-foreground">Apenas eu</p>
                      <p className="text-xs text-gray-400 mt-1">
                        Sou o único profissional
                      </p>
                    </button>
                  </StaggerItem>

                  <StaggerItem>
                    <button
                      type="button"
                      onClick={() => setTeamOption("with_team")}
                      className={`w-full rounded-xl border-2 p-4 text-left transition-all focus:outline-none focus:ring-2 focus:ring-secondary/30 ${
                        teamOption === "with_team"
                          ? "border-secondary bg-secondary/5"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <Users
                        className={`h-6 w-6 mb-2 ${
                          teamOption === "with_team" ? "text-secondary" : "text-gray-400"
                        }`}
                      />
                      <p className="text-sm font-semibold text-foreground">
                        Eu e mais pessoas
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        Tenho uma equipe
                      </p>
                    </button>
                  </StaggerItem>

                  <StaggerItem>
                    <button
                      type="button"
                      onClick={() => setTeamOption("only_others")}
                      className={`w-full rounded-xl border-2 p-4 text-left transition-all focus:outline-none focus:ring-2 focus:ring-secondary/30 ${
                        teamOption === "only_others"
                          ? "border-secondary bg-secondary/5"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <UsersRound
                        className={`h-6 w-6 mb-2 ${
                          teamOption === "only_others" ? "text-secondary" : "text-gray-400"
                        }`}
                      />
                      <p className="text-sm font-semibold text-foreground">
                        Apenas outros
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        Outros profissionais
                      </p>
                    </button>
                  </StaggerItem>
                </StaggerContainer>

                {showTeamForm && (
                  <FadeIn>
                    <div className="space-y-4 pt-2 border-t border-gray-100 mt-2">
                      <Input
                        label="Nome da equipe *"
                        type="text"
                        value={teamName}
                        onChange={(e) => handleTeamNameChange(e.target.value)}
                        placeholder="Ex: Equipe Barbearia do João"
                      />

                      <div>
                        <label className="text-sm font-medium text-foreground">
                          Slug da equipe *
                        </label>
                        <div className="mt-1 flex rounded-xl border border-gray-300 overflow-hidden focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/30">
                          <span className="inline-flex items-center bg-gray-50 px-3 text-xs text-gray-500 border-r border-gray-300 whitespace-nowrap">
                            bokkai.com/
                          </span>
                          <input
                            type="text"
                            value={teamSlug}
                            onChange={(e) => handleTeamSlugChange(e.target.value)}
                            onBlur={handleTeamSlugBlur}
                            placeholder="minha-equipe"
                            className="flex-1 px-3 py-2 text-sm outline-none bg-white"
                          />
                        </div>
                        {teamSlugChecking && (
                          <p className="mt-1 text-xs text-gray-400">Verificando disponibilidade...</p>
                        )}
                        {!teamSlugChecking && teamSlugAvailable === true && teamSlug && (
                          <p className="mt-1 text-xs text-green-600">✓ Slug disponível</p>
                        )}
                        {!teamSlugChecking && teamSlugAvailable === false && (
                          <p className="mt-1 text-xs text-red-600">✗ Este slug já está em uso</p>
                        )}
                      </div>

                      <div>
                        <p className="text-sm font-medium text-foreground mb-2">
                          Adicionar membros{" "}
                          <span className="text-gray-400 font-normal">(opcional)</span>
                        </p>
                        <div className="flex gap-2">
                          <input
                            type="email"
                            value={memberEmailInput}
                            onChange={(e) => setMemberEmailInput(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                addMemberEmail();
                              }
                            }}
                            placeholder="email@exemplo.com"
                            className="flex-1 h-10 rounded-xl border border-gray-300 px-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                          />
                          <Button
                            type="button"
                            variant="outline"
                            size="md"
                            onClick={addMemberEmail}
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>

                        {memberEmails.length > 0 && (
                          <div className="mt-3 space-y-2">
                            {memberEmails.map((email) => (
                              <div
                                key={email}
                                className="flex items-center justify-between rounded-lg border border-gray-100 bg-gray-50 px-3 py-2"
                              >
                                <span className="text-sm text-foreground">{email}</span>
                                <button
                                  type="button"
                                  onClick={() => removeMemberEmail(email)}
                                  className="text-gray-400 hover:text-red-500 transition-colors"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}

                        <p className="mt-2 text-xs text-gray-400">
                          Os membros receberão um convite por e-mail para aceitar.
                        </p>
                      </div>
                    </div>
                  </FadeIn>
                )}
              </CardContent>
            </Card>
          </FadeIn>
        )}

        {step === 5 && (
          <FadeIn>
            <Card>
              <CardContent className="pt-6 space-y-4">
                <div>
                  <h2 className="font-heading text-lg font-semibold text-foreground">
                    Primeiro Serviço
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Adicione pelo menos um serviço que você oferece.
                  </p>
                </div>

                {services.map((svc, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-gray-200 p-4 space-y-3"
                  >
                    {services.length > 1 && (
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-medium text-gray-500">
                          Serviço {i + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeService(i)}
                          className="text-xs text-red-500 hover:underline"
                        >
                          Remover
                        </button>
                      </div>
                    )}

                    <Input
                      label="Nome do serviço *"
                      type="text"
                      value={svc.name}
                      onChange={(e) => updateService(i, "name", e.target.value)}
                      placeholder="Ex: Corte masculino"
                    />

                    <div className="grid grid-cols-2 gap-3">
                      <Input
                        label="Duração (min) *"
                        type="number"
                        min={1}
                        value={svc.duration_minutes}
                        onChange={(e) =>
                          updateService(i, "duration_minutes", Number(e.target.value))
                        }
                      />
                      <div>
                        <label className="text-sm font-medium text-foreground">
                          Preço (R$)
                        </label>
                        <div className="mt-1 flex rounded-xl border border-gray-300 overflow-hidden focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/30">
                          <span className="inline-flex items-center bg-gray-50 px-3 text-xs text-gray-500 border-r border-gray-300">
                            R$
                          </span>
                          <input
                            type="text"
                            inputMode="decimal"
                            value={svc.price_brl}
                            onChange={(e) => updateService(i, "price_brl", e.target.value)}
                            placeholder="0,00"
                            className="flex-1 px-3 py-2 text-sm outline-none bg-white"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={addService}
                  className="w-full rounded-xl border border-dashed border-secondary px-4 py-2 text-sm font-medium text-secondary hover:bg-secondary/5 transition-colors"
                >
                  + Adicionar outro serviço
                </button>
              </CardContent>
            </Card>
          </FadeIn>
        )}

        <div className="mt-6 flex flex-col gap-3">
          <div className="flex gap-3">
            {step > 1 && (
              <Button
                type="button"
                variant="outline"
                onClick={goBack}
                disabled={loading}
                className="flex-1"
              >
                Voltar
              </Button>
            )}

            {step < 5 ? (
              <Button
                type="button"
                onClick={goNext}
                disabled={loading}
                className="flex-1"
              >
                Próximo
              </Button>
            ) : (
              <Button
                type="button"
                onClick={() => handleFinish(false)}
                disabled={loading}
                isLoading={loading}
                loadingText="Salvando..."
                variant="accent"
                className="flex-1"
              >
                Concluir configuração
              </Button>
            )}
          </div>

          {step === 3 && (
            <button
              type="button"
              onClick={() => {
                setAvailabilitySkipped(true);
                setStep(4);
              }}
              className="text-sm text-gray-400 hover:text-gray-600 transition-colors text-center"
            >
              Pular, configurar depois
            </button>
          )}

          {step === 4 && (
            <button
              type="button"
              onClick={() => setStep(5)}
              className="text-sm text-gray-400 hover:text-gray-600 transition-colors text-center"
            >
              Pular, configurar depois
            </button>
          )}

          {step === 5 && (
            <Button
              type="button"
              variant="ghost"
              onClick={() => handleFinish(true)}
              disabled={loading}
              className="w-full text-gray-500"
            >
              Pular, configurar depois
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
