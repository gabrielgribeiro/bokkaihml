"use client";

import { useEffect, useRef, useState } from "react";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Convert internal YYYY-MM-DD → display DD/MM/YYYY */
function toDisplay(iso: string): string {
  if (!iso || iso.length !== 10) return "";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

/** Convert display DD/MM/YYYY → internal YYYY-MM-DD. Returns "" if invalid. */
function toISO(display: string): string {
  const digits = display.replace(/\D/g, "");
  if (digits.length !== 8) return "";
  const d = digits.slice(0, 2);
  const m = digits.slice(2, 4);
  const y = digits.slice(4, 8);
  const day = parseInt(d, 10);
  const month = parseInt(m, 10);
  const year = parseInt(y, 10);
  if (month < 1 || month > 12 || day < 1 || day > 31 || year < 1900) return "";
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  )
    return "";
  return `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
}

/** Apply dd/mm/aaaa mask while typing */
function applyMask(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

const MONTHS_PT = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

const DAYS_PT = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

// ─── Component ────────────────────────────────────────────────────────────────

interface DateInputBRProps {
  /** Current value as ISO string YYYY-MM-DD (or empty string) */
  value: string;
  /** Called with YYYY-MM-DD when a complete valid date is entered, or "" when cleared */
  onChange: (iso: string) => void;
  /** Min date as YYYY-MM-DD — dates before this are disabled */
  min?: string;
  /** Max date as YYYY-MM-DD — dates after this are disabled */
  max?: string;
  className?: string;
  placeholder?: string;
}

/**
 * Date picker with a dd/mm/aaaa text mask AND a modern calendar popover.
 * Stores/emits values in YYYY-MM-DD format.
 */
export function DateInputBR({
  value,
  onChange,
  min,
  max,
  className,
  placeholder = "dd/mm/aaaa",
}: DateInputBRProps) {
  const today = new Date();
  const todayISO = today.toLocaleDateString("en-CA");

  const [display, setDisplay] = useState(() => toDisplay(value));
  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(
    () => (value?.length === 10 ? parseInt(value.slice(0, 4)) : today.getFullYear())
  );
  const [viewMonth, setViewMonth] = useState(
    () => (value?.length === 10 ? parseInt(value.slice(5, 7)) - 1 : today.getMonth())
  );

  const containerRef = useRef<HTMLDivElement>(null);

  // Sync display when the external value changes programmatically
  useEffect(() => {
    setDisplay(toDisplay(value));
    if (value?.length === 10) {
      setViewYear(parseInt(value.slice(0, 4)));
      setViewMonth(parseInt(value.slice(5, 7)) - 1);
    }
  }, [value]);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    function onOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, [open]);

  // ── Text input handlers ──────────────────────────────────────────────────────

  function handleTextChange(e: React.ChangeEvent<HTMLInputElement>) {
    const masked = applyMask(e.target.value);
    setDisplay(masked);
    const digits = masked.replace(/\D/g, "");
    if (digits.length === 8) {
      const iso = toISO(masked);
      if (!iso || (min && iso < min) || (max && iso > max)) {
        onChange("");
        return;
      }
      onChange(iso);
      setViewYear(parseInt(iso.slice(0, 4)));
      setViewMonth(parseInt(iso.slice(5, 7)) - 1);
    } else {
      onChange("");
    }
  }

  function handleBlur() {
    const iso = toISO(display);
    if (iso && (!min || iso >= min) && (!max || iso <= max)) {
      setDisplay(toDisplay(iso));
    } else if (display.replace(/\D/g, "").length > 0) {
      setDisplay("");
      onChange("");
    }
  }

  // ── Calendar handlers ────────────────────────────────────────────────────────

  function prevMonth() {
    if (viewMonth === 0) { setViewMonth(11); setViewYear((y) => y - 1); }
    else setViewMonth((m) => m - 1);
  }

  function nextMonth() {
    if (viewMonth === 11) { setViewMonth(0); setViewYear((y) => y + 1); }
    else setViewMonth((m) => m + 1);
  }

  function pickDay(day: number) {
    const m = String(viewMonth + 1).padStart(2, "0");
    const d = String(day).padStart(2, "0");
    const iso = `${viewYear}-${m}-${d}`;
    if ((min && iso < min) || (max && iso > max)) return;
    onChange(iso);
    setDisplay(toDisplay(iso));
    setOpen(false);
  }

  function pickToday() {
    if ((min && todayISO < min) || (max && todayISO > max)) return;
    onChange(todayISO);
    setDisplay(toDisplay(todayISO));
    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth());
    setOpen(false);
  }

  // ── Build calendar grid ──────────────────────────────────────────────────────

  const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array(firstWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const todayCanBePicked = (!min || todayISO >= min) && (!max || todayISO <= max);

  // ── Render ───────────────────────────────────────────────────────────────────

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <input
          type="text"
          inputMode="numeric"
          value={display}
          onChange={handleTextChange}
          onBlur={handleBlur}
          placeholder={placeholder}
          className={cn(className, "pr-9")}
        />
        <button
          type="button"
          tabIndex={-1}
          onClick={() => setOpen((o) => !o)}
          aria-label="Abrir calendário"
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-secondary transition-colors focus:outline-none"
        >
          <Calendar className="h-4 w-4" />
        </button>
      </div>

      {open && (
        <div className="absolute left-0 z-50 mt-2 w-[280px] rounded-2xl border border-gray-100 bg-white p-4 shadow-2xl">
          {/* Month / Year navigation */}
          <div className="mb-3 flex items-center justify-between">
            <button
              type="button"
              onClick={prevMonth}
              className="rounded-xl p-1.5 text-gray-500 hover:bg-gray-100 transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="select-none text-sm font-semibold text-gray-800">
              {MONTHS_PT[viewMonth]} {viewYear}
            </span>
            <button
              type="button"
              onClick={nextMonth}
              className="rounded-xl p-1.5 text-gray-500 hover:bg-gray-100 transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Day-of-week headers */}
          <div className="mb-1 grid grid-cols-7">
            {DAYS_PT.map((d) => (
              <span
                key={d}
                className="select-none py-1 text-center text-[10px] font-semibold uppercase tracking-wide text-gray-400"
              >
                {d}
              </span>
            ))}
          </div>

          {/* Day grid */}
          <div className="grid grid-cols-7 gap-y-0.5">
            {cells.map((day, idx) => {
              if (!day) return <div key={idx} />;
              const m = String(viewMonth + 1).padStart(2, "0");
              const d = String(day).padStart(2, "0");
              const iso = `${viewYear}-${m}-${d}`;
              const isSelected = iso === value;
              const isToday = iso === todayISO;
              const isDisabled = !!(min && iso < min) || !!(max && iso > max);

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={isDisabled}
                  onClick={() => pickDay(day)}
                  className={cn(
                    "mx-auto flex h-8 w-8 select-none items-center justify-center rounded-full text-sm transition-all duration-150",
                    isSelected &&
                      "scale-105 bg-secondary font-semibold text-white shadow-md",
                    !isSelected &&
                      isToday &&
                      "border-2 border-secondary font-semibold text-secondary",
                    !isSelected &&
                      !isToday &&
                      !isDisabled &&
                      "text-gray-700 hover:bg-secondary/10 hover:text-secondary",
                    isDisabled && "cursor-not-allowed text-gray-300"
                  )}
                >
                  {day}
                </button>
              );
            })}
          </div>

          {/* Footer: jump to today */}
          {todayCanBePicked && (
            <div className="mt-3 border-t border-gray-100 pt-3">
              <button
                type="button"
                onClick={pickToday}
                className="w-full rounded-xl border border-gray-200 py-1.5 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-50"
              >
                Hoje
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
