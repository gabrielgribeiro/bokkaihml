import {
  Body,
  Button,
  Container,
  Head,
  Html,
  Preview,
  Section,
  Text,
} from "@react-email/components";
import * as React from "react";

interface AppointmentNotificationProps {
  clientName: string;
  clientEmail: string;
  clientPhone?: string | null;
  serviceName: string;
  date: string;
  time: string;
  dashboardUrl: string;
}

export default function AppointmentNotification({
  clientName,
  clientEmail,
  clientPhone,
  serviceName,
  date,
  time,
  dashboardUrl,
}: AppointmentNotificationProps) {
  return (
    <Html lang="pt-BR">
      <Head />
      <Preview>Novo agendamento recebido! 📅</Preview>
      <Body style={bodyStyle}>
        <Container style={containerStyle}>
          <Section style={headerStyle}>
            <Text style={logoStyle}>Bokkai</Text>
            <Text style={headerSubStyle}>Sistema de Agendamento</Text>
          </Section>

          <Section style={contentStyle}>
            <Text style={titleStyle}>🎉 Novo agendamento recebido!</Text>
            <Text style={textStyle}>
              Um novo agendamento foi criado. Veja os detalhes abaixo:
            </Text>

            <Text style={sectionTitleStyle}>👤 Dados do Cliente</Text>
            <table
              width="100%"
              cellPadding="0"
              cellSpacing="0"
              style={detailsTableStyle}
            >
              <tbody>
                <tr>
                  <td style={labelCellStyle}>Nome</td>
                  <td style={valueCellStyle}>{clientName}</td>
                </tr>
                <tr>
                  <td style={labelCellStyle}>E-mail</td>
                  <td style={valueCellStyle}>{clientEmail}</td>
                </tr>
                <tr>
                  <td style={labelCellStyle}>Telefone</td>
                  <td style={valueCellStyle}>
                    {clientPhone ?? "Não informado"}
                  </td>
                </tr>
              </tbody>
            </table>

            <Text style={sectionTitleStyle}>📋 Detalhes do Agendamento</Text>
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
              </tbody>
            </table>

            <table width="100%" cellPadding="0" cellSpacing="0">
              <tbody>
                <tr>
                  <td align="center" style={{ padding: "8px 0 0" }}>
                    <Button href={dashboardUrl} style={buttonStyle}>
                      Ver no Dashboard →
                    </Button>
                  </td>
                </tr>
              </tbody>
            </table>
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

const buttonStyle: React.CSSProperties = {
  backgroundColor: "#00C9A7",
  color: "#ffffff",
  fontSize: "14px",
  fontWeight: "600",
  padding: "12px 28px",
  textDecoration: "none",
  display: "inline-block",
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
