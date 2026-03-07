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
  const message = `Olá ${data.clientName}! 👋\n\nLembrando do seu agendamento:\n📋 ${data.serviceName}\n📅 ${data.date}\n⏰ ${data.time}\n\nAté lá! 😊\n\n— ${data.businessName} via Bokkai`;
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
  const message = `Olá, ${data.businessName}! ✅ Acabei de confirmar meu agendamento:\n\n💈 ${data.serviceName}\n📅 ${data.date}\n⏰ ${data.time}\n\nAté lá! 😊\n\n— ${data.clientName}`;
  return generateWhatsAppLink(data.professionalPhone, message);
}
