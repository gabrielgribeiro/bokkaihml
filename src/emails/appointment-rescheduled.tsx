import {
  Body,
  Container,
  Head,
  Html,
  Preview,
  Section,
  Text,
} from "@react-email/components";
import * as React from "react";

interface AppointmentRescheduledProps {
  clientName: string;
  serviceName: string;
  oldDate: string;
  oldTime: string;
  newDate: string;
  newTime: string;
  businessName: string;
}

export default function AppointmentRescheduled({
  clientName,
  serviceName,
  oldDate,
  oldTime,
  newDate,
  newTime,
  businessName,
}: AppointmentRescheduledProps) {
  return (
    <Html lang="pt-BR">
      <Head />
      <Preview>Seu agendamento foi reagendado — {serviceName}</Preview>
      <Body style={bodyStyle}>
        <Container style={containerStyle}>
          <Section style={headerStyle}>
            <Text style={logoStyle}>Bokkai</Text>
            <Text style={headerSubStyle}>Sistema de Agendamento</Text>
          </Section>

          <Section style={contentStyle}>
            <Text style={titleStyle}>🔄 Agendamento Reagendado</Text>
            <Text style={textStyle}>
              Olá, {clientName}! Seu agendamento de{" "}
              <strong>{serviceName}</strong> em <strong>{businessName}</strong>{" "}
              foi reagendado.
            </Text>

            <Text style={sectionTitleStyle}>❌ Horário Anterior</Text>
            <table
              width="100%"
              cellPadding="0"
              cellSpacing="0"
              style={oldDetailsTableStyle}
            >
              <tbody>
                <tr>
                  <td style={labelCellStyle}>Data</td>
                  <td style={valueOldCellStyle}>{oldDate}</td>
                </tr>
                <tr>
                  <td style={labelCellStyle}>Horário</td>
                  <td style={valueOldCellStyle}>{oldTime}</td>
                </tr>
              </tbody>
            </table>

            <Text style={sectionTitleStyle}>✅ Novo Horário</Text>
            <table
              width="100%"
              cellPadding="0"
              cellSpacing="0"
              style={newDetailsTableStyle}
            >
              <tbody>
                <tr>
                  <td style={labelCellStyle}>Data</td>
                  <td style={valueCellStyle}>{newDate}</td>
                </tr>
                <tr>
                  <td style={labelCellStyle}>Horário</td>
                  <td style={valueCellStyle}>{newTime}</td>
                </tr>
              </tbody>
            </table>

            <Text style={infoStyle}>
              Se tiver qualquer dúvida, entre em contato com {businessName}.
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

const titleStyle: React.CSSProperties = {
  color: "#1E3A5F",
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

const sectionTitleStyle: React.CSSProperties = {
  color: "#1E3A5F",
  fontSize: "14px",
  fontWeight: "600",
  margin: "0 0 8px",
};

const oldDetailsTableStyle: React.CSSProperties = {
  borderLeft: "4px solid #EF4444",
  backgroundColor: "#FEF2F2",
  padding: "16px",
  marginBottom: "20px",
};

const newDetailsTableStyle: React.CSSProperties = {
  borderLeft: "4px solid #00C9A7",
  backgroundColor: "#F0FDF4",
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

const valueOldCellStyle: React.CSSProperties = {
  color: "#9CA3AF",
  fontSize: "13px",
  textDecoration: "line-through",
  padding: "6px 0",
  verticalAlign: "top",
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
