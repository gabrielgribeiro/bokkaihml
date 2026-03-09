import {
  Body,
  Container,
  Head,
  Hr,
  Html,
  Preview,
  Section,
  Text,
} from "@react-email/components";
import * as React from "react";

interface AppointmentConfirmedProps {
  clientName: string;
  serviceName: string;
  date: string;
  time: string;
  durationMinutes: number;
  priceCents: number;
  showPrice?: boolean;
  professionalName: string;
  businessName: string;
  calendarDataUri: string;
}

export default function AppointmentConfirmed({
  clientName,
  serviceName,
  date,
  time,
  durationMinutes,
  priceCents,
  showPrice = true,
  professionalName,
  businessName,
}: AppointmentConfirmedProps) {
  const price = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(priceCents / 100);

  return (
    <Html lang="pt-BR">
      <Head />
      <Preview>Seu agendamento foi confirmado! ✅</Preview>
      <Body style={bodyStyle}>
        <Container style={containerStyle}>
          <Section style={headerStyle}>
            <Text style={logoStyle}>Bokkai</Text>
            <Text style={headerSubStyle}>Sistema de Agendamento</Text>
          </Section>

          <Section style={contentStyle}>
            <Text style={greetingStyle}>Olá, {clientName}! 👋</Text>
            <Text style={textStyle}>
              Seu agendamento foi confirmado com sucesso. Aqui estão os detalhes:
            </Text>

            <table
              width="100%"
              cellPadding="0"
              cellSpacing="0"
              style={detailsTableStyle}
            >
              <tbody>
                <tr>
                  <td style={labelCellStyle}>Serviço</td>
                  <td style={valueCellStyle}>{serviceName}</td>
                </tr>
                <tr>
                  <td style={labelCellStyle}>Data</td>
                  <td style={valueCellStyle}>{date}</td>
                </tr>
                <tr>
                  <td style={labelCellStyle}>Horário</td>
                  <td style={valueCellStyle}>{time}</td>
                </tr>
                <tr>
                  <td style={labelCellStyle}>Duração</td>
                  <td style={valueCellStyle}>{durationMinutes} minutos</td>
                </tr>
                <tr>
                  <td style={labelCellStyle}>Preço</td>
                  <td style={valueCellStyle}>{showPrice ? price : "A consultar"}</td>
                </tr>
                <tr>
                  <td style={labelCellStyle}>Profissional</td>
                  <td style={valueCellStyle}>{professionalName}</td>
                </tr>
              </tbody>
            </table>

            <Text style={calendarTipStyle}>
              📅 Use o arquivo <strong>agendamento.ics</strong> em anexo para
              adicionar ao seu calendário.
            </Text>

            <Text style={infoStyle}>
              Precisa cancelar? Entre em contato diretamente com {businessName}.
            </Text>
          </Section>

          <Section style={footerStyle}>
            <Text style={footerTextStyle}>
              Powered by Bokkai | bokkai.com.br
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

const bodyStyle: React.CSSProperties = {
  backgroundColor: "#F8FAFE",
  fontFamily:
    '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  margin: 0,
  padding: "20px 0",
};

const containerStyle: React.CSSProperties = {
  backgroundColor: "#ffffff",
  margin: "0 auto",
  maxWidth: "560px",
};

const headerStyle: React.CSSProperties = {
  backgroundColor: "#1E3A5F",
  padding: "24px 32px",
  textAlign: "center" as const,
};

const logoStyle: React.CSSProperties = {
  color: "#ffffff",
  fontSize: "28px",
  fontWeight: "700",
  margin: "0",
};

const headerSubStyle: React.CSSProperties = {
  color: "#00C9A7",
  fontSize: "13px",
  margin: "4px 0 0",
};

const contentStyle: React.CSSProperties = {
  padding: "28px 32px",
};

const greetingStyle: React.CSSProperties = {
  color: "#1A1A2E",
  fontSize: "20px",
  fontWeight: "600",
  margin: "0 0 8px",
};

const textStyle: React.CSSProperties = {
  color: "#4B5563",
  fontSize: "15px",
  lineHeight: "1.6",
  margin: "0 0 20px",
};

const detailsTableStyle: React.CSSProperties = {
  borderLeft: "4px solid #00C9A7",
  backgroundColor: "#F9FAFB",
  padding: "16px",
  marginBottom: "20px",
};

const labelCellStyle: React.CSSProperties = {
  color: "#6B7280",
  fontSize: "13px",
  fontWeight: "500",
  padding: "6px 16px 6px 0",
  verticalAlign: "top",
  whiteSpace: "nowrap",
};

const valueCellStyle: React.CSSProperties = {
  color: "#1A1A2E",
  fontSize: "13px",
  fontWeight: "600",
  padding: "6px 0",
  verticalAlign: "top",
};

const calendarTipStyle: React.CSSProperties = {
  color: "#1E3A5F",
  fontSize: "13px",
  backgroundColor: "#EFF6FF",
  padding: "12px 16px",
  margin: "0 0 20px",
};

const infoStyle: React.CSSProperties = {
  color: "#6B7280",
  fontSize: "13px",
  margin: "0",
};

const footerStyle: React.CSSProperties = {
  backgroundColor: "#F3F4F6",
  padding: "16px 32px",
  textAlign: "center" as const,
};

const footerTextStyle: React.CSSProperties = {
  color: "#9CA3AF",
  fontSize: "12px",
  margin: "0",
};
