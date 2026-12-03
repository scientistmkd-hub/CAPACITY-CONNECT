# Skilora

**Discover Skills. Build Futures.**

**Skilora** is a smart learning and competency development platform concept for colleges and training organisations. It brings learners, trainers, and administrators together to manage structured courses, identify skill gaps, recommend relevant trainers, conduct assessments, and issue verifiable course certificates.

## Core Modules

1. **Public Portal** — Home, About, searchable course catalogue, trainer directory, contact form, and certificate verification.
2. **Authentication & Role-Based Access** — Trainee and trainer registration, login, password recovery, profile management, and restricted administrator access.
3. **Trainee Portal** — Learning dashboard, course progress, skill profiles, skill-gap analysis, trainer matching, timed MCQ assessments, PDF certificates, notifications, and AI learning assistant.
4. **Trainer Portal** — Course creation and management, lesson and learning-material uploads, quiz creation, student progress tracking, performance analytics, and announcements.
5. **Administrator Portal** — User management, trainer approval, course governance, assessment and certificate oversight, announcements, feedback analytics, and reports.

## Technology Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, React Router, Recharts, Lucide React
- **Backend:** Node.js, Express
- **Authentication & Data:** Firebase Authentication and Cloud Firestore (optional configuration)
- **File Storage:** Firebase Storage (optional configuration)
- **AI Assistant:** Server-side Google Gemini API integration through the `@google/genai` SDK. The API key is read only on the server and must not be placed in client-side code.
- **PDF Certificates:** jsPDF

## Data Modes

- **Local mode:** When Firebase environment variables are not configured, data is stored in the browser's `localStorage`. It is not shared between users or devices.
- **Firebase mode:** To enable shared cloud authentication and data, create a Firebase project, enable Email/Password Authentication, Cloud Firestore, and Storage, then populate the Firebase variables in `.env`. Review and deploy `firestore.rules` before using real user data.
- **AI Assistant:** Add `GEMINI_API_KEY` (and optionally `GEMINI_MODEL`, default `gemini-2.5-flash`) to the server environment to enable live AI responses. Without it, the assistant gives basic, rule-based guidance.

## Environment Setup

1. Copy `.env.example` to `.env`.
2. Fill in Firebase values if you want to use Firebase mode.
3. Add `GEMINI_API_KEY` only if you want to enable the live AI assistant. Keep it server-side.

Example variables are documented in `.env.example`. Never commit your real `.env` file.

## Run Locally

Requirements: Node.js 20+ and npm.

```bash
git clone https://github.com/scientistmkd-hub/CAPACITY-CONNECT.git
cd CAPACITY-CONNECT
cp .env.example .env
npm install
npm run dev
```

Open the local URL printed in the terminal.

Create a production build:

```bash
npm run build
```

Run the production server (after build):

```bash
npm start
```

Run TypeScript checks:

```bash
npm run lint
```

## Firebase Security

The `firestore.rules` file is provided as a starting point for role-aware access control. Review it carefully against your deployed schema and test it with the Firebase Emulator Suite before storing real personal information. Client-side role checks are not a substitute for server-side or Firestore security rules.

## Project Status

Under active development. Verify workflows, security rules, accessibility, and deployment settings before production use.
