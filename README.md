# Bokkai

Agendamento online para micro empreendedores. Seus clientes agendam sozinhos, 24h por dia. Você só confirma e atende.

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS + shadcn/ui
- **Database**: Supabase (PostgreSQL)
- **Auth**: Supabase Auth

## Getting Started

### Prerequisites

- Node.js 18.17+
- npm or yarn
- Supabase account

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

Edit `.env.local` with your Supabase credentials.

4. Set up the database:
   - Create a new Supabase project
   - Run the SQL from `supabase/schema.sql` in the Supabase SQL editor

5. Run the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser.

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
