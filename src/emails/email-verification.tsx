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

interface EmailVerificationProps {
  name: string;
  code: string;
}

export default function EmailVerification({
  name,
  code,
}: EmailVerificationProps) {
  return (
    <Html lang="pt-BR">
      <Head />
      <Preview>Seu código de verificação: {code}</Preview>
      <Body style={bodyStyle}>
        <Container style={containerStyle}>
          <Section style={headerStyle}>
            <Text style={logoStyle}>Bokkai</Text>
            <Text style={headerSubStyle}>Verificação de Conta</Text>
          </Section>

          <Section style={sectionStyle}>
            <Text style={greetingStyle}>Olá, {name}! 👋</Text>
            <Text style={textStyle}>
              Bem-vindo ao Bokkai! Use o código abaixo para verificar seu
              e-mail e ativar sua conta:
            </Text>
          </Section>

          <Section style={codeSection}>
            <Text style={codeStyle}>{code}</Text>
          </Section>

          <Section style={sectionStyle}>
            <Text style={textStyle}>
              Este código expira em <strong>15 minutos</strong>.
            </Text>
            <Text style={textStyle}>
              Se você não criou uma conta no Bokkai, ignore este e-mail.
            </Text>
          </Section>

          <Hr style={hrStyle} />

          <Section style={sectionStyle}>
            <Text style={footerStyle}>
              © {new Date().getFullYear()} Bokkai — Agendamento online
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

const bodyStyle: React.CSSProperties = {
  backgroundColor: "#f4f7fa",
  fontFamily:
    '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
  margin: 0,
  padding: "20px 0",
};

const containerStyle: React.CSSProperties = {
  backgroundColor: "#ffffff",
  borderRadius: "12px",
  maxWidth: "480px",
  margin: "0 auto",
  overflow: "hidden",
  boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
};

const headerStyle: React.CSSProperties = {
  backgroundColor: "#1E3A5F",
  padding: "24px 32px",
  textAlign: "center" as const,
};

const logoStyle: React.CSSProperties = {
  color: "#ffffff",
  fontSize: "24px",
  fontWeight: 700,
  margin: "0 0 4px",
};

const headerSubStyle: React.CSSProperties = {
  color: "#94a3b8",
  fontSize: "13px",
  margin: 0,
};

const sectionStyle: React.CSSProperties = {
  padding: "20px 32px",
};

const greetingStyle: React.CSSProperties = {
  color: "#1a1a2e",
  fontSize: "18px",
  fontWeight: 600,
  margin: "0 0 12px",
};

const textStyle: React.CSSProperties = {
  color: "#4a5568",
  fontSize: "14px",
  lineHeight: "22px",
  margin: "0 0 8px",
};

const codeSection: React.CSSProperties = {
  textAlign: "center" as const,
  padding: "8px 32px 24px",
};

const codeStyle: React.CSSProperties = {
  backgroundColor: "#f0f4f8",
  border: "2px dashed #1E3A5F",
  borderRadius: "12px",
  color: "#1E3A5F",
  display: "inline-block",
  fontSize: "32px",
  fontWeight: 700,
  letterSpacing: "8px",
  padding: "16px 32px",
};

const hrStyle: React.CSSProperties = {
  borderColor: "#e2e8f0",
  margin: "0 32px",
};

const footerStyle: React.CSSProperties = {
  color: "#94a3b8",
  fontSize: "12px",
  textAlign: "center" as const,
  margin: 0,
};
