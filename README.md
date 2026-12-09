# BrightSmile Dental Clinic – Appointment & Reservation System

A responsive, accessible web application where patients register, browse dental services, book time slots and manage their appointments, and where clinic staff confirm, complete, cancel and delete bookings and manage the service catalogue.

**Stack:** React 18 · TypeScript · Vite · React Router · Firebase Authentication · Cloud Firestore · Vercel (no custom backend).

---

## 1. Problem & proposed solution

Small dental clinics usually book by phone or social-media messages, which causes double bookings, missed calls and no visible status for the patient. This app is a frontend-only solution: patients self-serve, the clinic sees every request in one dashboard, and Firestore security rules (not a server) enforce who can do what – including preventing two patients from booking the same time.

## 2. Features

| Area | What it does |
| --- | --- |
| Public | Home page, searchable/filterable services catalogue |
| Patients | Register / log in, book with live slot availability, edit & reschedule, cancel, remove history |
| Admin | Dedicated admin login, appointments dashboard (stats, search, status/date filters, confirm / complete / cancel / delete), full CRUD for services, appointment reports with CSV export |
| UX | Loading, success and error states; field-level validation; confirmation modals; empty states |
| Accessibility | Skip link, labelled inputs with `aria-invalid`/`aria-describedby`, focus-visible rings, focus-trapped modals, keyboard-operable slot picker, live regions, reduced-motion support, AA colour contrast |
| Responsive | Mobile menu, fluid grids, modals become bottom sheets on phones |

### Routes (11)

| Route | Page | Access |
| --- | --- | --- |
| `/` | Home | Public |
| `/services` | Services catalogue | Public |
| `/login` | Patient log in | Public |
| `/admin/login` | Admin log in | Public |
| `/register` | Create account | Public |
| `/book` | Book an appointment | Logged in |
| `/appointments` | My appointments | Logged in |
| `/admin` | Appointments dashboard | Admin |
| `/admin/services` | Manage services | Admin |
| `/admin/reports` | Appointment reports | Admin |
| `*` | 404 | Public |

### CRUD map

| Entity | Create | Read | Update | Delete |
| --- | --- | --- | --- | --- |
| Appointment | Book page | My appointments / Admin dashboard | Edit & reschedule (patient), confirm/complete/cancel (admin) | Remove (patient), Delete (admin) |
| Service | Admin → Add service | Services page, Book form | Admin → Edit | Admin → Delete |
| User profile | Register | Navbar / auth context | – | – |

## 3. Project structure

```
src/
├── main.tsx / App.tsx        # entry, router, layout
├── styles.css                # design tokens + responsive CSS
├── types.ts                  # shared TypeScript types
├── lib/                      # firebase.ts (init), errors.ts (friendly messages)
├── context/AuthContext.tsx   # Firebase Auth + user profile
├── data/                     # Firestore CRUD (appointments.ts, dentalServices.ts)
├── hooks/                    # useServices, useDocumentTitle
├── utils/                    # dates.ts, validation.ts
├── components/               # 17 reusable components
└── pages/                    # 9 route views
```

Reusable components: `Button`, `TextField` / `SelectField` / `TextAreaField`, `Alert`, `Spinner`, `Modal`, `StatusBadge`, `ServiceCard`, `AppointmentCard`, `TimeSlotPicker`, `EmptyState`, `PageHeader`, `StatCard`, `Navbar`, `Footer`, `ProtectedRoute`, `ServiceForm`, `AppointmentForm`.

## 4. Firestore data model

```
users/{uid}            name, email, phone, role ("patient" | "admin"), createdAt
services/{serviceId}   name, description, category, durationMins, price
appointments/{id}      userId, patientName/Email/Phone, serviceId, serviceName,
                       durationMins, date "YYYY-MM-DD", time "HH:mm", slotId,
                       notes, status (pending|confirmed|completed|cancelled), createdAt
slots/{YYYY-MM-DD_HHmm} date, time, userId, appointmentId
```

**No double booking:** each booking writes the appointment *and* a `slots/{date_time}` document in one atomic batch. Creating a slot that already exists counts as an update, which the rules deny, so the second patient's whole booking fails and they are told to pick another time.

The rules in `firestore.rules` also ensure patients can only read/change their own appointments, can never confirm/complete them or make themselves admin, and that only admins can change services.

## 5. Local setup

Requires Node.js 18+.

```bash
git clone <your-group-repo-url>
cd dental-clinic
npm install
cp .env.example .env     # then fill in your Firebase values (step 6)
npm run dev              # http://localhost:5173
```

Other scripts: `npm run typecheck`, `npm run build`, `npm run preview`.

## 6. Firebase setup

1. Go to the [Firebase console](https://console.firebase.google.com) → **Add project**.
2. **Build → Authentication → Get started → Sign-in method → Email/Password → Enable.**
3. **Build → Firestore Database → Create database** (start in production mode, pick a nearby region).
4. **Project settings → General → Your apps → Web (`</>`)** → register an app and copy the config values into `.env`:

   ```
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=...
   VITE_FIREBASE_PROJECT_ID=...
   VITE_FIREBASE_STORAGE_BUCKET=...
   VITE_FIREBASE_MESSAGING_SENDER_ID=...
   VITE_FIREBASE_APP_ID=...
   ```
5. **Publish the security rules** – either paste the contents of `firestore.rules` into *Firestore → Rules → Publish*, or with the CLI:

   ```bash
   npm i -g firebase-tools
   firebase login
   firebase use --add         # choose your project
   firebase deploy --only firestore:rules
   ```
6. **Create the first admin.** Register a normal account in the app, then in the console open *Firestore → users → (your user's document)* and change the field `role` from `patient` to `admin`. Admin roles must be assigned by a trusted administrator; public registration always creates patient accounts. Log out and use `/admin/login`. The admin links appear after login.
7. As admin, open **Manage Services** and click **Load default services** to seed the catalogue (or add your own). Use **Reports** to filter appointment records and download the report as CSV.

> Firebase web config keys are not secrets – access is protected by the security rules above.

## 7. Deploy to Vercel

1. Push the repo to GitHub.
2. On [vercel.com](https://vercel.com) → **Add New → Project** → import the repo. Framework preset: **Vite** (build command `npm run build`, output `dist` – auto-detected).
3. Under **Environment Variables**, add the six `VITE_FIREBASE_*` values from `.env`.
4. Click **Deploy**. `vercel.json` rewrites all paths to `index.html`, so page refreshes on routes like `/appointments` work.
5. In Firebase → **Authentication → Settings → Authorized domains**, add your `*.vercel.app` domain so login works in production.
6. Open the public URL, register, book an appointment and check it appears in Firestore.

## 8. Git & GitHub workflow for the group

- One shared repository; everyone clones it. Protect `main` and merge only through pull requests.
- Branch per feature: `feature/booking-form`, `feature/admin-dashboard`, `fix/slot-validation`.
- Commit small and meaningful, using prefixes: `feat:`, `fix:`, `style:`, `docs:`, `refactor:`.

  ```
  feat: add TimeSlotPicker with booked-slot disabling
  fix: release slot when appointment is cancelled
  docs: add Firebase setup steps to README
  ```
- Suggested split: (1) auth & routing, (2) services + admin services CRUD, (3) booking form & slot logic, (4) appointments pages & admin dashboard, (5) styling/accessibility/README/deployment.
- Never commit `.env` (it is in `.gitignore`).

## 9. Manual test checklist

- [ ] Register → redirected to Book; invalid inputs show messages
- [ ] Book a slot → appears under *Upcoming* as **Pending**; the slot is greyed out for other accounts
- [ ] Edit / reschedule → old slot freed, new one taken
- [ ] Cancel → slot becomes available again
- [ ] As admin: confirm → complete; filters and search work; delete works
- [ ] As admin: add, edit and delete a service
- [ ] Resize to phone width; tab through every page with the keyboard only
