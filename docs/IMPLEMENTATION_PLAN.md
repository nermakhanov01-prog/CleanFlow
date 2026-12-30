# Implementation Plan

Канонический workspace: `/Users/a/Developer/Projects/CleanFlow`.

Stage 1: **NOT STARTED**. Начинать только после отдельного разрешения.

Нумерация Stage совпадает с Master Technical Specification. Duration Engine остаётся Stage 9. Theme Management — только Stage 8.

## Stage 0 / 0.1
Закрыты инфраструктурный и архитектурный gates в объёме документов. Git commit BLOCKED без identity.

## MVP-A

| Stage | Содержание | Статус |
|---|---|---|
| 1 | Каркас, Docker digest pin, schema MVP-A, MobileProfileLayout | NOT STARTED |
| 2 | ProfileHeader, HeroOffer. ThemeToggle только placeholder | NOT STARTED |
| 3 | Contact buttons, WhatsApp/Telegram | NOT STARTED |
| 4 | Catalog + portfolio from DB | NOT STARTED |
| 5 | Pricing Engine + quotes API | NOT STARTED |
| 6 | Calculator wizard | NOT STARTED |
| 7 | Lead capture + min admin leads | NOT STARTED |
| 8 | Theme Management: provider, persistence, FOUC | NOT STARTED |
| 9 | Duration Engine, estimate in Quote | NOT STARTED |

Stage 6 до Stage 9 может вернуть Quote без duration; показ ориентира длительности закрывается на Stage 9. Это не перенос Duration Engine.

## MVP-B
Stage 10+ scheduling, orders, employees, cleaner, checklists, photos. Public POST `/orders` только здесь.

## MVP-C
Recurring, payments, QC, analytics, compensation.

## Вне MVP
Бухгалтерия, банковские автосписания, постоянный GPS, ИИ-оценка качества.
