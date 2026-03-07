import { Resend } from "resend";
import { render } from "@react-email/components";
import AppointmentConfirmed from "@/emails/appointment-confirmed";
import AppointmentNotification from "@/emails/appointment-notification";
import AppointmentCancelled from "@/emails/appointment-cancelled";
import AppointmentReminder from "@/emails/appointment-reminder";
import CancellationNotification from "@/emails/cancellation-notification";
import ReviewRequest from "@/emails/review-request";
import AppointmentRescheduled from "@/emails/appointment-rescheduled";
import TeamInvite from "@/emails/team-invite";
import { generateICS } from "@/lib/calendar";
import { APP_URL } from "@/lib/constants";
import { formatPhone } from "@/lib/utils";

const FROM_ADDRESS = "Bokkai <noreply@bokkai.com.br>";

function getResendClient(): Resend | null {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.log("[email] RESEND_API_KEY não configurada — e-mails desativados.");
    return null;
  }
  return new Resend(apiKey);
}

export async function sendAppointmentConfirmationToClient(data: {
  clientEmail: string;
  clientName: string;
  serviceName: string;
  date: string;
  time: string;
  durationMinutes: number;
  priceCents: number;
  professionalName: string;
  businessName: string;
  appointmentId: string;
  startDate: Date;
  endDate: Date;
  professionalSlug: string;
  location?: string;
}): Promise<void> {
  const resend = getResendClient();
  if (!resend) return;

  const icsContent = generateICS({
    title: `${data.serviceName} — ${data.businessName}`,
    description: `Agendamento com ${data.professionalName} (${data.businessName})`,
    startDate: data.startDate,
    endDate: data.endDate,
    location: data.location,
    uid: `${data.appointmentId}@bokkai.com.br`,
  });

  const html = await render(
    AppointmentConfirmed({
      clientName: data.clientName,
      serviceName: data.serviceName,
      date: data.date,
      time: data.time,
      durationMinutes: data.durationMinutes,
      priceCents: data.priceCents,
      professionalName: data.professionalName,
      businessName: data.businessName,
      calendarDataUri: "",
    })
  );

  await resend.emails.send({
    from: FROM_ADDRESS,
    to: data.clientEmail,
    subject: `Agendamento confirmado — ${data.serviceName}`,
    html,
    attachments: [
      {
        filename: "agendamento.ics",
        content: Buffer.from(icsContent).toString("base64"),
        contentType: "text/calendar",
      },
    ],
  });
}

export async function sendAppointmentNotificationToProfessional(data: {
  professionalEmail: string;
  clientName: string;
  clientEmail: string;
  clientPhone?: string | null;
  serviceName: string;
  date: string;
  time: string;
}): Promise<void> {
  const resend = getResendClient();
  if (!resend) return;

  const dashboardUrl = `${APP_URL}/dashboard/appointments`;

  const html = await render(
    AppointmentNotification({
      clientName: data.clientName,
      clientEmail: data.clientEmail,
      clientPhone: formatPhone(data.clientPhone) || data.clientPhone,
      serviceName: data.serviceName,
      date: data.date,
      time: data.time,
      dashboardUrl,
    })
  );

  await resend.emails.send({
    from: FROM_ADDRESS,
    to: data.professionalEmail,
    subject: `Novo agendamento: ${data.clientName} — ${data.serviceName}`,
    html,
  });
}

export async function sendAppointmentCancelledToClient(data: {
  clientEmail: string;
  clientName: string;
  serviceName: string;
  date: string;
  time: string;
  cancellationReason?: string | null;
  businessName: string;
  professionalSlug: string;
}): Promise<void> {
  const resend = getResendClient();
  if (!resend) return;

  const bookingUrl = `${APP_URL}/${data.professionalSlug}`;

  const html = await render(
    AppointmentCancelled({
      clientName: data.clientName,
      serviceName: data.serviceName,
      date: data.date,
      time: data.time,
      cancellationReason: data.cancellationReason,
      bookingUrl,
    })
  );

  await resend.emails.send({
    from: FROM_ADDRESS,
    to: data.clientEmail,
    subject: `Agendamento cancelado — ${data.serviceName}`,
    html,
  });
}

export async function sendAppointmentReminder(data: {
  clientEmail: string;
  clientName: string;
  serviceName: string;
  date: string;
  time: string;
  professionalName: string;
  businessName: string;
  professionalSlug: string;
  location?: string | null;
  professionalPhone?: string | null;
}): Promise<void> {
  const resend = getResendClient();
  if (!resend) return;

  const clientDashboardUrl = `${APP_URL}/client/dashboard`;

  const html = await render(
    AppointmentReminder({
      clientName: data.clientName,
      serviceName: data.serviceName,
      date: data.date,
      time: data.time,
      professionalName: data.professionalName,
      businessName: data.businessName,
      location: data.location,
      professionalPhone: formatPhone(data.professionalPhone) || data.professionalPhone,
      clientDashboardUrl,
    })
  );

  await resend.emails.send({
    from: FROM_ADDRESS,
    to: data.clientEmail,
    subject: `Lembrete: Seu agendamento é amanhã — ${data.serviceName}`,
    html,
  });
}

export async function sendCancellationNotificationToProfessional(data: {
  professionalEmail: string;
  professionalName: string;
  clientName: string;
  serviceName: string;
  date: string;
  time: string;
  cancellationReason?: string | null;
  businessName: string;
  professionalSlug: string;
}): Promise<void> {
  const resend = getResendClient();
  if (!resend) return;

  const bookingUrl = `${APP_URL}/${data.professionalSlug}`;

  const html = await render(
    CancellationNotification({
      recipientName: data.professionalName,
      cancelledByName: data.clientName,
      serviceName: data.serviceName,
      date: data.date,
      time: data.time,
      cancellationReason: data.cancellationReason,
      bookingUrl,
      businessName: data.businessName,
    })
  );

  await resend.emails.send({
    from: FROM_ADDRESS,
    to: data.professionalEmail,
    subject: `Agendamento cancelado: ${data.clientName} — ${data.serviceName}`,
    html,
  });
}

export async function sendReviewRequestToClient(data: {
  clientEmail: string;
  clientName: string;
  serviceName: string;
  date: string;
  time: string;
  professionalName: string;
  businessName: string;
  appointmentId: string;
}): Promise<void> {
  const resend = getResendClient();
  if (!resend) return;

  const reviewUrl = `${APP_URL}/client/dashboard?review=${data.appointmentId}`;

  const html = await render(
    ReviewRequest({
      clientName: data.clientName,
      serviceName: data.serviceName,
      date: data.date,
      time: data.time,
      professionalName: data.professionalName,
      businessName: data.businessName,
      reviewUrl,
    })
  );

  await resend.emails.send({
    from: FROM_ADDRESS,
    to: data.clientEmail,
    subject: `Como foi seu serviço de ${data.serviceName}? ⭐`,
    html,
  });
}

export async function sendAppointmentRescheduledToClient(data: {
  clientEmail: string;
  clientName: string;
  serviceName: string;
  oldDate: string;
  oldTime: string;
  newDate: string;
  newTime: string;
  businessName: string;
}): Promise<void> {
  const resend = getResendClient();
  if (!resend) return;

  const html = await render(
    AppointmentRescheduled({
      clientName: data.clientName,
      serviceName: data.serviceName,
      oldDate: data.oldDate,
      oldTime: data.oldTime,
      newDate: data.newDate,
      newTime: data.newTime,
      businessName: data.businessName,
    })
  );

  await resend.emails.send({
    from: FROM_ADDRESS,
    to: data.clientEmail,
    subject: `Agendamento reagendado — ${data.serviceName}`,
    html,
  });
}

export async function sendTeamInviteEmail(data: {
  email: string;
  teamName: string;
  inviterName: string;
  inviteToken: string;
}): Promise<void> {
  const resend = getResendClient();
  if (!resend) return;

  const inviteUrl = `${APP_URL}/invite/${data.inviteToken}`;

  const html = await render(
    TeamInvite({
      teamName: data.teamName,
      inviterName: data.inviterName,
      inviteUrl,
    })
  );

  await resend.emails.send({
    from: FROM_ADDRESS,
    to: data.email,
    subject: `Convite para a equipe ${data.teamName} — Bokkai`,
    html,
  });
}

export async function sendDeleteStoreVerification(data: {
  email: string;
  name: string;
  code: string;
}): Promise<void> {
  const resend = getResendClient();
  if (!resend) return;

  const html = await render(
    (await import("@/emails/email-verification")).default({
      name: data.name,
      code: data.code,
    })
  );

  await resend.emails.send({
    from: FROM_ADDRESS,
    to: data.email,
    subject: `Código de verificação para exclusão — ${data.code}`,
    html,
  });
}
