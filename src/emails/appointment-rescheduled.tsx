import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Section,
  Text,
  Hr,
} from "@react-email/components";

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
    <Html>
      <Head />
      <Preview>
        Seu agendamento foi reagendado — {serviceName}
      </Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={heading}>Agendamento Reagendado</Heading>
          <Text style={text}>Olá {clientName},</Text>
          <Text style={text}>
            Seu agendamento de <strong>{serviceName}</strong> em{" "}
            <strong>{businessName}</strong> foi reagendado.
          </Text>

          <Section style={detailsBox}>
            <Text style={detailLabel}>Horário anterior:</Text>
            <Text style={detailValueOld}>
              {oldDate} às {oldTime}
            </Text>
            <Hr style={divider} />
            <Text style={detailLabel}>Novo horário:</Text>
            <Text style={detailValueNew}>
              {newDate} às {newTime}
            </Text>
          </Section>

          <Text style={text}>
            Se tiver qualquer dúvida, entre em contato com o estabelecimento.
          </Text>
          <Text style={footer}>— Equipe Bokkai</Text>
        </Container>
      </Body>
    </Html>
  );
}

const main = {
  backgroundColor: "#f6f9fc",
  fontFamily:
    '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Oxygen-Sans,Ubuntu,sans-serif',
};
const container = {
  margin: "0 auto",
  padding: "40px 20px",
  maxWidth: "560px",
};
const heading = {
  fontSize: "24px",
  fontWeight: "700" as const,
  color: "#1a1a2e",
  marginBottom: "20px",
};
const text = {
  fontSize: "14px",
  lineHeight: "24px",
  color: "#4a5568",
};
const detailsBox = {
  backgroundColor: "#ffffff",
  border: "1px solid #e2e8f0",
  borderRadius: "8px",
  padding: "20px",
  margin: "20px 0",
};
const detailLabel = {
  fontSize: "12px",
  fontWeight: "600" as const,
  color: "#718096",
  textTransform: "uppercase" as const,
  marginBottom: "4px",
};
const detailValueOld = {
  fontSize: "14px",
  color: "#a0aec0",
  textDecoration: "line-through" as const,
  marginTop: "0",
};
const detailValueNew = {
  fontSize: "16px",
  fontWeight: "600" as const,
  color: "#2d6a4f",
  marginTop: "0",
};
const divider = {
  borderColor: "#e2e8f0",
  margin: "12px 0",
};
const footer = {
  fontSize: "13px",
  color: "#a0aec0",
  marginTop: "24px",
};
