/**
 * Generates ICS (iCalendar) file content for appointments.
 */

function formatICSDate(date: Date): string {
  return date
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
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
    "BEGIN:VEVENT",
    `UID:${appointment.uid}`,
    `DTSTAMP:${now}`,
    `DTSTART;TZID=America/Sao_Paulo:${start.slice(0, 15)}`,
    `DTEND;TZID=America/Sao_Paulo:${end.slice(0, 15)}`,
    `SUMMARY:${appointment.title}`,
    `DESCRIPTION:${appointment.description.replace(/\n/g, "\\n")}`,
    ...(appointment.location ? [`LOCATION:${appointment.location}`] : []),
    "STATUS:CONFIRMED",
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  return lines.join("\r\n");
}
