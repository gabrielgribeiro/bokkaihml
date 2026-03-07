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

interface TeamInviteProps {
  teamName: string;
  inviterName: string;
  inviteUrl: string;
}

export default function TeamInvite({
  teamName,
  inviterName,
  inviteUrl,
}: TeamInviteProps) {
  return (
    <Html lang="pt-BR">
      <Head />
      <Preview>Você foi convidado(a) para a equipe {teamName}</Preview>
      <Body style={bodyStyle}>
        <Container style={containerStyle}>
          <Section style={headerStyle}>
            <Text style={logoStyle}>Bokkai</Text>
            <Text style={headerSubStyle}>Convite de Equipe</Text>
          </Section>

          <Section style={sectionStyle}>
            <Text style={greetingStyle}>Você foi convidado(a)!</Text>
            <Text style={textStyle}>
              <strong>{inviterName}</strong> convidou você para fazer parte da equipe{" "}
              <strong>{teamName}</strong> no Bokkai.
            </Text>
            <Text style={textStyle}>
              Clique no botão abaixo para aceitar o convite. Se você ainda não possui uma
              conta, poderá criar uma rapidamente.
            </Text>
          </Section>

          <Section style={buttonSection}>
            <Button style={buttonStyle} href={inviteUrl}>
              Aceitar Convite
            </Button>
          </Section>

          <Section style={sectionStyle}>
            <Text style={smallTextStyle}>
              Se o botão não funcionar, copie e cole o link abaixo no navegador:
            </Text>
            <Text style={linkStyle}>{inviteUrl}</Text>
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

const smallTextStyle: React.CSSProperties = {
  color: "#718096",
  fontSize: "12px",
  lineHeight: "18px",
  margin: "0 0 4px",
};

const linkStyle: React.CSSProperties = {
  color: "#1E3A5F",
  fontSize: "12px",
  wordBreak: "break-all" as const,
  margin: 0,
};

const buttonSection: React.CSSProperties = {
  textAlign: "center" as const,
  padding: "8px 32px 24px",
};

const buttonStyle: React.CSSProperties = {
  backgroundColor: "#00C9A7",
  borderRadius: "10px",
  color: "#ffffff",
  display: "inline-block",
  fontSize: "15px",
  fontWeight: 600,
  padding: "12px 32px",
  textDecoration: "none",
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
