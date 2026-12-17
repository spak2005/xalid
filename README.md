<div align="center">

<img src="docs/media/icon.png" width="88" alt="Xalid icon">

# Xalid

**Event attendance with a QR code that changes every five seconds.**

The organiser puts a live code on screen. Students scan it with the app, and the server checks a signed timestamp to confirm the code is fresh before recording attendance.
A screenshot sent to a friend in the group chat has expired before they can use it.

[![Expo](https://img.shields.io/badge/Expo-SDK%2051-000020?logo=expo&logoColor=white)](https://docs.expo.dev/)
[![React Native](https://img.shields.io/badge/React%20Native-0.74-61DAFB?logo=react&logoColor=black)](https://reactnative.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-20-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![Supabase](https://img.shields.io/badge/Supabase-Postgres-3FCF8E?logo=supabase&logoColor=white)](https://supabase.com/)
[![Auth](https://img.shields.io/badge/auth-JWT%20%2B%20bcrypt-informational)](src/middlewares/authMiddleware.js)
[![QR](https://img.shields.io/badge/QR-HMAC--SHA256%2C%205%20s-1f2a44)](src/controllers/qrController.js)

[How it works](#how-it-works) ·
[Architecture](#architecture) ·
[API](#api) ·
[Getting started](#getting-started) ·
[Configuration](#configuration) ·
[Branches](#branches) ·
[Design notes](#design-notes)

</div>

<br>

<p align="center">
  <img src="docs/media/screens.jpg" width="100%" alt="Six Xalid screens: login, admin event list, create event, attendance list, update and delete menu, profile">
</p>
<p align="center"><sub>The Play Store screenshots for the Android build, October 2024.</sub></p>

## How it works

Sign-in sheets and static QR codes are easy to cheat: one person signs for three, or a photo of the code goes around the group chat. Xalid makes the proof of attendance expire every 5 seconds.

<p align="center">
  <img src="docs/media/rotating-qr.gif" width="820" alt="Animation: the QR code rotates every 5 seconds; a fresh scan is accepted, a photo of an older code is rejected as expired, and a forged token is rejected as invalid">
</p>

1. **The organiser opens the event.** The admin screen calls `GET /api/qr/:eventId` every 5 seconds. The server only issues a code while the event is running (`event_datetime` up to `event_datetime + duration`).
2. **The server signs the current window.** It rounds the clock down to a 5-second bucket and signs `eventId|timestamp` with HMAC-SHA256 under `QR_SECRET_KEY`. The QR code holds `{ eventId, timestamp, token }`.
3. **A student scans.** The app reads the code with `expo-camera` and posts it, with the student's JWT, to `POST /api/qr/verify`.
4. **The server verifies the code without storing anything.** It recomputes the HMAC and rejects the code if the token doesn't match. It also rejects a timestamp more than 5 seconds from its own clock, or an event that isn't running. Only then does it insert the attendance row for the user in the JWT.

Codes are never stored. The signature proves the server issued the timestamp, so verifying needs no QR table, no cleanup job and no shared state between server instances.

## Features

**Organisers (admin role)**
- Create, update and delete events with a date, time, duration and location
- Show the rotating QR code full screen while the event runs
- See the live attendance list with each student's school ID and check-in time

**Students**
- Sign up in two steps: name, email and password, then school ID, classification and role
- Scan the code to check in
- See a profile and log out

**Both**
- JWT sessions kept in AsyncStorage. The role is read from the token and decides which navigator loads, so admins and students see different apps.
- Form validation with Formik and Yup, and toast feedback on scans and event changes

## Architecture

```mermaid
flowchart LR
    subgraph phone_a["Organiser's phone"]
        admin["Admin screens<br/>events, live QR, attendance"]
    end
    subgraph phone_s["Student's phone"]
        cam["Camera screen<br/>expo-camera barcode scan"]
    end
    subgraph api["Express API (Node 20)"]
        mw["helmet, cors, JSON<br/>JWT middleware"]
        qr["qrController<br/>sign / verify"]
        ev["event, attendance,<br/>auth, user controllers"]
    end
    db[("Supabase Postgres<br/>users, events, attendance")]

    admin -- "GET /api/qr/:id every 5 s" --> mw
    cam -- "POST /api/qr/verify {eventId, timestamp, token}" --> mw
    mw --> qr & ev
    qr -- "event window check,<br/>insert attendance" --> db
    ev --> db
```

```mermaid
sequenceDiagram
    autonumber
    participant A as Admin app
    participant S as API
    participant P as Postgres
    participant St as Student app
    loop every 5 s while the event runs
        A->>S: GET /api/qr/:eventId (JWT, role=admin)
        S->>P: select event (start, duration)
        S-->>A: QR image of {eventId, t, HMAC(eventId|t)}
    end
    St->>St: scan code
    St->>S: POST /api/qr/verify {eventId, t, token} (JWT)
    S->>S: event running? |now − t| ≤ 5 s? HMAC matches?
    S->>P: insert attendance(event_id, user_id, check_in_time)
    S-->>St: 200 attendance marked (or 400 expired / invalid)
```

## Tech stack

| Layer | Choice |
|---|---|
| App | Expo SDK 51, React Native 0.74, `expo-router` entry, React Navigation native stacks per role |
| Scanning | `expo-camera` `CameraView` with `onBarcodeScanned` |
| Forms | Formik + Yup, `@react-native-community/datetimepicker`, `react-native-picker-select` |
| Lists | `@shopify/flash-list` for events and attendance |
| API | Express 4 on Node 20, `helmet`, `cors` |
| Auth | bcrypt (10 rounds) password hashes, JWT (`jsonwebtoken`, 1 h expiry), role claim checked per route |
| QR | Node `crypto` HMAC-SHA256, `qrcode` renders a data-URL PNG on the server |
| Data | Supabase Postgres through `@supabase/supabase-js` with the service-role key (server side only) |
| Hosting | Heroku (`Procfile`), later Vercel (`vercel.json` on the v2 branch) |

## Project layout

```
src/
├── server.js                 boot, crash on unhandled rejections
├── app.js                    middleware and route mounting
├── supabaseClient.js         service-role Supabase client
├── middlewares/
│   └── authMiddleware.js     Bearer JWT → req.user { userId, role }
├── routes/                   auth, events, qr, attendance (+ user on v2)
└── controllers/
    ├── authController.js     register (bcrypt), login (JWT)
    ├── eventController.js    CRUD, admin-only writes
    ├── qrController.js       sign the 5 s window, verify scans
    └── attendanceController.js
```

The Expo app is on the [`mainUI/wip/xalid`](../../tree/mainUI/wip/xalid) branch: `app/` holds the screens (`loginScreen`, `signUpStep1/2`, `adminHome`, `createEvent`, `UpdateEventScreen`, `qrCodeDisplay`, `CameraScreen`, `attendance`, `ProfileScreen`), with `AuthContext.js` for the session and `RootNavigator` / `AdminNavigator` / `StudentNavigator` for the role split.

## API

All routes except register and login need `Authorization: Bearer <jwt>`.

| Method | Path | Who | What |
|---|---|---|---|
| `POST` | `/api/auth/register` | anyone | `{ name, email, password, role, schoolId, classification }` |
| `POST` | `/api/auth/login` | anyone | `{ email, password }` → `{ token }` |
| `GET` | `/api/user/profile` | signed in | current user |
| `GET` | `/api/events` | signed in | all events |
| `GET` | `/api/events/user` | signed in | events the caller created |
| `GET` | `/api/events/:eventId` | signed in | one event |
| `POST` | `/api/events` | admin | `{ name, description, event_datetime, duration, location }` |
| `PUT` | `/api/events/:eventId` | admin | update |
| `DELETE` | `/api/events/:eventId` | admin | delete |
| `GET` | `/api/qr/:eventId` | admin | `{ qrImage }` (data URL) for the current 5 s window |
| `POST` | `/api/qr/verify` | signed in | `{ eventId, timestamp, token }` → records attendance |
| `GET` | `/api/attendance/:eventId` | admin | attendees with name, email, school ID, check-in time |

`master` has the first version of the API (auth, create/list events, QR, `/api/attendance/checkin`). The full table above is the [`xalid-finalise-server`](../../tree/xalid-finalise-server) branch the app talks to.

## Getting started

### 1. Database

Create a Supabase project and run this in the SQL editor. It's the schema the controllers expect, plus a unique key so a student can't be checked in twice:

```sql
create table users (
  id             uuid primary key default gen_random_uuid(),
  name           text not null,
  email          text not null unique,
  password_hash  text not null,
  role           text not null check (role in ('admin', 'student')),
  "schoolId"     text,
  classification text
);

create table events (
  id             uuid primary key default gen_random_uuid(),
  name           text not null,
  description    text,
  event_datetime timestamptz not null,
  duration       integer not null,          -- minutes
  location       text,
  created_by     uuid references users (id) on delete cascade
);

create table attendance (
  id             bigint generated always as identity primary key,
  event_id       uuid not null references events (id) on delete cascade,
  user_id        uuid not null references users (id) on delete cascade,
  check_in_time  timestamptz not null default now(),
  unique (event_id, user_id)
);
```

### 2. API

Needs Node 20.

```bash
git clone https://github.com/spak2005/xalid.git
cd xalid
git switch xalid-finalise-server   # the version the app uses; master is v1
npm install
```

Create `.env`:

```bash
SUPABASE_URL=https://<project>.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<service role key>
JWT_SECRET_KEY=$(openssl rand -hex 32)
QR_SECRET_KEY=$(openssl rand -hex 32)
PORT=3000
```

```bash
npm run dev        # nodemon on :3000
curl localhost:3000 # → Server is running!
```

### 3. App

```bash
git switch mainUI/wip/xalid
npm install
npx expo start     # scan with Expo Go, or press a / i for an emulator
```

The API base URL is hardcoded to the old Heroku deployment in the screens under `app/`. Point it at your machine's LAN address (for example `http://192.168.1.20:3000`) so a phone on the same Wi-Fi can reach it:

```bash
grep -rl "xalid-e35c939cdbe5.herokuapp.com" app | xargs sed -i '' "s#https://xalid-e35c939cdbe5.herokuapp.com#http://<your-lan-ip>:3000#g"
```

Register one `admin` and one `student`, create an event that starts now, open its QR code on the admin phone and scan it from the student phone.

## Configuration

| Variable | Purpose |
|---|---|
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-side key. It bypasses row-level security, so it must never ship in the app. |
| `JWT_SECRET_KEY` | Signs session tokens (1 h expiry) |
| `QR_SECRET_KEY` | Signs QR windows. Rotating it invalidates every code on screen at once. |
| `PORT` | Listen port, default `3000` |

## Branches

| Branch | What's there |
|---|---|
| `master` | API v1, first merge |
| [`xalid-finalise-server`](../../tree/xalid-finalise-server) | API v2: verify endpoint, event duration window, update/delete, attendance list, profile, Vercel config |
| [`mainUI/wip/xalid`](../../tree/mainUI/wip/xalid) | The Expo app shown above |
| [`cam/wip/xalid`](../../tree/cam/wip/xalid) | Camera and QR scanner prototype, iOS and Android |

## Design notes

**Why 5 seconds.** The window has to cover a scan, the network round trip and a little clock drift between phone and server. It also has to be too short for a photo of the screen to reach someone outside the room and get used. The server rounds the clock down to the bucket start `t` and accepts a scan while `|now − t| ≤ 5 s`, so each code is valid until the end of its bucket.

**Why sign instead of store.** A random nonce per window would need a table, a write every 5 seconds per live event, and cleanup. An HMAC over `eventId|timestamp` gives the same guarantee with no state: the server is the only party that can produce a valid token for a given window, and any instance with the secret can verify it.

**What I'd harden next**
- Poll on bucket boundaries. The admin screen refetches on its own 5 s timer, out of phase with the buckets, so a code can stay on screen after its bucket has ended (on average for half its display time). Aligning the timer to `t`, or accepting the previous bucket as well, fixes it.
- Compare tokens with `crypto.timingSafeEqual` rather than `!==`.
- Take the role from an allow-list or invite, not from the register request body.
- Bind a scan to the room (Bluetooth beacon or a coarse geofence). A student standing next to the screen can still relay a live code to a friend in real time; the 5 s window makes that awkward but doesn't prevent it.
- Move the API base URL into `app.config.js` `extra` instead of each screen.

## Credits

Built by [Israel Ogbonna](https://github.com/spak2005) and [Joshua Umoru](https://github.com/duke-pyrex). Joshua wrote most of the API; the app was a joint effort.
