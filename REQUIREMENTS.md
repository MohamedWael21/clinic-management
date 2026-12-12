# Clinic Management System — Requirements & User Stories

This document is the canonical reference for system configuration, role permissions, architecture, and user stories (`PAT-*`, `QUE-*`, `PAY-*`, `DOC-*`, `PRE-*`, `DDI-*`, `MED-*`, `SEC-*`) referenced in [`EXECUTION_PLAN.md`](./EXECUTION_PLAN.md).

---

## 1. System Overview

The clinic system is a local-network-based application that works **without an internet connection**. Multiple computers in the clinic connect to one central server and database through the local network (LAN).

| Setting | Value |
| :--- | :--- |
| **Operation Mode** | Offline / LAN |
| **User Roles** | Doctor, Assistant |
| **Appointments** | Scheduled + Walk-ins |
| **Drug Interactions** | Local dataset (DDInter CSV) |
| **Architecture** | Centralized client-server (one central server & database accessed over LAN) |

---

## 2. User Roles & Permissions

> **Critical Rule:** The **Assistant** has limited access and must **never** be able to view medical or clinical records. The assistant can see patient registration information, queue/appointment information, and billing information, but never clinical records.

### Permission Matrix

| Feature | Assistant | Doctor |
| :--- | :---: | :---: |
| Register patients | Yes | Yes |
| Edit patient personal information | Yes | Yes |
| Search patients | Yes | Yes |
| Manage appointments | Yes | Yes |
| Manage waiting queue | Yes | View / Start consultation |
| View medical history | No | Yes |
| View diagnoses | No | Yes |
| Create clinical notes | No | Yes |
| Manage prescriptions | No | Yes |
| Check drug interactions | No | Yes |
| Manage billing | Yes | Yes |
| Create / manage assistant accounts | No | Yes |
| Manage backups & restore | No | Yes |

### Account Management Rules
- The **Doctor** can create assistant accounts.
- The **Doctor** can update or deactivate assistant accounts.
- **Assistants** cannot create accounts or change their own roles.
- Both roles must authenticate before accessing the system.

---

## 3. Feature Requirements & User Stories

### Feature 1 – Patient Management
**Goal:** Maintain a centralized patient registry.

| ID | User Story | Priority |
| :--- | :--- | :--- |
| **PAT-01** | As an assistant, I want to register a patient so that their information is stored. | High |
| **PAT-02** | As an assistant, I want to update patient personal information so that records remain accurate. | High |
| **PAT-03** | As an assistant or doctor, I want to search patients by national ID, name, or phone number. | High |
| **PAT-04** | As a doctor, I want to view a patient's previous visits and medical history. | High |

**Patient Fields:**
- National ID (14 digits; see `EXECUTION_PLAN.md` schema note regarding UUID surrogate PK + 14-digit unique `national_id`)
- First name
- Last name
- Phone number
- Gender
- Birth date
- General notes
- Created date

---

### Feature 2 – Appointment & Queue Management
**Goal:** Manage scheduled appointments and walk-in patients.

| ID | User Story | Priority |
| :--- | :--- | :--- |
| **QUE-01** | As an assistant, I want to schedule an appointment for a patient so that their visit is registered in advance. | High |
| **QUE-02** | As an assistant, I want to register walk-in patients so that they can join the current queue. | High |
| **QUE-03** | As an assistant, I want to view the daily appointment schedule. | Medium |
| **QUE-04** | As an assistant, I want to update patient queue statuses. | High |
| **QUE-05** | As a doctor, I want to see the current patient queue so that I know who is waiting. | High |
| **QUE-06** | As a doctor, I want to identify the next patient so that I can start their consultation. | High |

**Queue Statuses:**
- `waiting` (Waiting)
- `in_consultation` (In consultation)
- `finished` (Finished)
- (`cancelled` in schema for cancelled visits)

---

### Feature 3 – Billing & Payments
**Goal:** Manage financial transactions associated with patient visits.

| ID | User Story | Priority |
| :--- | :--- | :--- |
| **PAY-01** | As an assistant, I want to record consultation fees and additional services. | Medium |
| **PAY-02** | As an assistant, I want to track paid and unpaid visits. | Medium |
| **PAY-03** | As an assistant, I want to print payment receipts. | Medium |

---

### Feature 4 – Doctor Consultation
**Goal:** Provide the doctor with a dedicated workspace for examinations.

| ID | User Story | Priority |
| :--- | :--- | :--- |
| **DOC-01** | As a doctor, I want to open a patient's current visit. | High |
| **DOC-02** | As a doctor, I want to view patient information and previous medical history. | High |
| **DOC-03** | As a doctor, I want to record patient symptoms. | High |
| **DOC-04** | As a doctor, I want to record diagnoses. | High |
| **DOC-05** | As a doctor, I want to add clinical notes. | High |
| **DOC-06** | As a doctor, I want to specify a follow-up date. | Medium |

---

### Feature 5 – Prescription Management
**Goal:** Create, save, and print prescriptions.

| ID | User Story | Priority |
| :--- | :--- | :--- |
| **PRE-01** | As a doctor, I want to search and select medications. | High |
| **PRE-02** | As a doctor, I want to specify medication dosage. | High |
| **PRE-03** | As a doctor, I want to specify frequency and duration. | High |
| **PRE-04** | As a doctor, I want to add additional medication instructions. | High |
| **PRE-05** | As a doctor, I want to save prescriptions in patient history. | High |
| **PRE-06** | As a doctor, I want to print prescriptions. | High |

---

### Feature 6 – Drug Interaction Checker
**Goal:** Identify potentially harmful interactions between medications.

| ID | User Story | Priority |
| :--- | :--- | :--- |
| **DDI-01** | As a doctor, I want to automatically check interactions between prescribed medications. | High |
| **DDI-02** | As a doctor, I want to see interaction severity. | High |
| **DDI-03** | As a doctor, I want to read explanations of detected interactions. | High |
| **DDI-04** | As a doctor, I want to see available interaction management recommendations. | High |

**Technical Decision:**
- Use locally downloaded **DDInter CSV datasets**, imported into the application's PostgreSQL database (`drugs` and `drug_interactions` tables).
- Zero online API dependency.

---

### Feature 7 – Medical Records & Reports
**Goal:** Maintain a complete medical history for each patient.

| ID | User Story | Priority |
| :--- | :--- | :--- |
| **MED-01** | As a doctor, I want to view all previous visits for a patient. | High |
| **MED-02** | As a doctor, I want to view previous diagnoses. | High |
| **MED-03** | As a doctor, I want to view previous prescriptions. | High |
| **MED-04** | As a doctor, I want to export patient visit history as PDF. | Medium |
| **MED-05** | As a doctor, I want to export prescriptions as PDF. | Medium |

---

### Feature 8 – Security & User Management
**Goal:** Protect clinic data and control access.

| ID | User Story | Priority |
| :--- | :--- | :--- |
| **SEC-01** | As a doctor or assistant, I want to log in using my credentials. | High |
| **SEC-02** | As a doctor, I want to create assistant accounts. | High |
| **SEC-03** | As a doctor, I want to update or deactivate assistant accounts. | High |
| **SEC-04** | As a doctor, I want role-based access control. | High |
| **SEC-05** | As a doctor, I want to back up patient records. | High |
| **SEC-06** | As a doctor, I want to restore a backup when necessary. | High |

---

## 4. Client-Server LAN Architecture

1. **Central Clinic Server** (dedicated PC inside the clinic):
   - Hosts the Backend API + Business Logic (`server/`)
   - Hosts the Central PostgreSQL Database + DDInter dataset (`docker-compose.yml` / Postgres 17)
   - Manages local database backups and restores
2. **Assistant PC** (over clinic LAN):
   - Patient registration & search
   - Appointments & waiting queue management
   - Billing, payments & receipt printing
3. **Doctor PC** (over clinic LAN):
   - Queue monitoring & starting consultations
   - Consultations, clinical notes, diagnoses & medical records
   - Prescriptions, offline DDI checker, PDF exports, staff accounts & backups
4. Both workstations communicate with the same central server over the local network so updates (such as queue check-ins) are visible from the shared database without internet access.
