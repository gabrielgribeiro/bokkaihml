import { TIMEZONE, SAME_DAY_BOOKING_MARGIN_MINUTES } from "@/lib/constants";

function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

function minutesToTime(minutes: number): string {
  const h = Math.floor(minutes / 60).toString().padStart(2, "0");
  const m = (minutes % 60).toString().padStart(2, "0");
  return `${h}:${m}`;
}

export interface AvailabilityInput {
  day_of_week: number;
  start_time: string;
  end_time: string;
  break_start?: string | null;
  break_end?: string | null;
  active: boolean;
}

export interface AppointmentInput {
  start_time: string;
  end_time: string;
}

export interface BlockedSlot {
  date: string;          // YYYY-MM-DD
  start_time?: string | null; // HH:MM — null/undefined means full-day
  end_time?: string | null;   // HH:MM — null/undefined means full-day
}

export interface SlotInput {
  date: string; // YYYY-MM-DD
  serviceDurationMinutes: number;
  availability: AvailabilityInput | null;
  slotIntervalMinutes: number;
  existingAppointments: AppointmentInput[];
  blockedDates: BlockedSlot[];
}

export interface Slot {
  time: string;
  available: boolean;
}

export function calculateSlots(input: SlotInput): Slot[] {
  const {
    date,
    serviceDurationMinutes,
    availability,
    slotIntervalMinutes,
    existingAppointments,
    blockedDates,
  } = input;

  // 1. Check if date is fully blocked
  const fullDayBlock = blockedDates.find(
    (b) => b.date === date && !b.start_time
  );
  if (fullDayBlock) return [];

  // 2. Check if availability exists and is active
  if (!availability || !availability.active) return [];

  const startMin = timeToMinutes(availability.start_time);
  const endMin = timeToMinutes(availability.end_time);
  const breakStartMin =
    availability.break_start ? timeToMinutes(availability.break_start) : null;
  const breakEndMin =
    availability.break_end ? timeToMinutes(availability.break_end) : null;

  const slots: Slot[] = [];
  let current = startMin;

  // 3. Generate slots while the service fits within working hours
  while (current + serviceDurationMinutes <= endMin) {
    const slotEnd = current + serviceDurationMinutes;

    // 4. Skip slots that overlap with break
    const inBreak =
      breakStartMin !== null &&
      breakEndMin !== null &&
      current < breakEndMin &&
      slotEnd > breakStartMin;

    if (!inBreak) {
      // 5. Skip slots that conflict with existing appointments
      const hasConflict = existingAppointments.some((appt) => {
        const apptStart = timeToMinutes(appt.start_time);
        const apptEnd = timeToMinutes(appt.end_time);
        return current < apptEnd && slotEnd > apptStart;
      });

      // 6. Skip slots that fall within a partial-day block
      const partialBlocks = blockedDates.filter(
        (b) => b.date === date && b.start_time && b.end_time
      );
      const inPartialBlock = partialBlocks.some((b) => {
        const blockStart = timeToMinutes(b.start_time!);
        const blockEnd = timeToMinutes(b.end_time!);
        return current < blockEnd && slotEnd > blockStart;
      });

      if (!hasConflict && !inPartialBlock) {
        slots.push({ time: minutesToTime(current), available: true });
      }
    }

    current += slotIntervalMinutes;
  }

  // 6. If today, remove slots that have already passed (current time + 30min margin)
  const now = new Date();
  const todayInSP = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);

  if (date === todayInSP) {
    const spFormatter = new Intl.DateTimeFormat("pt-BR", {
      timeZone: TIMEZONE,
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    const spTime = spFormatter.format(now);
    const [hours, minutes] = spTime.split(":").map(Number);
    const cutoffMinutes = hours * 60 + minutes + SAME_DAY_BOOKING_MARGIN_MINUTES;
    return slots.filter((slot) => timeToMinutes(slot.time) >= cutoffMinutes);
  }

  return slots;
}
