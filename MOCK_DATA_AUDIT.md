# Mock Data Audit (`MOCK_DATA_AUDIT.md`)

This document audits all occurrences of mock, sample, or static data across the frontend codebase (`lib/mock-data.ts`) to classify items into **Static UI Data** (retained for UI configuration) vs **Real Application Data** (fully replaced with backend API communication).

---

## Data Classification Audit

| Location / File Symbol | Data Description | Classification | Action Taken | Reason |
| :--- | :--- | :---: | :---: | :--- |
| `lib/mock-data.ts` (`USERS`) | Mock user array | `REPLACED` | Detached from pages | User data fetched from `/api/auth/me`, `/api/users/:id`, `/api/users/leaderboard` |
| `lib/mock-data.ts` (`PROJECTS`) | Mock project array | `REPLACED` | Detached from pages | Projects fetched live from `/api/projects` & `/api/dashboard/summary` |
| `lib/mock-data.ts` (`TASKS`) | Mock task array | `REPLACED` | Detached from pages | Tasks fetched live from `/api/tasks` & `/api/dashboard/summary` |
| `lib/mock-data.ts` (`REQUESTS`) | Mock request array | `REPLACED` | Detached from pages | Requests fetched live from `/api/requests` |
| `lib/mock-data.ts` (`NOTIFICATIONS`)| Mock notification array | `REPLACED` | Detached from pages | Notifications fetched live from `/api/notifications` |
| `lib/mock-data.ts` (`MESSAGES`) | Mock chat message array | `REPLACED` | Detached from pages | Messages fetched live from `/api/chat/channels/:id/messages` |
| `lib/mock-data.ts` (`POINT_HISTORY`) | Mock point history array | `REPLACED` | Detached from pages | Point history fetched live from `/api/users/:id` |
| `lib/mock-data.ts` (`ADMIN_STATS`)| Mock admin stats object | `REPLACED` | Detached from pages | Admin stats fetched live from `/api/admin/stats` |
| `lib/mock-data.ts` (`getInitials`) | User initials helper function | `STATIC UI DATA` | **RETAINED** | Pure formatting utility for avatar fallback UI rendering |
| `lib/mock-data.ts` (`getAvatarColor`)| Avatar color helper function | `STATIC UI DATA` | **RETAINED** | Pure styling utility for avatar background color assignment |
| `lib/mock-data.ts` (TypeScript interfaces: `User`, `Project`, `Task`, `Request`, `Notification`, `Message`, `PointHistory`) | TypeScript type definitions | `STATIC UI DATA` | **RETAINED** | Essential frontend type contracts matching Flask response JSON schemas |

---

## Audit Summary

- **Mock Application Data Replaced**: 8 / 8 datasets (100% replaced with Flask REST API communication)
- **Static UI Formatting Utilities Retained**: `getInitials()`, `getAvatarColor()`, TypeScript interfaces.
- **Mock Data Leakage**: **0%** mock application data is served to end users.
