# Technology Stack

> Version: 1.0.0
> Status: Draft

---

# Overview

GG AudioHub dibangun menggunakan arsitektur modern yang memisahkan Frontend, Backend, Worker, dan Infrastructure. Seluruh project menggunakan TypeScript untuk menjaga konsistensi kode serta mempermudah maintenance.

---

# Architecture

```
                    Internet
                        │
                  Cloudflare CDN
                        │
                Nginx Reverse Proxy
                        │
         ┌──────────────┴──────────────┐
         │                             │
    Next.js Frontend             NestJS Backend
         │                             │
         └──────────────┬──────────────┘
                        │
                   PostgreSQL
                        │
                     Prisma ORM
                        │
                     Redis Queue
                        │
                  BullMQ Workers
                        │
      ┌─────────────────┴─────────────────┐
      │                                   │
   FFmpeg Engine                 Roblox Open Cloud API
      │
   Cloudflare R2
```

---

# Frontend

## Framework

- Next.js 16
- React 19
- TypeScript

## Styling

- Tailwind CSS v4
- shadcn/ui
- Radix UI
- Lucide Icons

## State Management

- Zustand

## Data Fetching

- TanStack Query

## Form Validation

- React Hook Form
- Zod

## Charts

- Recharts

## Animation

- Framer Motion

## Notifications

- Sonner

---

# Backend

## Framework

- NestJS

## Language

- TypeScript

## ORM

- Prisma ORM

## Validation

- Zod
- class-validator

## Authentication

- Better Auth / Auth.js
- JWT
- Refresh Token

## Authorization

- RBAC (Role-Based Access Control)

## API

- REST API

## Documentation

- Swagger / OpenAPI

---

# Database

## Database Engine

- PostgreSQL 17+

## ORM

- Prisma

## Migration

- Prisma Migrate

## Seed

- Prisma Seed

---

# Cache

- Redis

Digunakan untuk:

- Session Cache
- Upload Queue
- Rate Limiter
- Background Jobs

---

# Queue System

## Queue Engine

- BullMQ

Queue yang digunakan:

- Audio Conversion
- Audio Upload
- Moderation Checker
- Notification Queue
- Cleanup Queue

---

# Audio Processing

## Engine

- FFmpeg

Digunakan untuk:

- Convert Audio
- Normalize
- Amplify
- Trim
- Fade
- Speed
- Pitch
- Sample Rate
- Bitrate
- Mono / Stereo

---

# Downloader

## Engine

- yt-dlp

Supported:

- YouTube
- SoundCloud
- Direct URL

---

# Storage

## Object Storage

- Cloudflare R2

Digunakan untuk:

- Temporary Audio
- Converted Audio
- Export Files
- User Uploads

---

# Authentication

Supported Login:

- Discord OAuth
- Google OAuth
- GitHub OAuth
- Email & Password

Security:

- JWT
- Refresh Token
- HttpOnly Cookies
- CSRF Protection

---

# Roblox Integration

Official API:

- Roblox Open Cloud API

Digunakan untuk:

- Upload Audio
- Asset Monitoring
- Asset Information

---

# Payment

Indonesia

- Midtrans

Global

- Stripe

Methods:

- QRIS
- Credit Card
- Bank Transfer
- E-Wallet

---

# Email

Provider

- Resend

Fallback

- SMTP

Digunakan untuk:

- Verification
- Password Reset
- Notifications
- Billing

---

# Notification

- Browser Notification
- Email Notification
- Discord Webhook

---

# Monitoring

- Sentry
- Grafana
- Prometheus

Digunakan untuk:

- Error Tracking
- Server Metrics
- Performance Monitoring

---

# Logging

Logger

- Pino

Log Type

- API Logs
- Upload Logs
- Queue Logs
- Authentication Logs
- Payment Logs

---

# Security

Authentication

- JWT
- Refresh Token

Encryption

- AES-256

Transport

- HTTPS
- TLS 1.3

Protection

- Helmet
- CORS
- Rate Limiting
- CSRF
- XSS Protection

Password

- Argon2

---

# DevOps

Container

- Docker

Container Management

- Docker Compose

Deployment

- Coolify

Reverse Proxy

- Nginx

SSL

- Let's Encrypt

---

# CI/CD

Platform

- GitHub Actions

Pipeline

- Lint
- Test
- Build
- Docker Image
- Deploy

---

# Testing

Unit Test

- Vitest

Integration Test

- Supertest

E2E Test

- Playwright

---

# Code Quality

Lint

- ESLint

Formatting

- Prettier

Commit Convention

- Conventional Commits

Git Hooks

- Husky

---

# Development Tools

Package Manager

- pnpm

Version Control

- Git

Repository

- GitHub

IDE

- Visual Studio Code

---

# Project Structure

```
audiohub/

├── apps/
│   ├── web/                # Next.js Frontend
│   ├── api/                # NestJS Backend
│   └── worker/             # BullMQ Workers
│
├── packages/
│   ├── ui/
│   ├── config/
│   ├── types/
│   ├── utils/
│   └── shared/
│
├── prisma/
│
├── docker/
│
├── docs/
│
├── scripts/
│
└── package.json
```

---

# Environment

Development

- Local Docker

Staging

- VPS

Production

- Dedicated VPS / Cloud Server

---

# Browser Support

Desktop

- Chrome
- Edge
- Firefox
- Safari

Mobile

- Chrome Android
- Safari iOS

---

# Performance Targets

Frontend

- First Load < 2s
- Lighthouse > 90

Backend

- API Response < 300ms

Upload

- Queue Processing < 5s

Database

- Query < 100ms

---

# Future Stack

Planned

- GraphQL
- Kubernetes
- RabbitMQ
- Elasticsearch
- MinIO
- ClickHouse
- OpenTelemetry

---

# Technology Summary

| Layer | Technology |
|--------|------------|
| Frontend | Next.js 16 |
| UI | React 19 |
| Styling | Tailwind CSS v4 |
| Components | shadcn/ui |
| Backend | NestJS |
| Language | TypeScript |
| Database | PostgreSQL |
| ORM | Prisma |
| Cache | Redis |
| Queue | BullMQ |
| Audio Engine | FFmpeg |
| Downloader | yt-dlp |
| Storage | Cloudflare R2 |
| Authentication | Better Auth / Auth.js |
| Payment | Midtrans + Stripe |
| Email | Resend |
| Monitoring | Sentry |
| Reverse Proxy | Nginx |
| Deployment | Docker + Coolify |
| CI/CD | GitHub Actions |