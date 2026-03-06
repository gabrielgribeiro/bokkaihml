# Bokkai

Agendamento online para micro empreendedores. Seus clientes agendam sozinhos, 24h por dia. Você só confirma e atende.

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS + shadcn/ui
- **Database**: Supabase (PostgreSQL)
- **Auth**: Supabase Auth
- **Email**: Resend + React Email

## Getting Started

### Prerequisites

- Node.js 18.17+
- npm or yarn
- Supabase account
- Resend account (optional, for email notifications)

### Installation

1. Clone the repository:
```bash
git clone https://github.com/your-org/bokkai.git
cd bokkai
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.local.example .env.local
```

Edit `.env.local` with your Supabase credentials and (optionally) Resend API key.

4. Set up the database:
   - Create a new Supabase project
   - Run the SQL from `supabase/schema.sql` in the Supabase SQL editor

5. Run the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser.

## Email Notifications (Resend)

Bokkai sends transactional emails for:
- **Booking confirmation** — sent to the client with a `.ics` calendar attachment
- **New booking notification** — sent to the professional when a client books
- **Cancellation** — sent to the client when the professional cancels

### Setup

1. Create a free account at [resend.com](https://resend.com)
2. Get your API key
3. Add to your `.env.local`:
```
RESEND_API_KEY=re_xxxxxxxxxxxx
```

If `RESEND_API_KEY` is not set, emails are silently disabled — nothing breaks.

The sender address defaults to `onboarding@resend.dev` (Resend's shared domain, great for development). For production, add and verify your own domain in Resend and update `FROM_ADDRESS` in `src/lib/email.ts`.

## Teams

Professionals can collaborate by creating a **team**. A team has a unique slug that clients can use to book with any member.

### How it works

1. A professional creates a team at `/dashboard/team`
2. They invite other professionals by email
3. Invitees accept via their own `/dashboard/team` page
4. The team's public slug (e.g. `/studio-silva`) shows all members for clients to choose from

## Project Structure

```
src/
├── app/
│   ├── (auth)/
│   │   ├── login/       # Login page
│   │   └── register/    # Registration page
│   ├── dashboard/       # Professional dashboard
│   │   ├── services/    # Service management
│   │   ├── availability/ # Availability settings
│   │   └── settings/    # Business settings
│   ├── [slug]/          # Public booking page
│   └── api/
│       └── health/      # Health check endpoint
├── lib/
│   ├── supabase/        # Supabase client utilities
│   ├── utils.ts         # Utility functions
│   └── constants.ts     # App constants
└── types/
    └── index.ts         # TypeScript interfaces
```

## Features

- 📅 Online booking system
- 👔 Professional dashboard
- 🔐 Authentication with Supabase
- 📱 Responsive design
- 🎨 Custom branding
- 📧 E-mail notifications (booking, cancellation) with `.ics` attachment
- 👥 Team management (multi-professional bookings)
- 💬 WhatsApp reminder links

## Roadmap

### v1 — MVP
- [x] Project setup (Next.js 15, TypeScript, Tailwind, shadcn/ui)
- [x] Database schema (Supabase / PostgreSQL)
- [x] Landing page
- [ ] Authentication (sign up, login, logout)
- [ ] Professional onboarding flow
- [ ] Services CRUD
- [ ] Availability management
- [ ] Public booking page (`/[slug]`)
- [ ] Appointment creation

### v2 — Core Features
- [ ] Email notifications (booking confirmation, reminders)
- [ ] Appointment cancellation with policy enforcement
- [ ] Client history
- [ ] Dashboard analytics (appointments today/week, revenue)
- [ ] Blocked dates management

### v3 — Growth
- [ ] Payment integration (Stripe / Pix)
- [ ] Premium plans
- [ ] Multi-language support
- [ ] PWA / mobile app

## License

MIT
