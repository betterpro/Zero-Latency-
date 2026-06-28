# Zero Latency VR — Richmond

A simple booking web app for Zero Latency VR Richmond, ready to deploy on
[Render](https://render.com). Node.js + Express, no database required to run.

## Run locally

```bash
npm install
npm start
# open http://localhost:3000
```

## Endpoints

| Method | Path            | Description                       |
| ------ | --------------- | --------------------------------- |
| GET    | `/`             | Booking landing page              |
| GET    | `/healthz`      | Health check (used by Render)     |
| GET    | `/api/sessions` | List available VR experiences     |
| POST   | `/api/book`     | Create a booking                  |

`POST /api/book` body:

```json
{ "name": "Jane", "email": "jane@example.com", "sessionId": "outbreak", "players": 2, "date": "2026-07-01T18:00" }
```

## Deploy to Render

This repo includes a [`render.yaml`](./render.yaml) Blueprint.

1. In the Render dashboard, **New → Blueprint** and connect this repo
   (`betterpro/Zero-Latency-`).
2. Render reads `render.yaml` and provisions the `zero-latency-richmond`
   web service automatically.
3. `autoDeploy` is on, so every push to the connected branch redeploys.

## Optional integrations

Bookings persist in memory by default. To extend:

- **Stripe** — set `STRIPE_SECRET_KEY` to move bookings toward real checkout.
- **Supabase** — set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` and
  persist bookings in the `/api/book` handler.

These are declared in `render.yaml` with `sync: false`, so set their values in
the Render dashboard (they are never committed).
