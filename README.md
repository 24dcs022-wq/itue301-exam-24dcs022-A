# MediSlot — Clinic Appointment Booking System

**Course:** ITUE301 Advanced Web Development Frameworks (Practical Examination — SET B)  
**Student Roll No:** `24DCS022` | **Batch:** `A` | **Repository:** `itue301-exam-24dcs022-A`

---

## 1. Project Overview

MediSlot is a full-stack Clinic Appointment Booking System built with the MERN stack. Patients can register, sign in, browse doctors and consultation fees, book in-person or video appointments (with a 20% video consultation discount), filter their appointments client-side, and cancel booked visits. Doctors can sign in to view the clinic queue, advance appointment statuses sequentially (`booked` -> `checked-in` -> `in-consultation` -> `completed`), and toggle doctor availability.

---

## 2. Technologies Used

- **Frontend:** React 19, Vite 8, React Router v7, Axios
- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **Authentication & Security:** JSON Web Tokens (`jsonwebtoken`), `bcrypt`, `cors`, `dotenv`
- **Caching:** `node-cache` (60-second TTL)
- **Background Processing:** Node.js `EventEmitter`

---

## 3. Folder Structure

```text
awdf1/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AppointmentCard.jsx
│   │   │   ├── NavBar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── BookAppointmentPage.jsx
│   │   │   ├── MyAppointmentsPage.jsx
│   │   │   └── DoctorPanel.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env
│   ├── .env.example
│   └── package.json
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Doctor.js
│   │   └── Appointment.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── doctorRoutes.js
│   │   └── appointmentRoutes.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── doctorController.js
│   │   └── appointmentController.js
│   ├── middleware/
│   │   ├── requestLogger.js
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── validateAppointment.js
│   │   └── errorHandler.js
│   ├── events/
│   │   └── appointmentEvents.js
│   ├── listeners/
│   │   └── reminderListener.js
│   ├── utils/
│   │   ├── cache.js
│   │   └── constants.js
│   ├── seed.js
│   ├── server.js
│   ├── .env
│   ├── .env.example
│   └── package.json
├── .gitignore
├── .env.example
└── README.md
```

---

## 4. MongoDB Setup

1. Install MongoDB Community Server locally (`mongodb://127.0.0.1:27017/medislot`) **or** create a free cluster on MongoDB Atlas and copy your SRV connection string.
2. Ensure your database user has read/write permissions and your IP address is allowlisted (for Atlas).
3. Put the connection string into `backend/.env` as `MONGO_URI`.
4. Seed initial doctors (including at least one unavailable doctor) and demo accounts:
   ```bash
   cd backend
   npm run seed
   ```
   Seeded demo logins:
   - **Patient:** `patient@medislot.com` / `Patient@123`
   - **Doctor:** `doctor@medislot.com` / `Doctor@123`

---

## 5. Environment Configuration

### Backend (`backend/.env`)

Copy `backend/.env.example` to `backend/.env` and configure:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
PORT=5000
```

### Frontend (`frontend/.env`)

Copy `frontend/.env.example` to `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api/v1
```

---

## 6. Frontend Installation and Run Instructions

```bash
cd frontend
npm install
npm run dev
```

For a production build:

```bash
cd frontend
npm run build
```

---

## 7. Backend Installation and Run Instructions

```bash
cd backend
npm install
npm run seed
npm run dev
```

Or run in standard mode:

```bash
npm start
```

---

## 8. API Endpoints

Base URL: `http://localhost:5000/api/v1`

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | Public | Registers a patient (`role` forced to `patient`, bcrypt hashed password). |
| `POST` | `/auth/login` | Public | Verifies credentials and returns a 1-hour JWT (`{ id, role }`). |
| `GET` | `/doctors` | Public | Lists doctors and fees (`node-cache` TTL 60s, `X-Cache: MISS/HIT`). |
| `PATCH` | `/doctors/:id` | Doctor only | Toggles doctor `isAvailable` and invalidates `doctors:all` cache. |
| `POST` | `/appointments` | Patient only | Validates input, prevents double booking, computes fee, saves (`201`), emits event. |
| `GET` | `/appointments/my` | Patient only | Returns logged-in patient's appointments sorted newest date first. |
| `PATCH` | `/appointments/:id/cancel` | Owner (Patient) | Cancels a `booked` appointment; returns `403` for non-owners. |
| `PATCH` | `/appointments/:id/status` | Doctor only | Advances status strictly: `booked -> checked-in -> in-consultation -> completed`. |

*(Additional panel helper: `GET /api/v1/appointments` is restricted to `doctor` role for populating the clinic queue in `DoctorPanel`.)*

---

## 9. Richardson Maturity Model (RMM)

**Level:** **Level 2 (HTTP Verbs & Status Codes over Resource URIs)**

MediSlot exposes distinct noun-based resource URIs (`/api/v1/doctors`, `/api/v1/appointments`, `/api/v1/appointments/:id/cancel`) and uses proper HTTP methods (`GET`, `POST`, `PATCH`) together with standard semantic status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not include HATEOAS hypermedia links in response payloads, so it sits at Level 2 rather than Level 3.

---

## 10. Lazy Loading & Bundle Size Comparison

`DoctorPanel` is lazy-loaded in `frontend/src/App.jsx` using `React.lazy(() => import('./pages/DoctorPanel'))` wrapped in `<Suspense fallback={...}>` showing `"Loading doctor tools..."`.

### Production Build Comparison (`vite build`)

| Build Mode | Main JS Bundle | Main JS (gzip) | Separate `DoctorPanel` Chunk |
| :--- | :--- | :--- | :--- |
| Before lazy loading | `dist/assets/index-CW3_4nYs.js` — `337.43 kB` | `108.08 kB` | None (bundled in main JS) |
| After lazy loading | `dist/assets/index-BRt-bPno.js` — `335.18 kB` | `108.23 kB` | `dist/assets/DoctorPanel-DQ9zweNA.js` — `4.32 kB` (`1.52 kB` gzip) |

### Inspecting in Chrome DevTools (Slow 3G)

1. Run `npm run build` and `npm run preview` inside `frontend/`.
2. Open Chrome DevTools -> **Network** tab -> set throttling to **Slow 3G** and check **Disable cache**.
3. Load `/` as a patient and observe only the main bundle (`index-*.js`) downloads; `DoctorPanel-*.js` is **not** fetched.
4. Log in as a doctor and navigate to `/doctor`: observe `"Loading doctor tools..."` briefly render while `DoctorPanel-*.js` downloads on demand.

---

## 11. Cache Performance (`GET /api/v1/doctors`)

### Postman Testing Steps

1. Start the backend server (`npm start` in `backend/`).
2. Send `GET http://localhost:5000/api/v1/doctors` in Postman and check the **Headers** tab for `X-Cache: MISS` and record the response time.
3. Immediately repeat the request 3 times within 60 seconds to observe `X-Cache: HIT`.
4. To test invalidation, call `PATCH /api/v1/doctors/:id` as a doctor, then send `GET /api/v1/doctors` again to verify `X-Cache: MISS`.
5. Wait > 60 seconds (or restart server) between MISS measurements to capture 3 fresh `MISS` runs.

### Cache MISS / HIT Measurement Table (Live Backend API)

| Attempt | `X-Cache: MISS` Time (ms) | `X-Cache: HIT` Time (ms) |
| :--- | :--- | :--- |
| Run 1 | `21.83 ms` | `4.67 ms` |
| Run 2 | `14.57 ms` | `11.23 ms` |
| Run 3 | `8.66 ms` | `12.17 ms` |
| **Average** | **`15.02 ms`** | **`9.36 ms`** |

*(Measured directly against live Express on `http://localhost:5000/api/v1/doctors` backed by local `mongod` via `mongodb-memory-server` on `127.0.0.1:27017`.)*

---

## 12. Background Processing with `EventEmitter`

- `backend/events/appointmentEvents.js` defines `AppointmentEventEmitter extends EventEmitter` and exports a single shared instance.
- After `POST /api/v1/appointments` saves a new appointment in MongoDB, it emits `'appointment-booked'` with `{ appointmentNo, doctorName, date, timeSlot }` and immediately returns HTTP `201`.
- `backend/listeners/reminderListener.js` registers a listener once on server startup, logs `[REMINDER] start` with an ISO timestamp, simulates an SMS delay with `setTimeout(..., 2000)`, logs `[REMINDER] done`, and wraps all logic in `try/catch` so listener errors never crash the Express server.

---

## 13. Horizontal Scaling Analysis (3 Backend Instances Behind a Load Balancer)

Running three Node.js instances behind a load balancer breaks in-memory `node-cache` and in-process `EventEmitter` because each instance keeps separate memory, causing stale doctor availability across instances (`PATCH` invalidates only one instance) and isolated event listeners. Simultaneous bookings for the same doctor, date, and slot on two different instances also cause a read-then-write race condition where both check MongoDB before either inserts, resulting in double booking. To scale safely, replace `node-cache` with a shared Redis cache, move background SMS reminders to a distributed message queue/broker (e.g., BullMQ/RabbitMQ), enforce a MongoDB partial unique index on `{ doctorId, date, timeSlot }` for `status !== 'cancelled'` (or atomic transactions/locking), and keep every Express server completely stateless.

---

## 14. Testing Instructions

1. Start MongoDB and ensure `backend/.env` has valid `MONGO_URI` and `JWT_SECRET`.
2. Seed the database: `cd backend && npm run seed`.
3. Start backend: `cd backend && npm start`.
4. Start frontend: `cd frontend && npm run dev`.
5. Verify in Postman/browser:
   - Register & login (`201`, `200`, `401` on invalid credentials, `role` forced to `patient`).
   - Protected routes return `401` without token and `403` when patient calls doctor endpoints (`PATCH /doctors/:id`, `PATCH /appointments/:id/status`).
   - Book appointment (`201`), double book same slot (`409`), book cancelled slot (`201`), invalid status jump (`400`).
   - Verify `X-Cache: MISS` -> `X-Cache: HIT` -> invalidation on `PATCH /doctors/:id`.
   - Confirm terminal shows `POST /api/v1/appointments -> 201` before `[REMINDER] done` logs 2 seconds later.
