/**
 * Generates ICS (iCalendar) file content for appointments.
 */

/** Format a Date's components in America/Sao_Paulo timezone as YYYYMMDDTHHMMSS */
function formatICSDate(date: Date): string {
  const p = new Intl.DateTimeFormat("en", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(date);
  const v = (t: string) => p.find((x) => x.type === t)!.value;
  return `${v("year")}${v("month")}${v("day")}T${v("hour")}${v("minute")}${v("second")}`;
}

export function generateICS(appointment: {
  title: string;
  description: string;
  startDate: Date;
  endDate: Date;
  location?: string;
  uid: string;
}): string {
  const now = formatICSDate(new Date());
  const start = formatICSDate(appointment.startDate);
  const end = formatICSDate(appointment.endDate);

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Bokkai//Bokkai Scheduling//PT",
    "CALSCALE:GREGORIAN",
    "METHOD:REQUEST",
    "BEGIN:VTIMEZONE",
    "TZID:America/Sao_Paulo",
    "BEGIN:STANDARD",
    "DTSTART:19700101T000000",
    "TZOFFSETFROM:-0300",
    "TZOFFSETTO:-0300",
    "TZNAME:BRT",
    "END:STANDARD",
    "END:VTIMEZONE",
    "BEGIN:VEVENT",
    `UID:${appointment.uid}`,
    `DTSTAMP:${now}`,
    `DTSTART;TZID=America/Sao_Paulo:${start}`,
    `DTEND;TZID=America/Sao_Paulo:${end}`,
    `SUMMARY:${appointment.title}`,
    `DESCRIPTION:${appointment.description.replace(/\n/g, "\\n")}`,
    ...(appointment.location ? [`LOCATION:${appointment.location}`] : []),
    "STATUS:CONFIRMED",
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  return lines.join("\r\n");
}
