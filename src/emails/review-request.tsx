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

interface ReviewRequestProps {
  clientName: string;
  serviceName: string;
  date: string;
  time: string;
  professionalName: string;
  businessName: string;
  reviewUrl: string;
}

export default function ReviewRequest({
  clientName,
  serviceName,
  date,
  time,
  professionalName,
  businessName,
  reviewUrl,
}: ReviewRequestProps) {
  return (
    <Html lang="pt-BR">
      <Head />
      <Preview>⭐ Como foi sua experiência com {businessName}?</Preview>
      <Body style={bodyStyle}>
        <Container style={containerStyle}>
          <Section style={headerStyle}>
            <Text style={logoStyle}>Bokkai</Text>
            <Text style={headerSubStyle}>Sistema de Agendamento</Text>
          </Section>

          <Section style={contentStyle}>
            <Text style={greetingStyle}>⭐ Como foi sua experiência?</Text>
            <Text style={textStyle}>
              Olá, {clientName}! Seu serviço com {professionalName} ({businessName}){" "}
              foi concluído. Gostaríamos muito de saber como foi sua experiência!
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
                  <td style={labelCellStyle}>Profissional</td>
                  <td style={valueCellStyle}>{professionalName}</td>
                </tr>
              </tbody>
            </table>

            <Text style={ctaTextStyle}>
              Sua avaliação nos ajuda a melhorar cada vez mais!
            </Text>

            <table width="100%" cellPadding="0" cellSpacing="0">
              <tbody>
                <tr>
                  <td align="center" style={{ padding: "0 0 8px" }}>
                    <Button href={reviewUrl} style={primaryButtonStyle}>
                      ⭐ Avaliar agora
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

const greetingStyle: React.CSSProperties = {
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

const ctaTextStyle: React.CSSProperties = {
  color: "#4B5563",
  fontSize: "14px",
  margin: "0 0 16px",
  textAlign: "center" as const,
};

const primaryButtonStyle: React.CSSProperties = {
  backgroundColor: "#00C9A7",
  color: "#ffffff",
  fontSize: "15px",
  fontWeight: "600",
  padding: "14px 32px",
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
