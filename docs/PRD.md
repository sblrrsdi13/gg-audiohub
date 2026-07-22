# Product Requirements Document (PRD)
## Project Name: GG AudioHub
**Version:** 1.0  
**Status:** Approved  
**Author:** Product Management Team  

---

### 1. Product Overview

#### Purpose
**AudioHub** adalah platform berbasis web yang memungkinkan pengguna mengunduh audio dari berbagai sumber, mengeditnya, kemudian mengunggahnya secara otomatis ke Roblox menggunakan *Roblox Open Cloud API*. 

Selain fungsi utama berupa *upload* audio, sistem juga menyediakan fitur monitoring moderasi, manajemen multi-akun Roblox, riwayat *upload*, analitik penggunaan, dan sistem langganan (manajemen *billing*).

---

### 2. Goals & Objectives

Target utama dari pengembangan AudioHub adalah:
* **Efisiensi Kecepatan:** Proses *upload* audio ke Roblox menjadi jauh lebih cepat.
* **Aksesibilitas Tinggi:** Pengguna tidak perlu membuka *Creator Hub* bawaan Roblox secara manual.
* **Automated Monitoring:** Menyediakan pemantauan status moderasi secara otomatis dan real-time.
* **Scalability:** Mendukung pengelolaan banyak akun Roblox (*multi-account support*) dalam satu dashboard.
* **User-Friendly:** Memiliki antarmuka yang modern, intuitif, dan mudah digunakan oleh pemula maupun profesional.

---

### 3. Target User Persona

1. **Roblox Developer**
   * *Kebutuhan:* Membuat game dan membutuhkan aset audio secara cepat dan terorganisir.
2. **Music Creator**
   * *Kebutuhan:* Mengunggah banyak *soundtrack* atau *scoring* ciptaan mereka sekaligus secara massal.
3. **Studio Roblox**
   * *Kebutuhan:* Mengelola ratusan hingga ribuan aset audio untuk berbagai proyek game skala besar.
4. **Community Manager**
   * *Kebutuhan:* Mengelola aset audio komunitas dan membagikannya ke berbagai pengembang terkait.

---

### 4. User Flow

Berikut adalah alur perjalanan pengguna (*User Journey*) di dalam platform:

```text
[Login / Registrasi]
        ↓
   [Dashboard]
        ↓
[Connect Roblox Account]
        ↓
[Input URL YouTube/SoundCloud / Upload File]
        ↓
  [Convert Audio]
        ↓
  [Edit Audio Tool]
        ↓
[Upload via Open Cloud API]
        ↓
[Track Moderation Status]
        ↓
[Finish / Asset Ready]
```

---

### 5. Core Modules

#### A. Authentication & Session
* Discord Login Integration
* Google Login Integration
* GitHub Login Integration
* Email & Password Login
* Two-Factor Authentication (2FA)
* Session Management (JWT, Refresh Token)

#### B. User Profile & Account
* Custom Avatar & Username Configuration
* Subscription Status Display
* Real-time API Usage Dashboard
* Storage Capacity Tracker (Used vs Remaining)
* Connected Roblox Accounts Management

#### C. Main Dashboard Widgets
* **Metrics Snapshot:** Total Upload, Upload Today, Pending, Accepted, Rejected, Failed.
* **System Operations:** Conversion Queue status, Remaining Quota tracker, Subscription Status card.
* **Activity Log:** Recent Activity stream.
* **Visual Charts:** 
  * Upload per Day (Line/Bar Chart)
  * Moderation Rate (Pie Chart)
  * Upload Success Rate (Gauge/Donut Chart)

---

### 6. Roblox Integration

* **Account Connection Input:**
  * API Key (Roblox Open Cloud)
  * Universe ID
  * Creator ID (Group or User)
* **Automated Validation:**
  * Check Permission Scopes
  * Check Expired/Token Validity
  * Check API Scope coverage
* **Multi-Account Support:** Kemampuan untuk menghubungkan dan berganti-ganti akun Roblox secara seamless.

---

### 7. Audio Downloader & Ingestion

| Status Support | Sumber Audio / Format |
| :--- | :--- |
| **Supported (✅)** | YouTube, SoundCloud, MP3 Upload, WAV Upload, FLAC Upload, OGG Upload |
| **Future Roadmap (⏳)** | Spotify, TikTok, Instagram, Dropbox, Google Drive, Direct URL |

---

### 8. Audio Converter & Processing

Sistem wajib mendukung konversi otomatis ke format standar Roblox dengan spesifikasi berikut:
* **Target Formats:** MP3, WAV, OGG
* **Sample Rate Options (Hz):** 22050, 32000, 44100, 48000
* **Bitrate Options (kbps):** 96, 128, 192, 256, 320

---

### 9. Audio Editor Features

Alat penyuntingan audio berbasis web internal (*built-in*) mencakup fungsi:
* Trim & Cut
* Fade In & Fade Out
* Normalize & Volume Adjustment
* Equalizer Essentials: Bass & Treble tuning
* Speed & Pitch Controls
* Reverse Audio Playback
* Advanced: Loop markers, Noise Reduction, Silence Removal
* Channel Configuration: Stereo & Mono conversions

---

### 10. Metadata & Asset Management

Setiap audio yang akan diunggah harus dapat dikonfigurasi metadatanya:
* **Fields:** Title, Description, Tags, Genre, Creator Name.
* **Visibility Settings:** Private (Hanya pemilik/Universe tertentu) atau Public (Tersedia di Marketplace Roblox).

---

### 11. Upload & Queue System

* **Queue Management:** Queue Upload, Batch Upload, Priority Upload.
* **Resilience:** Auto Retry on Failure, Retry Failed Manual, Resume/Pause/Cancel Upload options.
* **UX Feedback:** Real-time Upload Progress Bar & Estimated Time Remaining (ETA).

---

### 12. Moderation Monitor

Pelacakan status moderasi otomatis dari API Roblox:
* **Status States:** Pending, Approved, Rejected, Deleted, Appealed.
* **Mechanism:** Refresh otomatis secara berkala (*Background polling/Webhook*).
* **Notification Delivery:** Integrasi langsung ke Discord, Email, Browser Push, dan Custom Webhook.

---

### 13. Data Management & Utilities

#### Upload History & Logs
* Fitur pencarian (*Search*), Penyaringan (*Filter*), Pengurutan (*Sort*), dan *Pagination*.
* **Export Options:** CSV, Excel, PDF.

#### Queue Manager Tool
* Antarmuka *Drag & Drop Queue* untuk mengatur ulang prioritas antrean (*Reorder/Cancel/Retry*).

#### Batch Upload Constraints
* Mendukung unggahan massal sekaligus dalam kluster: **10, 50, 100, 500, hingga 1000 audio**.

#### Storage Architecture
* **Temporary Storage:** Untuk pemrosesan konversi dan editing.
* **Permanent Storage:** Menggunakan **Cloudflare R2** / **AWS S3 Compatible Storage** untuk pengarsipan.
* **Policy:** Opsi otomatis *Delete after upload* atau *Archive & Restore*.

---

### 14. Analytics & Reporting

Menampilkan metrik performa operasional:
* Total Upload & Average Upload Time
* Success Rate, Moderation Rate, & Rejected Rate
* Storage Usage & Bandwidth consumption
* Top Audio (paling sering digunakan/diunggah)
* Daily & Monthly Usage tracking

---

### 15. Notifications & Alerts

Pengiriman notifikasi multi-channel yang dapat dikonfigurasi pengguna melalui:
* Discord Bot / Webhook
* Telegram Bot
* Slack Integration
* Email Client
* Push Notification & Browser Notification native

---

### 16. Billing & Subscription Plans

* **Tiers:** Free, Basic, Pro, Enterprise.
* **Payment Gateways:** QRIS, Stripe, PayPal, Midtrans.
* **Features:** Automatic Invoice Generator, Coupon Code system, Referral program tracker.

---

### 17. Admin Panel

Halaman manajemen internal khusus untuk peran *Admin* dan *Super Admin*:
* Dashboard ringkasan platform global.
* Management Tools: Users, Subscriptions, Payments, Uploads, Moderation, Reports.
* System Tools: System Announcements, System Logs, Audit Logs.
* Moderation Actions: Ban User, Delete Upload, Broadcast Messages.

---

### 18. Security & System Integrity

* **Encryption:** AES-256 data encryption untuk API Keys Roblox, TLS/SSL untuk seluruh jaringan transport data.
* **Protection:** Rate Limiter, Captcha Protection, IP Blocking, API Encryption.
* **Auth Security:** JWT (JSON Web Tokens), Refresh Token lifecycle, Role-Based Access Control (RBAC), and granular Permission System.

---

### 19. Advanced Connectivity (API & Logs)

* **Extensibility:** REST API, GraphQL support, Webhook integration.
* **Documentation:** OpenAPI / Swagger Documentation, API Keys Management, Developer Rate Limits.
* **System Logging:** Pencatatan log terpisah untuk Login, Upload, Conversion, Payment, Subscription, API Access, dan Admin Action.

---

### 20. Workspace & File Manager

Fitur pengaturan berkas audio internal:
* Rename, Delete, Download, Duplicate, Move.
* Folder structuring & Categorization.
* Favorite marking & Secure asset sharing.

---

### 21. Global Controls

#### Search Engine
* Global Search bar di area dashboard.
* Search deep-dive khusus untuk Audio, User, Upload history, dan System Logs.

#### Platform Settings
* Preferences: Language selection, Dark/Light/System Theme toggle, Timezone synchronization.
* Automation Defaults: Pre-set Upload Default, Bitrate Default, Speed, Volume, dan Default Roblox Account.

#### Multi-Language Support
* English, Indonesia, Japanese, Chinese, Spanish.

---

### 22. User Roles & Permissions

Sistem otorisasi dibagi menjadi tingkatan berikut:
1. **Guest:** Hanya dapat melihat dokumentasi/landing page.
2. **Member:** Pengguna gratis dengan kuota terbatas.
3. **Premium:** Pengguna berbayar dengan kuota dan fitur penuh.
4. **Moderator:** Tim internal untuk meninjau laporan/aktivitas user.
5. **Admin:** Pengelola operasional harian sistem dan konfigurasi.
6. **Super Admin / Owner:** Pemilik sistem dengan hak akses mutlak (*root*).

---

### 23. Database Schema Entities

Entitas data utama yang akan dipetakan ke dalam PostgreSQL melalui Prisma ORM:
* Users & Sessions
* Subscriptions & Payments
* Audio Files & Conversion Jobs
* Upload Jobs & Roblox Accounts
* Notifications, Logs, & Audit Logs
* API Keys & User Settings

---

### 24. Tech Stack Specification

* **Frontend:** Next.js 16, React 19, TypeScript, Tailwind CSS, shadcn/ui, TanStack Query, Zustand, Framer Motion.
* **Backend:** NestJS, TypeScript, Prisma ORM, PostgreSQL, Redis, BullMQ.
* **Storage:** Cloudflare R2 / S3 Compatible Storage.
* **Queue Management:** Redis + BullMQ (Untuk antrean konversi dan unggahan massal).
* **Deployment & DevOps:** Docker, Nginx, Coolify, Railway, Vercel.

---

### 25. Future Roadmap

Rencana pengembangan strategis jangka panjang:
* AI Audio Enhancement & AI Noise Removal otomatis.
* Auto Audio Tagging & Smart Category Suggestion berbasis kecerdasan buatan.
* Audio Fingerprint Detection untuk mencegah plagiarisme aset.
* Duplicate Audio Detection untuk efisiensi ruang penyimpanan.
* Team Workspace & Shared Library untuk kolaborasi antar developer studio.
* Plugin Marketplace untuk ekosistem kustomisasi tambahan.
* Desktop Native Client (Windows / macOS) & Mobile Application (Android / iOS).