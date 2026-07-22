# Architecture

> Version: 1.0.0
> Status: Living Document

Dokumen ini menjelaskan arsitektur AudioHub sebagaimana ter-implementasi di repository ini, beserta keputusan desain utamanya.

---

## High-Level Overview

```
                       Browser
                          │
          ┌───────────────┴───────────────┐
          │                               │
   Next.js Frontend  ── cookies ──▶  NestJS Backend
   (Vercel)                         (VPS / Docker)
                                          │
                    ┌─────────────────────┼─────────────────────┐
                    │                     │                     │
               PostgreSQL              Redis                Cloudflare R2
               (Prisma 7)          (BullMQ Queues)         (Object Storage)
                                          │
                                    BullMQ Workers
                                          │
                              ┌───────────┴───────────┐
                              │                       │
                        FFmpeg / yt-dlp      Roblox Open Cloud API
```

- **Frontend** hanya berbicara ke backend melalui satu API layer (`src/lib/api/http.ts`) — tidak pernah `fetch` langsung dari komponen UI.
- **Backend** adalah satu aplikasi NestJS yang juga menjalankan BullMQ worker (processor). Jika beban meningkat, processor dapat dipisah menjadi proses worker tersendiri tanpa mengubah kode queue.
- **Autentikasi** ditangani Better Auth yang di-mount langsung di Express (sebelum router Nest), dengan session cookie `HttpOnly` yang dibaca frontend lewat `credentials: 'include'`.

---

## Frontend (`frontend/`)

### Prinsip

1. **Server Components secara default** — `"use client"` hanya pada komponen yang butuh interaksi (form, sidebar, menu, chart).
2. **Feature-based architecture** — kode dikelompokkan per fitur di `src/features/<feature>/` (components, hooks, services, schemas, types), bukan per jenis file.
3. **Satu API layer** — semua request lewat `apiFetch<T>()` yang menangani base URL, cookie, envelope parsing, dan `ApiError`.
4. **Server state = TanStack Query, global UI state = Zustand, form = React Hook Form + Zod.**

### Struktur

```
frontend/src/
├── app/                    # App Router
│   ├── (marketing)/        # Landing page (public)
│   ├── (auth)/             # /login, /register — layout card terpusat
│   └── (dashboard)/        # /dashboard/* — sidebar layout, protected
├── components/
│   ├── ui/                 # shadcn/ui primitives (generated)
│   ├── dashboard/          # app-sidebar, dsb.
│   └── shared/             # page-header, empty-state, dsb.
├── features/
│   ├── authentication/     # auth-client, schemas, login/register forms
│   └── dashboard/          # hooks + services + types dashboard
├── lib/
│   ├── api/                # http.ts (apiFetch, ApiError), query-keys.ts
│   └── env.ts              # Zod-validated public env
├── providers/              # theme, query, app-providers
├── constants/              # app.ts (APP_NAME, nav items)
├── types/                  # api.ts (ApiSuccess, ApiFailure, Paginated)
└── middleware.ts           # route protection via session cookie
```

### Route Protection

`middleware.ts` memeriksa cookie `better-auth.session_token` untuk `/dashboard/*` dan redirect ke `/login?redirect=...` bila absen. Verifikasi session sesungguhnya tetap terjadi di backend pada setiap API call — middleware hanya UX guard, bukan security boundary.

---

## Backend (`backend/`)

### Prinsip

1. **Modular by feature** — setiap domain adalah Nest module di `src/modules/` (health, dashboard, roblox-accounts, …). Infrastruktur lintas domain (prisma, redis, queue, storage, crypto, auth) adalah global module tersendiri.
2. **Envelope respons konsisten** — sukses `{ success: true, data }`, gagal `{ success: false, error: { code, message } }`. Diterapkan oleh `TransformInterceptor` + `AllExceptionsFilter`, sehingga controller cukup me-return data mentah.
3. **Fail-fast env** — seluruh environment divalidasi Zod saat bootstrap (`src/config/env.ts`); aplikasi menolak start bila env tidak valid.
4. **Error tidak pernah bocor** — 500 selalu dikembalikan sebagai pesan generik; detail hanya masuk log Pino.

### Struktur

```
backend/src/
├── config/                 # env.ts (Zod) + registerAs per domain
├── common/                 # errors, filters, interceptors, pipes, pagination
├── prisma/                 # PrismaService (driver adapter pg)
├── redis/                  # shared ioredis client (REDIS_CLIENT token)
├── queue/                  # BullMQ root + queue names + processors
├── storage/                # Cloudflare R2 (S3 client, presigned URLs)
├── crypto/                 # AES-256-GCM untuk API key Roblox
├── auth/                   # Better Auth instance, guard, RBAC decorators
├── modules/
│   ├── health/             # /health, /health/ready
│   ├── dashboard/          # /dashboard/stats
│   └── roblox-accounts/    # CRUD referensi (pattern untuk fitur lain)
├── generated/prisma/       # Prisma client (gitignored)
└── main.ts
```

### Alur Request

```
Request
  → helmet / CORS / cookie-parser
  → Better Auth handler (/api/auth/*) — di-mount sebelum Nest
  → Nest router (prefix /api/v1)
      → ThrottlerGuard (rate limit global)
      → AuthGuard (session Better Auth) + RolesGuard (RBAC)
      → ZodValidationPipe (body/query)
      → Controller → Service → Prisma/Queue/Storage
  → TransformInterceptor (envelope sukses)
  → AllExceptionsFilter (envelope error)
```

### Keputusan Desain Penting

| Keputusan | Alasan |
|---|---|
| Better Auth di-mount di Express sebelum Nest (`toNodeHandler`) | Better Auth butuh raw body & routing sendiri di `/api/auth/*`; menghindari konflik dengan global prefix dan body parser Nest |
| Prisma 7 + driver adapter `@prisma/adapter-pg` | Cara resmi Prisma 7; client di-generate ke `src/generated/prisma` |
| API key Roblox dienkripsi AES-256-GCM sebelum disimpan | Kebutuhan PRD §18; kunci dari `ENCRYPTION_KEY` (32-byte hex) |
| Queue names terpusat di `queue.constants.ts` | Konversi, upload, moderation-check, notification, cleanup — satu sumber kebenaran untuk producer & worker |
| Storage service tetap boot tanpa kredensial R2 | Developer experience: app jalan lokal tanpa akun Cloudflare; method melempar `STORAGE_NOT_CONFIGURED` |
| Soft delete (`deletedAt`) pada entitas user-facing | Kebutuhan PRD; query selalu memfilter `deletedAt: null` |

---

## Queue & Background Jobs

Lima queue BullMQ (Redis):

| Queue | Tugas |
|---|---|
| `audio-conversion` | Konversi FFmpeg (format, bitrate, sample rate, speed, dll.) |
| `audio-upload` | Upload aset ke Roblox Open Cloud + retry/backoff |
| `moderation-check` | Polling status moderasi aset Roblox |
| `notification` | Kirim notifikasi (email, Discord webhook, browser) |
| `cleanup` | Hapus file temporer & data kedaluwarsa |

Pola: controller/service menambahkan job → processor (WorkerHost) mengeksekusi → status ditulis ke `ConversionJob`/`UploadJob` di PostgreSQL → frontend polling via TanStack Query.

---

## Keamanan

- Session cookie HttpOnly (Better Auth) + CSRF protection bawaan (trusted origins)
- Helmet + CORS ketat (`FRONTEND_URL` saja, credentials)
- Rate limiting global (@nestjs/throttler, konfigurasi via env)
- RBAC: enum `Role` (GUEST → SUPER_ADMIN) + `@Roles()` decorator + `RolesGuard`
- AES-256-GCM untuk secrets pihak ketiga (API key Roblox)
- Password hashing: scrypt (default Better Auth)
- Validasi input Zod di boundary API; output di-map ke response type (encryptedApiKey tidak pernah keluar)

---

## Deployment

- **Frontend** → Vercel, root `frontend/`, env `NEXT_PUBLIC_API_URL` menunjuk domain API.
- **Backend** → VPS: `docker/docker-compose.prod.yml` (postgres + redis + api). Image dibangun dari `docker/backend.Dockerfile` (multi-stage, runtime Alpine + ffmpeg + yt-dlp, non-root user).
- **Dev lokal** → `docker/docker-compose.dev.yml` hanya menjalankan postgres + redis; kedua app jalan via `pnpm dev` / `pnpm start:dev`.
