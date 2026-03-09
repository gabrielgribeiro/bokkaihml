"use client";

import { useEffect, useMemo, useState } from "react";
import { formatPhone } from "@/lib/utils";
import {
  Users,
  XCircle,
  CheckCircle,
  BarChart3,
  TrendingDown,
  Search,
  ArrowUpDown,
  Download,
  Star,
} from "lucide-react";

interface ClientRow {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  gender: string | null;
  birth_date: string | null;
  visits: number;
  cancelled: number;
  last_visit_date: string | null;
  avg_rating: number | null;
  review_count: number;
}

interface AnalyticsData {
  total_clients: number;
  gender_distribution: {
    male: number;
    female: number;
    other: number;
    unknown: number;
  };
  age_groups: Record<string, number>;
  clients: ClientRow[];
  cancellation_rate: number;
  completion_rate: number;
  month_cancellation_rate: number;
  total_appointments: number;
  total_cancelled: number;
  total_completed: number;
}

type SortField = "name" | "visits" | "avg_rating";
type SortDir = "asc" | "desc";

const GENDER_LABELS: Record<string, string> = {
  male: "Masculino",
  female: "Feminino",
  other: "Outro",
  unknown: "Não informado",
};

const GENDER_COLORS: Record<string, string> = {
  male: "bg-blue-500",
  female: "bg-pink-500",
  other: "bg-purple-500",
  unknown: "bg-gray-300",
};

const GENDER_BG: Record<string, string> = {
  male: "bg-blue-50 text-blue-700",
  female: "bg-pink-50 text-pink-700",
  other: "bg-purple-50 text-purple-700",
  unknown: "bg-gray-50 text-gray-500",
};

function formatDateBR(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

function calcAge(birthDate: string): number {
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age;
}

export default function AnalyticsSection() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchName, setSearchName] = useState("");
  const [searchPhone, setSearchPhone] = useState("");

  // Sorting
  const [sortField, setSortField] = useState<SortField>("visits");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  useEffect(() => {
    fetch("/api/appointments/analytics")
      .then((r) => r.json())
      .then((d) => setData(d))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filteredClients = useMemo(() => {
    if (!data) return [];
    let list = data.clients;

    const nameQuery = searchName.trim().toLowerCase();
    if (nameQuery) {
      list = list.filter((c) => c.name.toLowerCase().includes(nameQuery));
    }

    const phoneQuery = searchPhone.trim().replace(/\D/g, "");
    if (phoneQuery) {
      list = list.filter((c) =>
        (c.phone ?? "").replace(/\D/g, "").includes(phoneQuery)
      );
    }

    const sorted = [...list].sort((a, b) => {
      let cmp = 0;
      if (sortField === "name") {
        cmp = a.name.localeCompare(b.name, "pt-BR");
      } else if (sortField === "visits") {
        cmp = a.visits - b.visits;
      } else if (sortField === "avg_rating") {
        cmp = (a.avg_rating ?? 0) - (b.avg_rating ?? 0);
      }
      return sortDir === "asc" ? cmp : -cmp;
    });

    return sorted;
  }, [data, searchName, searchPhone, sortField, sortDir]);

  function toggleSort(field: SortField) {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir(field === "name" ? "asc" : "desc");
    }
  }

  function exportToExcel() {
    if (!filteredClients.length) return;

    const BOM = "\uFEFF";
    const SEP = ";";
    const header = [
      "Nome",
      "E-mail",
      "Telefone",
      "Gênero",
      "Idade",
      "Visitas",
      "Última visita",
      "Rating (plataforma)",
    ].join(SEP);

    const rows = filteredClients.map((c) =>
      [
        c.name,
        c.email,
        formatPhone(c.phone) || "—",
        c.gender ? GENDER_LABELS[c.gender] ?? c.gender : "—",
        c.birth_date ? calcAge(c.birth_date).toString() : "—",
        c.visits.toString(),
        c.last_visit_date ? formatDateBR(c.last_visit_date) : "—",
        c.avg_rating != null ? c.avg_rating.toFixed(1) : "—",
      ].join(SEP)
    );

    const csv = BOM + [header, ...rows].join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "clientes.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  if (loading) {
    return (
      <div className="mt-8 space-y-5">
        <div className="h-6 w-48 rounded bg-gray-200 animate-pulse" />
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-28 rounded-2xl bg-gray-100 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (!data || data.total_appointments === 0) {
    return (
      <div className="mt-8 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="flex flex-col items-center py-8 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-gray-400 mb-3">
            <BarChart3 className="h-6 w-6" />
          </div>
          <p className="text-sm font-medium text-gray-500">Sem dados de análise</p>
          <p className="text-xs text-gray-400 mt-1">
            As análises aparecerão quando houver agendamentos registrados.
          </p>
        </div>
      </div>
    );
  }

  const totalGender =
    data.gender_distribution.male +
    data.gender_distribution.female +
    data.gender_distribution.other +
    data.gender_distribution.unknown;

  const genderEntries = Object.entries(data.gender_distribution).filter(
    ([, v]) => v > 0
  );

  const ageEntries = Object.entries(data.age_groups).filter(([, v]) => v > 0);
  const maxAge = Math.max(...ageEntries.map(([, v]) => v), 1);

  const sortIcon = (field: SortField) => {
    const active = sortField === field;
    return (
      <ArrowUpDown
        className={`h-3.5 w-3.5 inline ml-1 ${active ? "text-secondary" : "text-gray-300"}`}
      />
    );
  };

  return (
    <div className="mt-8 space-y-5">
      <h2 className="font-heading text-lg font-semibold text-foreground">
        Análise de Clientes
      </h2>

      {/* Quick stat cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Total de clientes</p>
              <p className="mt-2 text-3xl font-bold text-foreground">{data.total_clients}</p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Users className="h-5 w-5" />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Concluídos</p>
              <p className="mt-2 text-3xl font-bold text-foreground">{data.total_completed}</p>
              <p className="mt-0.5 text-xs text-gray-400">{data.completion_rate}% dos agendamentos</p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <CheckCircle className="h-5 w-5" />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Cancelados</p>
              <p className="mt-2 text-3xl font-bold text-foreground">{data.total_cancelled}</p>
              <p className="mt-0.5 text-xs text-gray-400">{data.cancellation_rate}% geral</p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <XCircle className="h-5 w-5" />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Cancelamento (mês)</p>
              <p className="mt-2 text-3xl font-bold text-foreground">{data.month_cancellation_rate}%</p>
              <p className="mt-0.5 text-xs text-gray-400">mês atual</p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <TrendingDown className="h-5 w-5" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Gender distribution */}
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <h3 className="text-sm font-semibold text-foreground mb-4">Distribuição por gênero</h3>

          {/* Bar */}
          {totalGender > 0 && (
            <div className="flex h-4 w-full overflow-hidden rounded-full mb-4">
              {genderEntries.map(([key, value]) => (
                <div
                  key={key}
                  className={`${GENDER_COLORS[key]} transition-all`}
                  style={{ width: `${(value / totalGender) * 100}%` }}
                />
              ))}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            {genderEntries.map(([key, value]) => (
              <div
                key={key}
                className={`flex items-center justify-between rounded-xl px-3 py-2 ${GENDER_BG[key]}`}
              >
                <span className="text-sm font-medium">{GENDER_LABELS[key]}</span>
                <span className="text-sm font-bold">
                  {value}{" "}
                  <span className="text-xs font-normal opacity-70">
                    ({totalGender > 0 ? Math.round((value / totalGender) * 100) : 0}%)
                  </span>
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Age distribution */}
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <h3 className="text-sm font-semibold text-foreground mb-4">Faixa etária</h3>

          <div className="space-y-3">
            {ageEntries.map(([label, count]) => (
              <div key={label}>
                <div className="flex items-center justify-between text-sm mb-1">
                  <span className="text-gray-600">{label}</span>
                  <span className="font-semibold text-foreground">{count}</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-gray-100">
                  <div
                    className="h-2.5 rounded-full bg-secondary transition-all"
                    style={{ width: `${(count / maxAge) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Clients Table */}
      <div className="rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-gray-100 px-6 py-4">
          <h3 className="font-heading text-sm font-semibold text-foreground">
            Clientes ({filteredClients.length})
          </h3>
          <button
            onClick={exportToExcel}
            disabled={filteredClients.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-emerald-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Download className="h-3.5 w-3.5" />
            Exportar Excel
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 px-6 py-3 border-b border-gray-50 bg-gray-50/50">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por nome..."
              value={searchName}
              onChange={(e) => setSearchName(e.target.value)}
              className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-3 text-sm placeholder:text-gray-400 focus:border-secondary focus:outline-none focus:ring-1 focus:ring-secondary"
            />
          </div>
          <div className="relative sm:w-56">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por telefone..."
              value={searchPhone}
              onChange={(e) => setSearchPhone(e.target.value)}
              className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-3 text-sm placeholder:text-gray-400 focus:border-secondary focus:outline-none focus:ring-1 focus:ring-secondary"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                <th
                  className="px-6 py-3 cursor-pointer hover:text-foreground transition-colors select-none"
                  onClick={() => toggleSort("name")}
                >
                  Nome {sortIcon("name")}
                </th>
                <th className="px-6 py-3 hidden md:table-cell">E-mail</th>
                <th className="px-6 py-3 hidden lg:table-cell">Telefone</th>
                <th className="px-6 py-3 hidden lg:table-cell">Gênero</th>
                <th className="px-6 py-3 hidden lg:table-cell text-center">Idade</th>
                <th
                  className="px-6 py-3 cursor-pointer hover:text-foreground transition-colors select-none text-center"
                  onClick={() => toggleSort("visits")}
                >
                  Visitas {sortIcon("visits")}
                </th>
                <th className="px-6 py-3 hidden sm:table-cell text-center">
                  Última visita
                </th>
                <th
                  className="px-6 py-3 cursor-pointer hover:text-foreground transition-colors select-none text-center"
                  onClick={() => toggleSort("avg_rating")}
                >
                  Rating {sortIcon("avg_rating")}
                </th>

              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredClients.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-6 py-10 text-center text-sm text-gray-400"
                  >
                    Nenhum cliente encontrado.
                  </td>
                </tr>
              ) : (
                filteredClients.map((client) => (
                  <tr
                    key={client.id}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-6 py-3 font-medium text-foreground whitespace-nowrap">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold text-xs">
                          {client.name[0]?.toUpperCase() ?? "?"}
                        </div>
                        <span className="truncate max-w-[160px]">
                          {client.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-3 text-gray-500 hidden md:table-cell whitespace-nowrap">
                      {client.email}
                    </td>
                    <td className="px-6 py-3 text-gray-500 hidden lg:table-cell whitespace-nowrap">
                      {formatPhone(client.phone) || "—"}
                    </td>
                    <td className="px-6 py-3 text-gray-500 hidden lg:table-cell whitespace-nowrap">
                      {client.gender ? GENDER_LABELS[client.gender] ?? client.gender : "—"}
                    </td>
                    <td className="px-6 py-3 text-center text-gray-500 hidden lg:table-cell">
                      {client.birth_date ? calcAge(client.birth_date) : "—"}
                    </td>
                    <td className="px-6 py-3 text-center font-semibold text-foreground">
                      {client.visits}
                    </td>
                    <td className="px-6 py-3 text-center text-gray-500 hidden sm:table-cell whitespace-nowrap">
                      {client.last_visit_date
                        ? formatDateBR(client.last_visit_date)
                        : "—"}
                    </td>
                    <td className="px-6 py-3 text-center">
                      {client.avg_rating != null ? (
                        <span className="inline-flex items-center gap-1 text-amber-600 font-medium">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          {client.avg_rating.toFixed(1)}
                        </span>
                      ) : (
                        <span className="text-gray-300">—</span>
                      )}
                    </td>

                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
