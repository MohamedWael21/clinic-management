# Clinic Management System — Phased Execution Plan

This document breaks down the end-to-end implementation of the offline / LAN clinic management system across **Backend** (`NestJS 12` + `Prisma 8` + `PostgreSQL 17` in `server/`) and **Frontend** (`React 19` + `Vite 8` in `client/`), aligned with the schema in `server/src/prisma/contract.prisma`.

> **Requirements & User Stories Reference:** Full descriptions of every user story ID (`PAT-*`, `QUE-*`, `PAY-*`, `DOC-*`, `PRE-*`, `DDI-*`, `MED-*`, `SEC-*`), role permissions, and architecture constraints are documented in [`REQUIREMENTS.md`](./REQUIREMENTS.md).

Each phase delivers a complete vertical slice (backend API + frontend UI) that can be verified independently before moving to the next phase.

---

## Architecture & Security Guidelines

- **Offline / LAN First:**
  - Bind the NestJS HTTP server to `0.0.0.0` so Assistant and Doctor PCs on the clinic's local network can connect to the central server.
  - Serve the built React production bundle (`client/dist`) from the NestJS server so clinic workstations only open `http://<server-lan-ip>:3000`.
  - Keep all assets local (no external CDNs, fonts, or third-party drug APIs).
- **Strict Role-Based Access Control (RBAC):**
  - Enforce permissions on the backend via guards and explicit DTO/field projections — never rely on hiding UI screens alone.
  - **Assistant** accounts must receive `403 Forbidden` on all clinical, diagnosis, allergy/chronic condition, prescription, DDI, medical history, user management, and backup endpoints.
- **Schema Note (National ID):**
  - `patients.id` (UUID) is intentionally kept as the internal primary key for foreign key integrity, while `patients.national_id` (`CHAR(14)`, unique, 14-digit check constraint) serves as the clinic's unique patient national ID (required/validated according to clinic rules).

---

## Phase 0: Foundation, LAN Shell & Seed Data

**Goal:** Set up shared database access, validation, error handling, LAN-ready server config, offline React shell, and initial seed data.

### Backend (`server/`)
- [ ] Create a global `PrismaModule` wrapping `db` from `server/src/prisma/db.ts`.
- [ ] Configure environment loading/validation (`PORT`, `DATABASE_URL`, `JWT_SECRET`, `BACKUP_DIR`).
- [ ] Bind NestJS in `server/src/main.ts` to `0.0.0.0` and configure CORS for local dev.
- [ ] Add a global exception filter and `StandardSchemaValidationPipe` (Zod) in `server/src/common/`.
- [ ] Add a bootstrap/seed script that creates:
  - Initial `doctor` account (when `users` table is empty).
  - Default active `Service` items (e.g., `Consultation`).

### Frontend (`client/`)
- [ ] Set up client-side routing and an offline-safe styling/component foundation.
- [ ] Create a typed API client (`fetch` wrapper) with centralized `401` / `403` and error handling.
- [ ] Create the base application layout shell (sidebar, top bar, print stylesheet base).

### Verification
- Server starts on LAN IP, connects to PostgreSQL, seeds initial doctor & default service, and the React app communicates with a backend health endpoint.

---

## Phase 1: Authentication, RBAC & Staff Account Management

**User Stories:** `SEC-01`, `SEC-02`, `SEC-03`, `SEC-04`

### Backend (`server/`)
- [ ] `AuthModule`:
  - Password hashing (`argon2` or `bcrypt`).
  - `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`.
  - Reject deactivated accounts (`isActive = false`) on login and token/session validation.
- [ ] Global `AuthGuard` + `@Roles('doctor' | 'assistant')` `RolesGuard` in `server/src/common/guards/`.
- [ ] `UsersModule` (`@Roles('doctor')` only):
  - `POST /users` — create assistant accounts (enforcing `role = 'assistant'`).
  - `GET /users` — list staff accounts.
  - `PATCH /users/:id` — update full name, reset password, or activate/deactivate assistant accounts (block changing roles or deactivating self).
  - Record user-management actions in `audit_logs`.

### Frontend (`client/`)
- [ ] Login screen (`username` + `password`) with error feedback for invalid credentials or inactive accounts.
- [ ] Auth context and route guards redirecting unauthenticated users to `/login` and blocking unauthorized role routes.
- [ ] Role-aware navigation (Assistant menu vs. Doctor menu).
- [ ] **Staff Accounts page (Doctor only):** list assistants, create assistant modal, edit/reset password modal, and activate/deactivate toggle.

### Verification
- Doctor and Assistant can log in; Doctor can create, update, and deactivate Assistant accounts; deactivated Assistants cannot log in; Assistants receive `403` on `/users`.

---

## Phase 2: Patient Registry & Search

**User Stories:** `PAT-01`, `PAT-02`, `PAT-03`

### Backend (`server/`)
- [ ] `PatientsModule` (`doctor` & `assistant`):
  - `POST /patients` — register patient with 14-digit `nationalId` validation and friendly `409 Conflict` handling on duplicates.
  - `PATCH /patients/:id` — update patient personal information (`firstName`, `lastName`, `phone`, `gender`, `birthDate`, `notes`, `nationalId`).
  - `GET /patients?q=...` — indexed search by 14-digit `nationalId`, `firstName`/`lastName`, or `phone`.
  - `GET /patients/:id` — return **demographics and registration notes only** (explicit column projection; no clinical relations exposed).

### Frontend (`client/`)
- [ ] **Patients Directory page:** instant search input (National ID / name / phone) and patient results table.
- [ ] **Register / Edit Patient form:** 14-digit National ID format validation, gender selector, birth date picker, phone, and general notes.
- [ ] **Patient Overview page:** displays demographic details and registration notes (with a Doctor-only Clinical History section wired in Phase 4).

### Verification
- Assistant can register, edit, and search patients; Doctor can search and open patient profiles; patient endpoints never expose medical data.

---

## Phase 3: Appointments & Live Waiting Queue

**User Stories:** `QUE-01`, `QUE-02`, `QUE-03`, `QUE-04`, `QUE-05`, `QUE-06`

### Backend (`server/`)
- [ ] `AppointmentsModule` (`doctor` & `assistant`):
  - `POST /appointments` — schedule appointment (`patientId`, `scheduledAt`, `reason`).
  - `GET /appointments?date=YYYY-MM-DD` — daily appointment schedule with patient summary.
  - `PATCH /appointments/:id/status` — transition `scheduled` -> `cancelled` / `no_show` / `checked_in`.
- [ ] `VisitsModule` (`doctor` & `assistant` for queue management; Doctor-only actions for starting consultations):
  - `POST /visits/walk-in` & `POST /visits/check-in` — transactional check-in that atomically increments `queue_counters` for `CURRENT_DATE`, assigns `visitNumber`, respects `unique_active_visit_per_patient`, and updates linked appointment to `checked_in`.
  - `GET /visits/queue?date=YYYY-MM-DD` — ordered queue (`waiting`, `in_consultation`, `finished`) with `visitNumber`, `visitType`, and timestamps.
  - `PATCH /visits/:id/status` — validated status transitions (`waiting` -> `in_consultation` -> `finished`, or `cancelled`), setting `startedAt` / `finishedAt` and `doctorId`.
  - `GET /visits/queue/next` & `POST /visits/:id/start` (`@Roles('doctor')`) — get next `waiting` patient and start consultation.
  - **LAN Live Sync:** `GET /visits/queue/stream` (SSE) or short polling so Assistant PC and Doctor PC stay synchronized.

### Frontend (`client/`)
- [ ] **Daily Schedule page (Assistant):** date selector, scheduled appointments table, "Schedule Appointment" modal, and one-click "Check In".
- [ ] **Waiting Queue Board (Assistant):** "Register Walk-in" flow (search existing patient or quick-register), queue grouped/filtered by `Waiting`, `In Consultation`, and `Finished`, and status controls.
- [ ] **Doctor Queue View (Doctor):** live waiting list + highlighted **"Next Patient"** card with one-click **"Start Consultation"**.

### Verification
- Assistant schedules appointments, checks in scheduled & walk-in patients, and updates queue statuses; Doctor sees live queue updates from another LAN PC and starts the next consultation.

---

## Phase 4: Doctor Consultation & Patient Medical History

**User Stories:** `DOC-01`, `DOC-02`, `DOC-03`, `DOC-04`, `DOC-05`, `DOC-06`, `PAT-04`, `MED-01`, `MED-02`

### Backend (`server/` — strictly `@Roles('doctor')`)
- [ ] `ConsultationsModule`:
  - `GET /consultations/visits/:visitId` — load active visit (`DOC-01`), patient info, `patient_allergies`, `patient_chronic_diseases`, current `clinical_notes`, `diagnoses`, and past visits summary (`DOC-02`).
  - `PUT /consultations/visits/:visitId/note` — create/update `clinical_notes` (`symptoms`, `examination`, `assessment`, `treatmentPlan`, `followUpDate`).
  - `POST /consultations/visits/:visitId/diagnoses` & `DELETE /consultations/diagnoses/:id` — manage visit diagnoses.
  - `POST /consultations/visits/:visitId/finish` — finalize consultation (`status = 'finished'`, `finishedAt = now()`).
  - Manage baseline patient medical flags (`PatientAllergy`, `ChronicDisease`, `PatientChronicDisease`).
- [ ] `MedicalRecordsModule`:
  - `GET /patients/:patientId/medical-history` — chronological list of all previous visits with clinical notes, diagnoses, and follow-up dates (`PAT-04`, `MED-01`, `MED-02`).

### Frontend (`client/` — Doctor-only routes)
- [ ] **Consultation Workspace:**
  - Patient summary header with Allergies & Chronic Diseases management + collapsible Previous Visits history panel (`DOC-02`).
  - Structured consultation form: Symptoms, Examination, Assessment, Treatment Plan, Follow-up Date (`DOC-03`–`DOC-06`), Diagnoses list, and **"Finish Consultation"** button.
- [ ] **Patient Medical History view:** full chronological history of visits, clinical notes, and diagnoses (`PAT-04`, `MED-01`, `MED-02`).

### Verification
- Doctor opens a queued visit, views past medical history, records symptoms/diagnoses/clinical notes/follow-up date, and finishes the visit; Assistant receives `403` on all consultation and medical history endpoints.

---

## Phase 5: Local DDInter Dataset, Prescriptions & Drug Interaction Checker

**User Stories:** `PRE-01` to `PRE-05`, `DDI-01` to `DDI-04`, `MED-03`

### Backend (`server/` — strictly `@Roles('doctor')`)
- [ ] **DDInter CSV Importer (`DrugsModule` + CLI import command):**
  - Idempotent parser for locally stored DDInter CSV files.
  - Upsert normalized medications into `drugs` and interaction pairs into `drug_interactions` enforcing canonical `drug1_id < drug2_id` ordering with `severity`, `description`, `management`, and `source`.
  - `GET /drugs/search?q=...` — fast indexed search on `name` and `genericName` (`PRE-01`).
- [ ] **DDI Checker (`DdiService`):**
  - `POST /ddi/check` — accepts `{ drugIds: string[] }`, checks all unique canonical pairs against `drug_interactions`, and returns detected interactions sorted by severity (`major` > `moderate` > `minor` > `unknown`) with explanation and management guidance (`DDI-01`–`DDI-04`).
- [ ] **Prescriptions (`PrescriptionsModule`):**
  - `POST /visits/:visitId/prescriptions` & `PUT /prescriptions/:id` — save prescription & `prescription_items` (`drugId`, `drugNameSnapshot`, `dosage`, `frequency`, `duration`, `instructions`) (`PRE-02`–`PRE-05`).
  - `POST /prescriptions/:id/finalize` — mark prescription finalized (`finalizedAt = now()`).
  - `GET /patients/:patientId/prescriptions` — list previous prescriptions for a patient (`MED-03`).

### Frontend (`client/` — Doctor-only)
- [ ] **Prescription Builder** (inside Consultation Workspace):
  - Drug autocomplete search (`PRE-01`) + dosage, frequency, duration, and instructions editor (`PRE-02`–`PRE-04`).
  - **Live DDI Alert Panel:** automatically calls `/ddi/check` when 2+ medications are selected; displays color-coded severity badges (`Major` / `Moderate` / `Minor`), interaction explanation (`DDI-03`), and management recommendations (`DDI-04`).
  - Save / Finalize prescription (`PRE-05`).
- [ ] **Previous Prescriptions tab** in Patient Medical History (`MED-03`).

### Verification
- DDInter CSV data imports cleanly offline; Doctor searches drugs, creates prescriptions, sees immediate offline DDI alerts with severity/explanation/management, and views historical prescriptions.

---

## Phase 6: Billing, Payments & Printable Receipts

**User Stories:** `PAY-01`, `PAY-02`, `PAY-03`

### Backend (`server/`)
- [ ] `BillingModule` (`assistant` & `doctor` for visit charges/payments; configure service catalog role permissions):
  - `GET /services`, `POST /services`, `PATCH /services/:id` — manage consultation fees and additional clinic services.
  - `POST /visits/:visitId/charges` & `DELETE /visits/:visitId/charges/:chargeId` — attach consultation fees and extra service charges (`PAY-01`).
  - `POST /visits/:visitId/payments` — record payment (`amount`, `paymentMethod`: `cash` | `card` | `other`, `receivedBy`, `notes`).
  - `GET /billing/visits?date=...&paymentStatus=all|paid|unpaid|partial` — compute `totalCharges`, `totalPaid`, `balance`, and payment status (`PAY-02`).
  - `GET /visits/:visitId/receipt` — return sanitized non-clinical receipt payload (patient name/ID, visit number/date, itemized charges, payments, cashier) (`PAY-03`).

### Frontend (`client/`)
- [ ] **Billing & Payments page (Assistant & Doctor):**
  - Filterable visits list with `Paid` / `Unpaid` / `Partial` badges and remaining balance (`PAY-02`).
  - Visit Billing drawer/modal to add consultation fees & additional services (`PAY-01`), record full or partial payments, and print a clean receipt (`PAY-03` via `@media print` layout).

### Verification
- Assistant adds consultation fees & services to visits, records payments, filters paid vs. unpaid visits, and prints a receipt without accessing any clinical records.

---

## Phase 7: Printable Prescriptions, PDF Exports & Backup / Restore

**User Stories:** `PRE-06`, `MED-04`, `MED-05`, `SEC-05`, `SEC-06`

### Backend (`server/` — strictly `@Roles('doctor')`)
- [ ] `ReportsModule` (offline server-side PDF generation via `pdfkit`):
  - `GET /prescriptions/:id/pdf` — Prescription PDF (`PRE-06`, `MED-05`).
  - `GET /patients/:patientId/medical-history/pdf` — Patient Visit History PDF (`MED-04`).
- [ ] `BackupsModule`:
  - `POST /backups` — run `pg_dump` to the configured local backup directory, update `backup_logs` (`in_progress` -> `completed` / `failed`), and write to `audit_logs` (`SEC-05`).
  - `GET /backups` — list backup history with file status/size.
  - `POST /backups/:id/restore` — run verified database restore (`pg_restore` / `psql`) with explicit safety checks (pre-restore safety snapshot and confirmation) and audit logging (`SEC-06`).

### Frontend (`client/` — Doctor-only)
- [ ] **Print / Export PDF** buttons on prescriptions (`PRE-06`, `MED-05`) and patient medical history (`MED-04`).
- [ ] **Backup & Restore page (Doctor only):**
  - "Create Backup" action, backup history table (date, file path, status, notes), and guarded "Restore Backup" confirmation workflow (`SEC-05`, `SEC-06`).

### Verification
- Doctor prints/exports prescriptions and patient visit histories as PDFs offline, creates database backups, and successfully tests backup restoration.

---

## Phase 8: LAN Packaging, Security Audit & End-to-End Verification

**Goal:** Harden security, automate regression tests, and package for offline multi-PC clinic deployment.

### Tasks
- [ ] **Automated Test Suite (Vitest):**
  - RBAC test suite confirming every clinical, prescription, DDI, medical-history, staff-management, and backup endpoint returns `403` for Assistant tokens.
  - Queue counter concurrency tests verifying simultaneous walk-ins produce unique sequential `visitNumber`s.
  - Unit tests for canonical DDI pair matching and billing balance calculations.
- [ ] **LAN Production Packaging:**
  - Configure NestJS to serve built `client/dist` static files with SPA fallback.
  - Document clinic server startup (`docker compose up -d`, DB migrations, DDInter CSV import, `npm run start:prod`) and Windows LAN firewall port configuration.
- [ ] **2-PC LAN Verification:**
  - Test Assistant PC and Doctor PC simultaneously against the central server across a full clinic flow (Patient registration -> Queue check-in -> Doctor consultation + DDI prescription + PDF -> Assistant billing + Receipt print -> Doctor backup).
