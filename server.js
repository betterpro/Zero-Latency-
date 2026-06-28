import express from "express";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(join(__dirname, "public")));

// In-memory booking store. Swap for Supabase by setting SUPABASE_URL /
// SUPABASE_SERVICE_ROLE_KEY and persisting in the handler below.
const bookings = [];

const SESSIONS = [
  { id: "outbreak", name: "Outbreak", durationMin: 30, price: 49 },
  { id: "sol-raiders", name: "Sol Raiders", durationMin: 30, price: 49 },
  { id: "engineerium", name: "Engineerium", durationMin: 30, price: 39 },
  { id: "far-cry", name: "Far Cry VR: Dive Into Insanity", durationMin: 45, price: 59 },
];

app.get("/healthz", (_req, res) => {
  res.json({ status: "ok", uptime: process.uptime() });
});

app.get("/api/sessions", (_req, res) => {
  res.json({ sessions: SESSIONS });
});

app.post("/api/book", (req, res) => {
  const { name, email, sessionId, players, date } = req.body || {};

  if (!name || !email || !sessionId || !players || !date) {
    return res.status(400).json({
      error: "Missing required fields: name, email, sessionId, players, date",
    });
  }

  const session = SESSIONS.find((s) => s.id === sessionId);
  if (!session) {
    return res.status(400).json({ error: "Unknown sessionId" });
  }

  const playerCount = Number(players);
  if (!Number.isInteger(playerCount) || playerCount < 1 || playerCount > 8) {
    return res.status(400).json({ error: "players must be between 1 and 8" });
  }

  const booking = {
    id: `bk_${bookings.length + 1}_${Date.now().toString(36)}`,
    name,
    email,
    session: session.name,
    sessionId,
    players: playerCount,
    date,
    total: session.price * playerCount,
    createdAt: new Date().toISOString(),
    // Set STRIPE_SECRET_KEY to enable real payments; until then bookings are
    // recorded as "pending_payment".
    paymentStatus: process.env.STRIPE_SECRET_KEY ? "ready_for_checkout" : "pending_payment",
  };

  bookings.push(booking);
  res.status(201).json({ booking });
});

app.listen(PORT, () => {
  console.log(`Zero Latency Richmond running on port ${PORT}`);
});
