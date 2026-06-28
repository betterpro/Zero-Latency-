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
  { id: "outbreak", name: "Outbreak", tag: "Survival Horror", durationMin: 30, price: 49, blurb: "Fight through a zombie-infested facility and survive the outbreak as a team." },
  { id: "sol-raiders", name: "Sol Raiders", tag: "Competitive", durationMin: 30, price: 49, blurb: "Two teams. Three arenas. The galaxy's ultimate competitive sport." },
  { id: "engineerium", name: "Engineerium", tag: "Exploration", durationMin: 30, price: 39, blurb: "A mind-bending journey through a gravity-defying alien world." },
  { id: "far-cry", name: "Far Cry VR: Dive Into Insanity", tag: "Action", durationMin: 45, price: 59, blurb: "Escape Hoyt's island prison in this explosive Far Cry adventure." },
  { id: "undead-arena", name: "Undead Arena", tag: "Game Show", durationMin: 30, price: 49, blurb: "Blast zombies for fame and glory in a post-apocalyptic TV game show." },
  { id: "space-marine", name: "Warhammer 40,000: Battle for Eternity", tag: "Co-op Shooter", durationMin: 30, price: 55, blurb: "Stand as a Space Marine against the relentless Tyranid swarm." },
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
