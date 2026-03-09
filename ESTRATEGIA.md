# Documento Estratégico Completo do Bokkai

---

## 🎯 Visão Geral

| Campo       | Detalhe                                                                                                                                      |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| **Nome**    | Bokkai                                                                                                                                       |
| **Domínio** | `bokkia.com.br`                                                                                                                              |
| **Tagline** | _"Sua agenda no automático."_                                                                                                                |
| **Descrição** | Plataforma de agendamento online para micro empreendedores brasileiros. Seus clientes agendam sozinhos, 24h por dia — sem WhatsApp, sem ligação, sem perder tempo. |

---

## 🧩 Problema que Resolve

Micro empreendedores brasileiros (barbearias, clínicas de estética, personal trainers, pet shops, etc.) perdem horas por semana gerenciando agenda manualmente via WhatsApp, caderno ou planilha. Isso gera:

- Conflitos de horário (overbooking)
- No-shows sem aviso prévio
- Tempo gasto respondendo mensagens em vez de atender clientes
- Perda de clientes que não conseguem agendar fora do horário comercial
- Falta de profissionalismo na gestão do negócio

---

## 💡 Proposta de Valor

O Bokkai oferece uma página profissional personalizada onde os clientes do profissional agendam de forma autônoma, 24h por dia. O profissional só precisa confirmar e atender.

### Diferenciais Competitivos

| Feature                    | Bokkai              | Calendly         | Minhas Agendas    | Agendor  |
| -------------------------- | ------------------- | ---------------- | ----------------- | -------- |
| **Preço inicial**          | Grátis (R$0/mês)    | Grátis limitado  | R$49/mês          | R$79/mês |
| **Focado em Brasil**       | ✅ PT-BR nativo      | ❌ EN-first       | ✅                 | ✅        |
| **Multi-segmento**         | ✅ 12+ segmentos     | ❌ Genérico       | ✅                 | ❌ CRM    |
| **Gestão de equipe**       | ✅                   | ❌ (Plano pago)   | ✅ (Plano pago)    | ❌        |
| **Sistema de avaliações**  | ✅ Com fotos         | ❌                | ❌                 | ❌        |
| **Dashboard do cliente**   | ✅                   | ❌                | ❌                 | ❌        |
| **Onboarding guiado**      | ✅ 5 steps, < 2min   | ❌                | ❌                 | ❌        |
| **Confirmações WhatsApp**  | ✅                   | ❌                | ✅                 | ✅        |
| **CEP auto-complete**      | ✅ ViaCEP            | ❌                | ❌                 | ❌        |
| **Cancelamento com política** | ✅ Customizável   | ❌                | ❌                 | ❌        |
| **Sem cartão para começar** | ✅                  | ✅                | ❌                 | ❌        |

---

## 🎨 Identidade Visual

### Paleta de Cores

| Nome           | Hex         | Uso                                          |
| -------------- | ----------- | -------------------------------------------- |
| **Primary**    | `#1E3A5F`   | Azul escuro — confiança, profissionalismo    |
| **Secondary**  | `#00C9A7`   | Verde/teal — CTAs, destaques, energia        |
| **Background** | `#F8FAFE`   | Azul claro suave — fundo da aplicação        |
| **Text**       | `#1A1A2E`   | Quase preto — texto principal                |
| **Accent**     | `#FF6B35`   | Laranja — urgência, alertas, destaques       |

### Tipografia

- **Headings:** Font heading (bold, extrabold)
- **Body:** Font sans (Inter family)

### Princípios de Design

- Cantos arredondados (`rounded-2xl`)
- Sombras suaves (`shadow-sm`, `shadow-md`)
- Transições suaves em hover (`transition-all duration-200`)
- Glassmorphism sutil na hero section
- Mobile-first responsivo

---

## 📐 Arquitetura Técnica

### Stack

| Camada             | Tecnologia                                        |
| ------------------ | ------------------------------------------------- |
| **Frontend**       | Next.js 15 (App Router), React 18, TypeScript     |
| **Estilização**    | Tailwind CSS 3.4, Framer Motion                   |
| **Componentes**    | CVA, clsx, tailwind-merge, Lucide React           |
| **Backend**        | Next.js API Routes (Route Handlers)               |
| **Database**       | Supabase (PostgreSQL)                             |
| **Auth**           | Supabase Auth com verificação por código (6 dígitos) |
| **Email**          | Resend (react-email templates)                    |
| **Storage**        | Supabase Storage (fotos de avaliações)            |
| **Toast/Notificações** | Sonner                                        |

### Diagrama de Comunicação

```
┌─────────────────────────────────────────────────┐
│                PÚBLICO (Internet)                 │
│                                                   │
│  ┌───────────┐     ┌──────────────┐              │
│  │  Cliente   │     │ Profissional │              │
│  │  (Browser) │     │  (Browser)   │              │
│  └─────┬─────┘     └──────┬───────┘              │
│        │                   │                      │
└────────┼───────────────────┼──────────────────────┘
         │                   │
         ▼                   ▼
┌────────────────────────────────────────┐
│           NEXT.JS (Vercel)              │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │         MIDDLEWARE               │   │
│  │  • Auth check                    │   │
│  │  • Rate limiting (in-memory)     │   │
│  │  • Professional/Client routing   │   │
│  │  • Onboarding redirect          │   │
│  └──────────────┬──────────────────┘   │
│                  │                      │
│  ┌───────────────┴────────────────┐    │
│  │                                │    │
│  ▼                                ▼    │
│ PAGES (SSR/CSR)          API ROUTES    │
│ • / (Landing)            • /api/auth/* │
│ • /[slug] (Booking)      • /api/appointments │
│ • /dashboard/*           • /api/services│
│ • /client/*              • /api/slots  │
│                          • /api/teams  │
│                          • /api/availability │
│                          • /api/reviews│
└────────┬─────────────────────┬─────────┘
         │                     │
         ▼                     ▼
┌──────────────┐      ┌──────────────┐
│   SUPABASE    │      │    RESEND     │
│               │      │              │
│ • PostgreSQL  │      │ • Transactional│
│ • Auth        │      │   emails     │
│ • Storage     │      │ • Notifications│
│ • RLS         │      │              │
└──────────────┘      └──────────────┘
```

### Fluxo do Cliente (Booking)

```
1. Cliente acessa bokkai.com/[slug-do-profissional]
2. Vê a página pública com: serviços, preços, avaliações, horários
3. Seleciona serviço → escolhe data → escolhe horário disponível
4. Preenche: nome, email, telefone, observações
5. Confirma agendamento → status "pending"
6. Profissional recebe email de notificação
7. Profissional confirma/cancela via dashboard
8. Cliente acompanha pelo dashboard do cliente
```

---

## 🔧 Funcionalidades Detalhadas

### Para o Profissional

- Onboarding guiado (5 etapas, < 2 minutos)
- Página pública personalizável com slug único
- Gestão de serviços (nome, duração, preço, categorias)
- Agenda configurável (horários por dia, intervalos, pausas)
- Dashboard de agendamentos (filtros, busca, paginação)
- Gestão de equipe (convites por email, roles)
- Sistema de avaliações (com fotos, respostas)
- Bloqueio de datas específicas
- Política de cancelamento customizável
- Modo de atendimento (presencial, domicílio, híbrido)
- Notificações por email (novos agendamentos)
- Estatísticas (agendamentos hoje, pendentes, etc.)
- Exclusão de loja (com verificação por código)

### Para o Cliente

- Agendamento autônomo 24h
- Dashboard pessoal (próximos, histórico, perfil)
- Sistema de avaliações com upload de fotos
- Login/registro dedicado
- Visualização de endereço do profissional

---

## 💰 Modelo de Negócio / Preços

### Fase Atual: Grátis

- **R$0/mês** — todas as funcionalidades incluídas
- Sem cartão de crédito
- Sem limite de agendamentos

### Planos Futuros

> _"Planos pagos com funcionalidades extras em breve"_

Possível monetização:

| Plano                    | Preço estimado      | Features                                                |
| ------------------------ | ------------------- | ------------------------------------------------------- |
| **Pro**                  | ~R$29-49/mês        | Integrações WhatsApp, relatórios avançados, domínio customizado |
| **Business**             | ~R$79-99/mês        | Multi-unidade, financeiro, pagamento online              |

---

## 🎯 Segmentos-Alvo

| Emoji | Segmento                  | Exemplo de uso                   |
| ----- | ------------------------- | -------------------------------- |
| 💈    | Barbearias                | Cortes e agendamentos            |
| ✨    | Clínicas de Estética      | Procedimentos e consultas        |
| 🐾    | Pet Shops                 | Banho, tosa e veterinário        |
| 🩺    | Dentistas                 | Consultas e procedimentos        |
| 💪    | Personal Trainers         | Sessões de treino                |
| 🎨    | Tatuadores                | Sessões de arte                  |
| 🧠    | Psicólogos/Terapeutas     | Sessões de terapia               |
| 📸    | Fotógrafos                | Sessões de foto                  |
| 🏢    | Coworkings                | Reserva de salas                 |
| 📍    | Serviços a domicílio      | Visitas agendadas                |
| 🚗    | Auto Centers              | Serviços automotivos             |
| ↔️    | Outros                    | Qualquer serviço com agenda      |

---

## 📊 Material para Apresentações / Divulgação

### Pitch em 1 frase

> "Bokkai é a plataforma de agendamento online que permite que seus clientes agendem sozinhos, 24h por dia, enquanto você foca no que importa: atender."

### Pitch em 3 frases

> Micro empreendedores brasileiros perdem horas por semana gerenciando agenda pelo WhatsApp. O Bokkai oferece uma página profissional onde seus clientes agendam automaticamente. É grátis para começar e leva menos de 2 minutos para configurar.

### Dados para Social Proof

- ✅ Cadastro gratuito em 2 minutos
- ✅ Sem cartão de crédito
- ✅ 12+ segmentos suportados
- ✅ Dashboard completo para profissional e cliente
- ✅ Sistema de avaliações com fotos

### Hashtags sugeridas

```
#bokkai #agendamentoonline #microempreendedor #barbearia #estetica
#agenda #saas #produtividade
```
