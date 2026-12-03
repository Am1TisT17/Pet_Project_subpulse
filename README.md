# SubPulse

Мультивалютный SaaS-трекер подписок и регулярных трат с аналитикой, кэшированием курсов валют в Redis, автоматическими напоминаниями в Telegram и изолированным 1-Click Demo входом.

## Архитектура

```
Browser (React 18 + TypeScript + Tailwind CSS + Recharts)
        │
        ▼  Same-Origin (:80)
Nginx Reverse Proxy
  ├── /       -> Frontend Static Bundle
  └── /api/*  -> Spring Boot 3.4 Backend (:8080)
                    ├── PostgreSQL 16 (Flyway migrations, JPA)
                    ├── Redis 7 (24h FX rates cache, Telegram link tokens)
                    ├── @Scheduled Workers (09:00 billing alerts, FX sync, demo cleanup)
                    └── External APIs (Telegram Bot API, open.er-api.com)
```

## Ключевые возможности

* **Безопасная JWT-авторизация:** Access-токен (15 мин) и Refresh-токен (7 дней) в `HttpOnly`, `SameSite=Lax` cookies, SHA-256 хэширование refresh-токенов в PostgreSQL, ротация и защита от повторного использования (replay detection).
* **Демо-вход в 1 клик (`POST /api/v1/auth/demo`):** создаёт изолированный временный аккаунт с предзаполненными мультивалютными подписками (`USD`, `EUR`, `KZT`, `RUB`) и категориями; ночной планировщик удаляет демо-аккаунты старше 24 часов.
* **Конвертация валют и Redis-кэш:** курсы валют запрашиваются с внешнего FX API, кэшируются в Redis на 24 часа и используются для пересчёта всей аналитики в выбранную пользователем валюту.
* **Умная аналитика:** нормализация циклов (`WEEKLY`, `MONTHLY`, `QUARTERLY`, `YEARLY`), годовой прогноз, ближайшие списания за 7 дней, прогресс по месячным лимитам категорий и динамика за 6 месяцев.
* **Telegram-уведомления:** привязка аккаунта через одноразовый 10-минутный код в Redis (`/start <code>`), ежедневный планировщик в `09:00` и идемпотентный лог в `notifications_log`.

## Технологический стек

* **Backend:** Java 21, Spring Boot 3.4.3, Spring Security 6, JJWT 0.12.6, Spring Data JPA, Flyway, PostgreSQL 16, Redis 7
* **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, TanStack Query v5, Axios, Recharts, Lucide
* **Инфраструктура:** Docker, Docker Compose, Nginx

## Быстрый запуск (Docker Compose)

1. Скопируйте `.env.example` в `.env` и при необходимости укажите `TELEGRAM_BOT_TOKEN` и `TELEGRAM_BOT_USERNAME`:
   ```bash
   cp .env.example .env
   ```
2. Поднимите весь стек одной командой:
   ```bash
   docker compose up --build -d
   ```
   docker compose down
   
3. Откройте в браузере:
   * Приложение: `http://localhost`
   * Проверка состояния API: `http://localhost/api/v1/health`

## Локальный запуск для разработки

1. Запустите только базу данных и Redis:
   ```bash
   docker compose up -d postgres redis
   ```
2. Запустите бэкенд:
   ```bash
   cd backend
   ./mvnw spring-boot:run
   ```
3. Запустите фронтенд (в отдельном терминале):
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   Фронтенд откроется на `http://localhost:5173` и будет проксировать `/api/*` на `http://localhost:8080`.
