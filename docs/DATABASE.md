# Database

> Version: 1.0.0
> Engine: PostgreSQL 17 · ORM: Prisma 7

Skema lengkap ada di [`backend/prisma/schema.prisma`](../backend/prisma/schema.prisma). Semua tabel memakai UUID sebagai primary key, `createdAt`/`updatedAt`, dan `deletedAt` (soft delete) pada entitas user-facing.

---

## Entity Groups

### 1. Identity & Auth (dikelola Better Auth)

| Model | Keterangan |
|---|---|
| `User` | Akun pengguna. Field tambahan: `role` (RBAC), `banned`, `banReason`, `deletedAt` |
| `Session` | Session aktif (token unik, IP, user agent) — mendukung device management |
| `Account` | Kredensial per provider (email/password hash, Discord/Google/GitHub OAuth token) |
| `Verification` | Token verifikasi email & reset password |

### 2. Roblox

| Model | Keterangan |
|---|---|
| `RobloxAccount` | Koneksi Open Cloud per user: `encryptedApiKey` (AES-256-GCM), `universeId`, `creatorType` (USER/GROUP), `creatorId`, `isActive`, `lastValidatedAt` |

### 3. Audio Pipeline

| Model | Keterangan |
|---|---|
| `AudioFile` | Aset audio: metadata (title, description, tags, genre), `source` (YOUTUBE/SOUNDCLOUD/DIRECT_URL/LOCAL_UPLOAD), `storageKey` (R2), format, ukuran, durasi, `status` (PENDING→DOWNLOADING→PROCESSING→READY/FAILED), `isFavorite`, `folder` |
| `ConversionJob` | Job konversi FFmpeg: target format, bitrate, sample rate, speed, volume, channels + status & error |
| `UploadJob` | Job upload ke Roblox: prioritas, attempts, `robloxAssetId`, `robloxOperationId`, `moderationStatus` (UNKNOWN/PENDING/APPROVED/REJECTED/DELETED/APPEALED), jadwal |

### 4. Billing

| Model | Keterangan |
|---|---|
| `Subscription` | Plan (FREE/BASIC/PRO/ENTERPRISE), status, provider (STRIPE/MIDTRANS/MANUAL), periode berjalan |
| `Payment` | Transaksi: amount, currency, status, `externalId` gateway, `invoiceNumber` unik |

### 5. Platform

| Model | Keterangan |
|---|---|
| `Notification` | Notifikasi per user per channel (IN_APP/EMAIL/DISCORD/BROWSER), `readAt` |
| `ApiKey` | API key publik user: `keyHash` (tidak pernah plaintext), `prefix` untuk display, expiry & revocation |
| `UserSettings` | Preferensi 1-1 dengan User: bahasa, tema, timezone, default upload (format/bitrate/sample rate), toggle notifikasi, Discord webhook |
| `ActivityLog` | Aktivitas user (untuk Recent Activity di dashboard) |
| `AuditLog` | Jejak aksi admin/moderator (compliance) |

---

## Relasi Utama

```
User 1─┬─n Session
       ├─n Account
       ├─n RobloxAccount ──1─n UploadJob
       ├─n AudioFile ─┬─n ConversionJob
       │              └─n UploadJob
       ├─n Subscription ──1─n Payment
       ├─n Notification
       ├─n ApiKey
       ├─1 UserSettings
       ├─n ActivityLog
       └─n AuditLog (sebagai actor)
```

## Enums

| Enum | Nilai |
|---|---|
| `Role` | GUEST, MEMBER, PREMIUM, MODERATOR, ADMIN, SUPER_ADMIN |
| `CreatorType` | USER, GROUP |
| `AudioSource` | YOUTUBE, SOUNDCLOUD, DIRECT_URL, LOCAL_UPLOAD |
| `AudioFormat` | MP3, WAV, OGG, FLAC |
| `AudioFileStatus` | PENDING, DOWNLOADING, PROCESSING, READY, FAILED |
| `JobStatus` | QUEUED, PROCESSING, COMPLETED, FAILED, CANCELLED |
| `ModerationStatus` | UNKNOWN, PENDING, APPROVED, REJECTED, DELETED, APPEALED |
| `Plan` | FREE, BASIC, PRO, ENTERPRISE |
| `SubscriptionStatus` | ACTIVE, PAST_DUE, CANCELLED, EXPIRED |
| `PaymentProvider` | STRIPE, MIDTRANS, MANUAL |
| `PaymentStatus` | PENDING, PAID, FAILED, REFUNDED, EXPIRED |
| `NotificationChannel` | IN_APP, EMAIL, DISCORD, BROWSER |

## Indexing Strategy

- Foreign key + kolom filter yang sering dipakai bersama: `UploadJob(userId, status)`, `AudioFile(userId, status)`, `ConversionJob(userId, status)`
- Kolom polling: `UploadJob(moderationStatus)`
- Notifikasi belum dibaca: `Notification(userId, readAt)`
- Log kronologis: `ActivityLog(userId, createdAt)`, `AuditLog(actorId, createdAt)`

## Konvensi

1. **Soft delete** — jangan pernah `DELETE` baris user-facing; set `deletedAt` dan filter `deletedAt: null` di setiap query.
2. **Secrets** — API key Roblox disimpan terenkripsi (AES-256-GCM, format `iv:tag:ciphertext`); API key AudioHub disimpan sebagai hash.
3. **Transaksi** — operasi multi-tabel (mis. buat AudioFile + ConversionJob) wajib memakai `prisma.$transaction`.
4. **Migrasi** — hanya lewat `pnpm prisma:migrate` (Prisma Migrate); tidak ada perubahan skema manual di database.

## Perintah

```bash
cd backend
pnpm prisma:generate   # generate client ke src/generated/prisma
pnpm prisma:migrate    # buat & jalankan migrasi (dev)
pnpm prisma:deploy     # jalankan migrasi (production)
pnpm prisma:studio     # GUI browser data
```
