/**
 * WhatsApp link generation utilities.
 */

export function generateWhatsAppLink(phone: string, message: string): string {
  const cleanPhone = phone.replace(/\D/g, "");
  const fullPhone = cleanPhone.startsWith("55") ? cleanPhone : `55${cleanPhone}`;
  return `https://wa.me/${fullPhone}?text=${encodeURIComponent(message)}`;
}

export function generateAppointmentReminderLink(data: {
  clientPhone: string;
  clientName: string;
  serviceName: string;
  date: string;
  time: string;
  businessName: string;
}): string {
  const message = `Ol\u00e1 ${data.clientName}! \u{1F44B}\n\nLembrando do seu agendamento:\n\u{1F4CB} ${data.serviceName}\n\u{1F4C5} ${data.date}\n\u23F0 ${data.time}\n\nAt\u00e9 l\u00e1! \u{1F60A}\n\n\u2014 ${data.businessName} via Bokkai`;
  return generateWhatsAppLink(data.clientPhone, message);
}

export function generateBookingConfirmationLink(data: {
  professionalPhone: string;
  clientName: string;
  serviceName: string;
  date: string;
  time: string;
  businessName: string;
}): string {
  const message = `Ol\u00e1, ${data.businessName}! \u2705 Acabei de confirmar meu agendamento:\n\n\u{1F488} ${data.serviceName}\n\u{1F4C5} ${data.date}\n\u23F0 ${data.time}\n\nAt\u00e9 l\u00e1! \u{1F60A}\n\n\u2014 ${data.clientName}`;
  return generateWhatsAppLink(data.professionalPhone, message);
}
