# AudioHub

AudioHub adalah platform SaaS untuk mengunduh, mengonversi, mengedit, dan mengunggah audio ke Roblox menggunakan Roblox Open Cloud API — lengkap dengan monitoring moderasi, multi-akun Roblox, antrean upload massal, dan sistem langganan.

Dokumen produk lengkap ada di [`docs/PRD.md`](docs/PRD.md), daftar fitur di [`docs/FEATURES.MD`](docs/FEATURES.MD), dan detail stack di [`docs/Tech_Stack.md`](docs/Tech_Stack.md).

---

## Struktur Repository

```
WebConverterAudioRoblox/
├── frontend/          # Next.js 16 (App Router) — deploy ke Vercel
├── backend/           # NestJS API + BullMQ workers — deploy ke VPS (Docker)
├── docker/            # Docker Compose (dev & prod) + Dockerfile backend
├── docs/              # PRD, arsitektur, database, fitur, tech stack
└── scripts/           # Utility scripts
```

## Tech Stack

| Layer | Teknologi |
|---|---|
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS v4, shadcn/ui |
| State & Data | TanStack Query, Zustand, React Hook Form, Zod |
| Backend | NestJS 11, Prisma 7, PostgreSQL 17, Redis, BullMQ |
| Auth | Better Auth (email/password + Discord/Google/GitHub OAuth) |
| Storage | Cloudflare R2 (S3-compatible) |
| Audio | FFmpeg, yt-dlp |
| Observability | Pino, Swagger/OpenAPI |

## Prasyarat

- Node.js ≥ 22
- pnpm ≥ 9 (`npm i -g pnpm`)
- Docker Desktop (untuk PostgreSQL + Redis lokal)

## Menjalankan Secara Lokal

### 1. Jalankan infrastruktur (PostgreSQL + Redis)

```bash
docker compose -f docker/docker-compose.dev.yml up -d
```

### 2. Backend (port 4000)

```bash
cd backend
cp .env.example .env        # sesuaikan bila perlu
pnpm install
pnpm prisma:generate
pnpm prisma:migrate         # jalankan migrasi ke PostgreSQL lokal
pnpm start:dev
```

- API: http://localhost:4000/api/v1
- Swagger docs: http://localhost:4000/api/docs
- Health check: http://localhost:4000/api/v1/health

### 3. Frontend (port 3000)

```bash
cd frontend
cp .env.example .env.local
pnpm install
pnpm dev
```

Buka http://localhost:3000

## Dokumentasi

| Dokumen | Isi |
|---|---|
| [docs/PRD.md](docs/PRD.md) | Product Requirements Document |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Arsitektur sistem & keputusan desain |
| [docs/DATABASE.md](docs/DATABASE.md) | Skema database & relasi |
| [docs/FEATURES.MD](docs/FEATURES.MD) | Daftar fitur |
| [docs/Tech_Stack.md](docs/Tech_Stack.md) | Detail teknologi |

## Deployment

- **Frontend** → Vercel (root: `frontend/`)
- **Backend** → VPS via Docker: `docker compose -f docker/docker-compose.prod.yml up -d --build`
