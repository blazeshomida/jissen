# 0001 — Clients: web-first, Expo later

**Status:** accepted, December 19, 2026

## Decision

Build the web client, including the pro tools, as `clients/web` with React, Vite+, TanStack Router, Tailwind CSS and shadcn/ui on Base UI, carrying over the toolchain from UI Lab. Add an Expo app in `clients/native` later for mobile monitoring and account actions.

## Reasons

- The planned pro tools are DOM-only: node editors (React Flow), shadcn/Base UI, DOM chart libraries, virtualized data grids, resizable and docked panels, and code editors. Under Expo they would live in web-only islands and need WebViews or rebuilds on native.
- Expo Router's web modals are custom work as of SDK 58, so the hard parts of the shell (overlays, browser history, focus) would not get easier.
- The UI Lab toolchain is already proven with strict TypeScript, linting, tests and CI.

## Consequences

- Web-first is about platform, not screen size: the web client is designed mobile-first and scales up to desktop.

- Web and native UI are separate implementations. They share design intent and plain TypeScript: app registry, domain types, validation and the API client.
- Shared modules must not import TanStack Router or the DOM.
