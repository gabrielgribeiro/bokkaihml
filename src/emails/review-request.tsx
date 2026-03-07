import {
  Body,
  Button,
  Container,
  Head,
  Hr,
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
          {/* Header */}
          <Section style={headerStyle}>
            <Text style={logoStyle}>Bokkai</Text>
            <Text style={headerSubStyle}>Sistema de Agendamento</Text>
          </Section>

          {/* Greeting */}
          <Section style={sectionStyle}>
            <Text style={greetingStyle}>⭐ Como foi sua experiência?</Text>
            <Text style={textStyle}>
              Olá, {clientName}! Seu serviço com {professionalName} ({businessName}){" "}
              foi concluído. Gostaríamos muito de saber como foi sua experiência!
            </Text>
          </Section>

          {/* Service Card */}
          <Section style={cardStyle}>
            <Text style={cardTitleStyle}>📋 Serviço Realizado</Text>
            <Hr style={hrStyle} />
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <tbody>
                <tr>
                  <td style={labelStyle}>Serviço</td>
                  <td style={valueStyle}>{serviceName}</td>
                </tr>
                <tr>
                  <td style={labelStyle}>Data</td>
                  <td style={valueStyle}>{date}</td>
                </tr>
                <tr>
                  <td style={labelStyle}>Horário</td>
                  <td style={valueStyle}>{time}</td>
                </tr>
                <tr>
                  <td style={labelStyle}>Profissional</td>
                  <td style={valueStyle}>{professionalName}</td>
                </tr>
              </tbody>
            </table>
          </Section>

          {/* CTA */}
          <Section style={{ textAlign: "center", margin: "24px 0" }}>
            <Text style={ctaTextStyle}>
              Sua avaliação nos ajuda a melhorar cada vez mais!
            </Text>
            <Button href={reviewUrl} style={primaryButtonStyle}>
              ⭐ Avaliar agora
            </Button>
          </Section>

          <Hr style={hrStyle} />

          {/* Footer */}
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
  padding: 0,
};

const containerStyle: React.CSSProperties = {
  margin: "0 auto",
  padding: "20px 0 48px",
  maxWidth: "560px",
};

const headerStyle: React.CSSProperties = {
  backgroundColor: "#1E3A5F",
  borderRadius: "8px 8px 0 0",
  padding: "24px 32px",
  textAlign: "center",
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

const sectionStyle: React.CSSProperties = {
  backgroundColor: "#ffffff",
  padding: "24px 32px",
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
  margin: "0",
};

const cardStyle: React.CSSProperties = {
  backgroundColor: "#ffffff",
  border: "1px solid #E5E7EB",
  borderLeft: "4px solid #00C9A7",
  borderRadius: "8px",
  margin: "0 32px",
  padding: "20px 24px",
};

const cardTitleStyle: React.CSSProperties = {
  color: "#1E3A5F",
  fontSize: "15px",
  fontWeight: "600",
  margin: "0 0 12px",
};

const labelStyle: React.CSSProperties = {
  color: "#6B7280",
  fontSize: "13px",
  fontWeight: "500",
  paddingBottom: "8px",
  paddingRight: "16px",
  width: "120px",
};

const valueStyle: React.CSSProperties = {
  color: "#1A1A2E",
  fontSize: "13px",
  paddingBottom: "8px",
};

const ctaTextStyle: React.CSSProperties = {
  color: "#4B5563",
  fontSize: "14px",
  margin: "0 0 16px",
};

const primaryButtonStyle: React.CSSProperties = {
  backgroundColor: "#00C9A7",
  borderRadius: "6px",
  color: "#ffffff",
  fontSize: "15px",
  fontWeight: "600",
  padding: "14px 32px",
  textDecoration: "none",
};

const hrStyle: React.CSSProperties = {
  borderColor: "#E5E7EB",
  margin: "12px 0",
};

const footerStyle: React.CSSProperties = {
  backgroundColor: "#F3F4F6",
  borderRadius: "0 0 8px 8px",
  padding: "16px 32px",
  textAlign: "center",
};

const footerTextStyle: React.CSSProperties = {
  color: "#9CA3AF",
  fontSize: "12px",
  margin: "0",
};
