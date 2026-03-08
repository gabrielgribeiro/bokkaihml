<div align="center">
  <h1>📅 Bokkai</h1>
  <p><strong>Agendamento online para micro empreendedores</strong></p>
  <p>Seus clientes agendam sozinhos, 24h por dia. Você só confirma e atende.</p>
  
  <br />
  
  ![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)
  ![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
  ![Tailwind](https://img.shields.io/badge/Tailwind-3.4-38bdf8?logo=tailwindcss)
  ![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ecf8e?logo=supabase)
</div>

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
