<div align="center">
  <h1>📅 Bokkai</h1>
  <p><strong>Agendamento online para micro empreendedores brasileiros</strong></p>
  <p><em>"Sua agenda no automático."</em></p>
  <p>Seus clientes agendam sozinhos, 24h por dia. Você só confirma e atende.</p>

  <br />

  ![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)
  ![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
  ![Tailwind](https://img.shields.io/badge/Tailwind-3.4-38bdf8?logo=tailwindcss)
  ![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ecf8e?logo=supabase)
  ![Upstash](https://img.shields.io/badge/Upstash-Redis-00e9a3?logo=redis)
  ![Resend](https://img.shields.io/badge/Resend-E--mail-000000)
  ![Vercel](https://img.shields.io/badge/Deploy-Vercel-000000?logo=vercel)
</div>

---

## Sobre o projeto

O Bokkai é uma plataforma SaaS de agendamento online voltada para micro empreendedores brasileiros — barbearias, clínicas de estética, personal trainers, pet shops, tatuadores, dentistas, fotógrafos e outros. Cada profissional recebe uma página pública personalizada (`bokkai.com.br/seu-negocio`) onde seus clientes agendam de forma autônoma, sem precisar de WhatsApp ou ligação.

---

## Features

### Para o profissional
- **Página pública de agendamento** — URL personalizada (`/slug`) com nome, logo, banner, descrição, redes sociais e serviços
- **Dashboard completo** — Visão geral de agendamentos do dia, semana e mês; receita estimada; agendamentos pendentes
- **Gestão de agendamentos** — Lista, confirma, recusa, reagenda e conclui agendamentos; histórico completo
- **Gestão de serviços** — CRUD completo com nome, descrição, duração, preço, modo de atendimento (presencial / domicílio / híbrido) e categoria
- **Categorias de serviços** — Categorias personalizadas pré-populadas por tipo de negócio
- **Disponibilidade por dia** — Configure dias da semana, horário de início e fim, e pausa para almoço, com intervalo de slot configurável (15, 20, 30, 45 ou 60 min)
- **Datas bloqueadas** — Bloqueie dias específicos (feriados, férias) para impedir novos agendamentos
- **Equipes** — Crie ou participe de uma equipe; compartilhe a página de agendamento com colaboradores; convite por e-mail com link de aceitação
- **Avaliações** — Avalie clientes por atendimento (1–5 estrelas); visualize histórico de avaliações recebidas
- **Analytics de clientes** — Distribuição por gênero, faixa etária, taxa de cancelamento e conclusão; lista de clientes com número de visitas e última visita
- **Configurações da loja** — Edite nome, slug, descrição, endereço, telefone, logo, banner, cor de tema, Instagram, Facebook, website, política de cancelamento e modo de atendimento
- **Exclusão da conta** — Fluxo seguro com verificação por código enviado ao e-mail antes da exclusão definitiva
- **Onboarding** — Wizard de 5 passos guiados: dados do negócio, configurações de agendamento, horários, equipe e serviços iniciais

### Para o cliente
- **Agendamento sem cadastro** — Clientes informam nome, e-mail e telefone; ou criam conta para histórico
- **Área do cliente** — Login/registro com e-mail ou Google; visualize e gerencie seus próprios agendamentos
- **Cancelamento online** — Clientes cancelam dentro da janela de política do profissional
- **Avaliação pós-atendimento** — Clientes avaliam o serviço (1–5 estrelas) após conclusão

### E-mails transacionais
- Confirmação de agendamento (com arquivo `.ics` para Google Calendar / Apple Calendar)
- Notificação de novo agendamento para o profissional
- Reagendamento
- Cancelamento (profissional → cliente)
- Lembrete 24h antes do horário
- Solicitação de avaliação após conclusão
- Convite para equipe
- Verificação de e-mail no cadastro

### Segurança
- Autenticação server-side via Supabase SSR (cookies HttpOnly, nunca exposto no cliente)
- Rate limiting por IP via Upstash Redis — sliding window nos endpoints de auth, booking e API geral; falha aberta em desenvolvimento
- Row Level Security (RLS) no banco de dados para todas as tabelas sensíveis
- Middleware com verificação de sessão ativa e redirecionamento inteligente por tipo de usuário (profissional × cliente)
- `requireAdmin()` server-side protege páginas administrativas (settings, analytics) contra acesso de membros de equipe sem permissão
- Verificação de e-mail obrigatória no cadastro do profissional (código OTP, 6 dígitos, 10 min de validade)
- Senha mínima de 8 caracteres com ao menos uma letra maiúscula e um número
- Slug com no máximo 50 caracteres e formato validado
- Filtro de propriedade em todas as ações de agendamento (UPDATE sempre inclui `professional_id` ou `store_id` do usuário autenticado — prevenção de IDOR)
- Rota de cron protegida com `CRON_SECRET` via header `x-api-key`

---

## Tech Stack

| Camada | Tecnologia |
|--------|------------|
| **Framework** | [Next.js 15](https://nextjs.org/) (App Router, Server Components, Edge Middleware) |
| **Linguagem** | [TypeScript 5](https://www.typescriptlang.org/) |
| **Estilização** | [Tailwind CSS 3.4](https://tailwindcss.com/) + [shadcn/ui](https://ui.shadcn.com/) + [Framer Motion](https://www.framer.com/motion/) |
| **Banco de dados** | [Supabase](https://supabase.com/) (PostgreSQL) com RLS |
| **Autenticação** | Supabase Auth (e-mail/senha + Google OAuth) via `@supabase/ssr` |
| **Rate limiting** | [Upstash Redis](https://upstash.com/) via `@upstash/ratelimit` (sliding window) |
| **E-mail** | [Resend](https://resend.com/) + [React Email](https://react.email/) |
| **Upload** | Supabase Storage (JPG, PNG, WebP · máx 5 MB) |
| **Deploy** | [Vercel](https://vercel.com/) |

---

## Pré-requisitos

- Node.js 18.17+
- npm, yarn ou pnpm
- Conta no [Supabase](https://supabase.com/)
- Conta no [Resend](https://resend.com/) — opcional, mas necessária para e-mails
- Conta no [Upstash](https://upstash.com/) — opcional, rate limiting desativado em desenvolvimento sem ela

---

## Instalação

```bash
# 1. Clone o repositório
git clone https://github.com/gabrielgribeiro/bokkai.git
cd bokkai

# 2. Instale as dependências
npm install

# 3. Configure as variáveis de ambiente
cp .env.local.example .env.local
```

### Variáveis de ambiente

```env
# Supabase (obrigatório)
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-anon-key
SUPABASE_SERVICE_ROLE_KEY=sua-service-role-key

# URL pública da aplicação (obrigatório)
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Resend — e-mails transacionais (opcional)
RESEND_API_KEY=re_xxxxxxxxxxxx
RESEND_FROM_EMAIL=noreply@seudomino.com.br

# Upstash Redis — rate limiting (opcional, falha aberta sem configuração)
UPSTASH_REDIS_REST_URL=https://seu-redis.upstash.io
UPSTASH_REDIS_REST_TOKEN=seu-token

# Cron job — protege a rota /api/cron/send-reminders
CRON_SECRET=uma-chave-secreta-longa
```

### Banco de dados

No **Supabase SQL Editor**, execute:

```sql
-- Para criar o banco do zero (primeira vez ou após reset):
-- Cole o conteúdo de supabase/database_create.sql

-- Para resetar completamente:
-- Cole o conteúdo de supabase/database_drop.sql
-- Em seguida execute o database_create.sql novamente
```

Os arquivos estão em `supabase/database_create.sql` e `supabase/database_drop.sql`.

### Rodar localmente

```bash
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000)

---

## Estrutura do projeto

```
bokkai/
├── src/
│   ├── app/
│   │   ├── (auth)/                  # Área de autenticação do profissional
│   │   │   ├── login/               # Login
│   │   │   ├── register/            # Cadastro
│   │   │   └── verify/              # Verificação de e-mail por código OTP
│   │   ├── [slug]/                  # Página pública de agendamento
│   │   │   ├── page.tsx             # Carrega dados do profissional (SSR)
│   │   │   └── BookingWizard.tsx    # Wizard de agendamento (client)
│   │   ├── dashboard/               # Dashboard do profissional (protegido)
│   │   │   ├── page.tsx             # Visão geral — estatísticas do dia
│   │   │   ├── appointments/        # Gestão de agendamentos
│   │   │   ├── services/            # CRUD de serviços e categorias
│   │   │   ├── availability/        # Horários e datas bloqueadas
│   │   │   ├── reviews/             # Avaliações recebidas
│   │   │   ├── team/                # Gestão de equipe e convites
│   │   │   ├── settings/            # Configurações e exclusão da loja
│   │   │   └── onboarding/          # Wizard de setup inicial (5 etapas)
│   │   ├── client/                  # Área do cliente final
│   │   │   ├── (auth)/              # Login e cadastro de clientes
│   │   │   └── dashboard/           # Agendamentos e perfil do cliente
│   │   ├── invite/[token]/          # Aceite de convite de equipe
│   │   ├── auth/callback/           # Callback OAuth do Supabase
│   │   ├── termos/                  # Termos de uso
│   │   ├── privacidade/             # Política de privacidade
│   │   └── api/                     # API Routes (Next.js Route Handlers)
│   │       ├── auth/                # login, logout, register, verify, send-verification
│   │       ├── appointments/        # CRUD + cancel, confirm, reschedule, complete, analytics, stats
│   │       ├── availability/        # Horários por dia da semana
│   │       ├── blocked-dates/       # Datas bloqueadas
│   │       ├── client/              # Auth e área do cliente
│   │       ├── clients/             # Dados dos clientes
│   │       ├── cron/send-reminders  # Job de lembretes (protegido por CRON_SECRET)
│   │       ├── health/              # Health check
│   │       ├── professionals/       # Perfil, check-slug
│   │       ├── reviews/             # Avaliações
│   │       ├── service-categories/  # Categorias de serviço
│   │       ├── services/            # Serviços
│   │       ├── settings/            # Exclusão de loja
│   │       ├── slots/               # Cálculo de slots disponíveis
│   │       └── teams/               # Criação e gestão de equipes + convites
│   ├── components/
│   │   ├── appointments/            # ClientRatingModal, NewAppointmentModal
│   │   ├── landing/                 # LandingHeader, LandingFooter
│   │   └── ui/                      # Componentes base (Button, Input, Card, Badge, etc.)
│   ├── emails/                      # Templates React Email
│   │   ├── appointment-confirmed.tsx
│   │   ├── appointment-notification.tsx
│   │   ├── appointment-reminder.tsx
│   │   ├── appointment-rescheduled.tsx
│   │   ├── appointment-cancelled.tsx
│   │   ├── cancellation-notification.tsx
│   │   ├── review-request.tsx
│   │   ├── team-invite.tsx
│   │   └── email-verification.tsx
│   ├── lib/
│   │   ├── auth-guard.ts            # requireAdmin() — proteção server-side admin
│   │   ├── calendar.ts              # Geração de arquivo .ics
│   │   ├── constants.ts             # BUSINESS_TYPES, SERVICE_MODES, etc.
│   │   ├── email.ts                 # Wrappers de envio via Resend
│   │   ├── phone.ts                 # Formatação de telefone BR
│   │   ├── rate-limit.ts            # Upstash sliding window + fail-open
│   │   ├── slots.ts                 # Cálculo de slots disponíveis
│   │   ├── upload.ts                # Upload de imagens para Supabase Storage
│   │   ├── utils.ts                 # cn(), slugify(), formatDate(), etc.
│   │   └── supabase/                # Clients (server, client, middleware, admin)
│   ├── middleware.ts                 # Rate limiting, proteção de rotas, redirecionamentos
│   └── types/
│       └── index.ts                 # Tipos globais TypeScript
├── supabase/
│   ├── database_create.sql          # Criação completa (tabelas, indexes, RLS, storage)
│   ├── database_drop.sql            # Reset completo
│   └── migrations/                  # Scripts de migração incremental
└── public/                          # Assets estáticos
```

---

## Banco de dados

O Bokkai usa dois scripts SQL principais:

| Arquivo | Descrição |
|---------|-----------|
| `supabase/database_create.sql` | Cria todas as tabelas, índices, políticas RLS e buckets de storage |
| `supabase/database_drop.sql` | Remove tudo para reset |

### Tabelas

| Tabela | Descrição |
|--------|-----------|
| `professionals` | Perfis dos profissionais / donos de loja |
| `clients` | Dados dos clientes finais |
| `services` | Serviços oferecidos por cada profissional |
| `service_categories` | Categorias de serviços (por profissional) |
| `availability` | Horários disponíveis por dia da semana |
| `appointments` | Agendamentos (com snapshot de preço, status, timestamps) |
| `blocked_dates` | Dias bloqueados por profissional |
| `teams` | Equipes criadas por donos de loja |
| `team_members` | Membros e papéis dentro de cada equipe (`owner` / `member`) |
| `reviews` | Avaliações de clientes sobre atendimentos |

### Migrations

Além dos scripts principais, as migrações incrementais estão em `supabase/migrations/` e já estão incorporadas no `database_create.sql`.

---

## Rate limiting

O rate limiting é aplicado no **Edge Middleware** via Upstash Redis com sliding window:

| Endpoint | Limite |
|----------|--------|
| Rotas de auth (`/api/auth/*`, `/api/client/login`, `/api/client/register`) | 10 req / min |
| Criação de agendamento (`POST /api/appointments`) | 20 req / min |
| API geral | 120 req / min |
| Rotas de cron | Isentas (protegidas por `CRON_SECRET`) |

Sem `UPSTASH_REDIS_REST_URL` configurado (desenvolvimento local), o rate limiting é desativado silenciosamente (**fail-open**).

---

## Tipos de negócio suportados

| Chave | Descrição |
|-------|-----------|
| `barbershop` | Barbearia |
| `aesthetics` | Clínica de Estética |
| `petshop` | Pet Shop |
| `dentist` | Dentista |
| `personal_trainer` | Personal Trainer |
| `tattoo` | Tatuador(a) |
| `therapist` | Terapeuta |
| `photographer` | Fotógrafo(a) |
| `other` | Outro |

Cada tipo vem com categorias de serviço pré-populadas no onboarding.

---

## Fluxo de autenticação

### Profissional

```
/register → POST /api/auth/register (signup + signOut imediato)
          → POST /api/auth/send-verification (código OTP 6 dígitos no app_metadata)
          → /verify → POST /api/auth/verify (valida código, confirma e-mail)
          → /login?verified=true → login normal
          → /dashboard/onboarding (se perfil incompleto)
          → /dashboard
```

### Cliente

```
/client/register → cria conta + perfil em clients
/client/login    → email/senha ou Google OAuth
                 → /client/dashboard
```

---

## Cron jobs

A rota `GET /api/cron/send-reminders` envia lembretes de agendamento 24h antes. Deve ser chamada via Vercel Cron ou serviço externo com o header:

```
x-api-key: <CRON_SECRET>
```

Exemplo de configuração no `vercel.json`:

```json
{
  "crons": [
    {
      "path": "/api/cron/send-reminders",
      "schedule": "0 * * * *"
    }
  ]
}
```

---

## Deploy (Vercel)

1. Conecte o repositório ao Vercel
2. Configure todas as variáveis de ambiente (seção acima)
3. No Supabase, habilite o **e-mail confirmation** em Authentication → Settings
4. Configure o redirect URL no Supabase: `https://seudominio.com/auth/callback`
5. No Resend, verifique o domínio de envio
6. Execute `database_create.sql` no SQL Editor do Supabase
7. Deploy automático a cada push em `main`

---

## Scripts disponíveis

```bash
npm run dev      # Servidor de desenvolvimento (http://localhost:3000)
npm run build    # Build de produção
npm run start    # Servidor de produção
npm run lint     # ESLint
```

---

## Roadmap

### v1 — MVP ✅
- [x] Setup do projeto
- [x] Autenticação com verificação de e-mail
- [x] Onboarding guiado do profissional (5 etapas)
- [x] CRUD de serviços e categorias
- [x] Configuração de disponibilidade por dia
- [x] Datas bloqueadas
- [x] Página pública de agendamento
- [x] Criação de agendamentos (com ou sem conta do cliente)
- [x] Notificações por e-mail (confirmação, cancelamento)
- [x] Arquivo `.ics` no e-mail de confirmação

### v2 — Concluído ✅
- [x] Sistema de avaliações (cliente avalia profissional)
- [x] Avaliação do cliente pelo profissional (estrelas internas)
- [x] Categorias de serviços personalizadas
- [x] Equipes com convites por e-mail
- [x] Analytics de clientes (gênero, faixa etária, taxas)
- [x] Lembrete automático 24h antes (cron job)
- [x] Rate limiting via Upstash Redis
- [x] Reagendamento de agendamentos
- [x] Área do cliente (histórico, cancelamento)
- [x] Configurações avançadas da loja (logo, banner, cor de tema)
- [x] Exclusão da conta com verificação OTP

### v3 — Futuro 🔮
- [ ] Pagamentos integrados (Stripe / Pix)
- [ ] Planos e limites por assinatura (free / pro)
- [ ] PWA / App mobile nativo
- [ ] Notificações push
- [ ] Multi-idioma (pt-BR / en)
- [ ] Integração com Google Calendar (sync bidirecional)
- [ ] Relatórios exportáveis (PDF / CSV)

---

## Licença

MIT © [Gabriel Ribeiro](https://github.com/gabrielgribeiro)


---

## ✨ Features

- 🔐 **Autenticação** — Login/registro para profissionais e clientes
- 📆 **Agendamento público** — Clientes agendam via link personalizado (`/seu-negocio`)
- ⏰ **Disponibilidade flexível** — Configure horários por dia da semana, com intervalos
- 🛠️ **Gestão de serviços** — CRUD completo com categorias, preços e duração
- 📧 **Notificações por e-mail** — Confirmação de agendamento com .ics
- 👥 **Equipes** — Convide colaboradores e compartilhe uma página de agendamento
- ⭐ **Avaliações** — Clientes avaliam após atendimento
- 🎨 **Personalização** — Logo, banner, cores e redes sociais

---

## 🚀 Tech Stack

| Camada | Tecnologia |
|--------|------------|
| **Framework** | [Next.js 15](https://nextjs.org/) (App Router) |
| **Linguagem** | [TypeScript](https://www.typescriptlang.org/) |
| **Estilização** | [Tailwind CSS](https://tailwindcss.com/) + [shadcn/ui](https://ui.shadcn.com/) |
| **Banco de dados** | [Supabase](https://supabase.com/) (PostgreSQL) |
| **Autenticação** | Supabase Auth |
| **E-mail** | [Resend](https://resend.com/) + React Email |
| **Deploy** | [Vercel](https://vercel.com/) |

---

## 📦 Instalação

### Pré-requisitos

- Node.js 18.17+
- npm, yarn ou pnpm
- Conta no [Supabase](https://supabase.com/)
- Conta no [Resend](https://resend.com/) (opcional)

### Setup

```bash
# 1. Clone o repositório
git clone https://github.com/gabrielgribeiro/bokkai.git
cd bokkai

# 2. Instale as dependências
npm install

# 3. Configure as variáveis de ambiente
cp .env.local.example .env.local
```

Edite o `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-anon-key
SUPABASE_SERVICE_ROLE_KEY=sua-service-role-key
RESEND_API_KEY=re_xxxxxxxxxxxx  # opcional
```

### Banco de dados

```bash
# No Supabase SQL Editor, execute na ordem:

# 1. Para CRIAR o banco (primeira vez ou após reset):
supabase/database_create.sql

# 2. Para RESETAR o banco (apagar tudo):
supabase/database_drop.sql
```

### Rodar o projeto

```bash
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000)

---

## 🗂️ Estrutura do Projeto

```
bokkai/
├── src/
│   ├── app/
│   │   ├── (auth)/           # Páginas de login/registro
│   │   ├── (client)/         # Área do cliente
│   │   ├── dashboard/        # Dashboard do profissional
│   │   │   ├── appointments/ # Gestão de agendamentos
│   │   │   ├── services/     # Gestão de serviços
│   │   │   ├── availability/ # Configuração de horários
│   │   │   ├── settings/     # Configurações do negócio
│   │   │   └── team/         # Gestão de equipe
│   │   ├── [slug]/           # Página pública de agendamento
│   │   └── api/              # API Routes
│   ├── components/           # Componentes React
│   ├── lib/                  # Utilitários e clients
│   └── types/                # TypeScript types
├── supabase/
│   ├── database_create.sql   # Script para criar o banco
│   └── database_drop.sql     # Script para resetar o banco
└── public/                   # Assets estáticos
```

---

## 🗄️ Banco de Dados

O Bokkai usa **apenas 2 scripts SQL** para gerenciar o banco:

| Arquivo | Descrição |
|---------|-----------|
| `database_create.sql` | Cria todas as tabelas, indexes, RLS policies e storage buckets |
| `database_drop.sql` | Remove tudo (use para reset completo) |

### Tabelas principais

- `professionals` — Perfis dos profissionais
- `clients` — Dados dos clientes
- `services` — Serviços oferecidos
- `service_categories` — Categorias de serviços
- `availability` — Horários disponíveis
- `appointments` — Agendamentos
- `blocked_dates` — Datas bloqueadas
- `teams` — Equipes
- `team_members` — Membros das equipes
- `reviews` — Avaliações

---

## 📧 E-mails (Resend)

O Bokkai envia e-mails para:

- ✅ **Confirmação de agendamento** — Com arquivo .ics para o calendário
- ✅ **Novo agendamento** — Notifica o profissional
- ✅ **Cancelamento** — Informa o cliente

Se `RESEND_API_KEY` não estiver configurada, os e-mails são silenciosamente desabilitados.

---

## 👥 Equipes

Profissionais podem criar equipes para colaboração:

1. Crie uma equipe em `/dashboard/team`
2. Convide membros por e-mail
3. Membros aceitam o convite
4. A página pública da equipe (`/nome-da-equipe`) mostra todos os membros

---

## 🛣️ Roadmap

### v1 — MVP ✅
- [x] Setup do projeto
- [x] Autenticação
- [x] Onboarding do profissional
- [x] CRUD de serviços
- [x] Configuração de disponibilidade
- [x] Página pública de agendamento
- [x] Criação de agendamentos
- [x] Notificações por e-mail

### v2 — Em desenvolvimento 🚧
- [x] Sistema de avaliações
- [x] Categorias de serviços
- [x] Equipes
- [ ] Dashboard analytics
- [ ] Histórico do cliente

### v3 — Futuro 🔮
- [ ] Pagamentos (Stripe/Pix)
- [ ] Planos premium
- [ ] PWA / App mobile
- [ ] Multi-idioma

---

## 📄 Licença

MIT © [Gabriel Ribeiro](https://github.com/gabrielgribeiro)
