# Rider's Peak · Dealer Management

A responsive React implementation of the Rider's Peak dealer-system design. It covers every screen in the supplied design set — overview, unit sales, parts and transfers, service, customers, finance, analytics and administration — with working navigation, filters, sorting, forms, validation, modals, notifications, a command search and a workspace that persists in the browser.

## Stack

- **React 19** + **Vite 6**
- **Tailwind CSS 4** (`@tailwindcss/vite`)
- **React Router 7**
- **Lucide React** icons
- **Inter Variable** via `@fontsource-variable/inter`

## Run locally

```bash
npm install
npm run dev
```

Open the printed local URL (default `http://localhost:5173`).

> On Windows PowerShell, if script execution is restricted, use `npm.cmd install` and `npm.cmd run dev`.

### Production build

```bash
npm run build
npm run preview
```

The production bundle is written to `dist/`.

> This project pins Rollup to the WebAssembly build (`@rollup/wasm-node`) through `package.json` overrides because the native Rollup binary can be blocked by application-control policies on some Windows machines. On unrestricted machines you can remove the `overrides` block and the `@rollup/wasm-node` dev dependency to use the native binary instead.

## Pages and routes

| Screen | Route |
| --- | --- |
| Overview | `/` |
| Unit inventory | `/units` |
| Reserve a unit | `/units/reserve` |
| Reservation confirmed | `/units/reserve/confirmed` |
| Parts & inventory | `/parts` |
| Request a branch transfer | `/parts/transfer` |
| Transfer requested | `/parts/transfer/submitted` |
| Service board | `/service` |
| Job order | `/service/jobs/:jobId` |
| Customers | `/customers` |
| Customer profile | `/customers/:customerId` |
| Finance | `/finance` |
| Invoice | `/finance/invoices/:invoiceId` |
| Analytics | `/analytics` |
| Administration | `/administration` |

A catch-all 404 screen handles unknown routes.

## What works

- **Global branch switcher** in the top bar filters units, parts, service, customers and finance, with a confirmation toast.
- **Command search** with `Ctrl+K` (`Cmd+K` on macOS) or the top-bar search button: jump to pages, units, customers, invoices, job orders and parts. Arrow keys navigate, Enter opens.
- **Notifications** in the top bar show the latest workspace activity, an unread indicator and a shortcut to the audit trail.
- **Local persistence**: branch selection, units, reservations, transfers, invoices and audit activity are written to `localStorage` on every change, so refreshing or reopening the browser keeps your work. The working copy is stored on this device only.
- **Search, filters and sortable table headers** across units, parts and customers.
- **Reservation flow**: pick an available unit → prefilled customer/unit details → validation → confirm → success screen. The unit becomes reserved and the reservation appears in customer history.
- **Branch transfer flow**: validation for quantity, route and reason → submit → success timeline. Stock is deliberately unchanged until dispatch/receiving, matching the design note.
- **Job orders**: status strip, work/parts table, release checklist, payment modal (Cash, GCash, Maya, Card). Recording a payment marks the linked invoice paid and logs the activity.
- **Customers**: directory search/filter, hover-revealed “View profile”, profile history, follow-up and consent details.
- **Finance and invoice**: invoice list, receivables aging and a printable-style sales invoice with VAT breakdown.
- **Analytics and administration**: success targets, branch margin/utilization bars, access roles, integration health, backup posture, live save status and a live audit trail.
- **Feedback**: toast notifications with auto-dismiss, modal Escape/backdrop close, empty states and inline validation.
- **Responsive**: desktop sidebar, mobile drawer, wrapping grids, and horizontally scrollable wide tables on small screens. The document title follows the active screen.

## Workspace data

All names, vehicles, invoices and activity are fictional seed data (`src/data/seed.js`). The app has no external backend: changes are saved to `localStorage` under `riders-peak.workspace.v1`, so a refresh preserves reservations, transfers, payments and the audit trail on that device. Use **Administration → Reset workspace** (click twice to confirm) to restore the seed dataset.

Useful starting points:

- Unit **Urban 155 · Black** (`/units`) is the example reservation flow.
- **Engine oil 10W-40 · OIL-1040** is the low-stock part transfer example.
- **JO-2026-1108** is the featured ready-for-release job, linked to **INV-2026-0842**.
- Invoice **INV-2026-0842** is initially unpaid; record a payment from the job order to see the state change across job, invoice, finance and audit views.

## Project structure

```
src/
  components/
    layout/      Sidebar, Topbar, BranchSelect, Notifications, CommandPalette,
                 PageFooter, AppShell
    ui/          Button, Badge, Card, StatCard, PageHeader, Table, Toolbar,
                 Modal, ToastStack, EmptyState, ProgressBar, DateTimeField
  context/       DealerContext — shared workspace state, persistence, actions,
                 toasts, audit log
  data/          seed.js — branches, units, parts, jobs, invoices, roles, targets
  lib/           format.js — peso/number/date/class helpers
                 storage.js — localStorage snapshot helpers
  pages/         One component per designed screen
  App.jsx        Route table
  index.css      Theme tokens and reusable field/card/table/table animation styles
```

## Notes

- Tax, discount and payment handling are demonstrative only; no live payment gateway is contacted.
- Personal details shown are fictional.
- Data lives in this browser only. It is not shared between devices or users, and clearing site data removes it.
